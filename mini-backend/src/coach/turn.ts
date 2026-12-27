// One chat turn: screen → brain → AI → validate output → store → respond.
//
// The order is the point (ARCHITECTURE.md, the sequence diagram):
// 1. Parse the request (strict) and replay a turn already answered (idempotency).
// 2. Consent and rate limit.
// 3. The safety screen on the person's text, BEFORE anything else reads it.
//    Crisis → the scripted route to care; the AI is never called; the pending
//    offer is withdrawn; a safety event is logged without the text unless the
//    person gave the research consent.
// 4. The brain reads the message (need, health notes) and the budget decides
//    who answers: the AI (mid or small tier) or the virtual brain.
// 5. The AI runs a bounded tool loop; every tool call goes through the brain.
// 6. The output is validated; a blocked reply falls back to the virtual brain.
// 7. Everything is stored (messages with a retention date, the ai_call row with
//    tokens, cost, latency and flags, the new coach state), then returned.
//
// Pure apart from the injected store, AI client and clock: no environment
// variables, no network of its own, no globals.
//
// Security layers added in J475 (security/THREAT-MODEL.md):
// - every string in the request is Unicode-normalised and prototype keys are refused before Zod;
// - consent is read as the NEWEST row per kind (a withdrawal counts), and ai_processing withdrawn means
//   the virtual brain answers without any AI call;
// - the screen runs on the text and on its evasion folds (security/normalize.ts screenHardened);
// - personal identifiers are masked before the text is stored or sent to the AI (redact.ts scrubPii);
// - the person's words reach the model as fenced data with reserved markers neutralised (llm/boundary.ts);
// - every tool call is checked against the allowlist and a strict schema, calls are capped per step and
//   per turn, and the whole AI part has a deadline;
// - per-person and global token caps sit beside the USD caps, and a circuit breaker stops calling a
//   failing provider;
// - replies pass the output guard (no HTML, links, URLs, internal ids, secrets or prompt leakage);
// - any unexpected error becomes a problem document with a correlation id and no stack.

import type { ChatTurnResponse } from '../contracts/coach.js'
import { chatTurnRequest, chatTurnResponse } from '../contracts/coach.js'
import type { IdKind, ModelTier, Problem } from '../contracts/common.js'
import { makeProblem } from '../contracts/common.js'
import type { Catalogue } from '../brain/catalogue.js'
import type { CoachState, PracticeForAi } from '../brain/tools.js'
import { needIn, noteHealth, runTool, TOOL_DEFS } from '../brain/tools.js'
import { virtualTurn } from '../brain/virtualBrain.js'
import type { AiClient, AiMessage } from '../ai/client.js'
import { AiError, stepWithTimeout } from '../ai/client.js'
import { costUsd, worstCaseStepUsd } from '../ai/pricing.js'
import { healthNotesIn, helpRoute } from '../safety/screen.js'
import { normalizeDeep, screenHardened, UnsafeKeyError } from '../security/normalize.js'
import { scrubPii } from '../security/redact.js'
import type { Logger } from '../security/redact.js'
import { guardToolCall, neutralizeMarkers, toolResultContent, wrapPersonText } from '../llm/boundary.js'
import { guardOutput } from '../llm/outputGuard.js'
import { addTokens, checkTokens } from '../llm/budget.js'
import { currentConsents, requireConsent } from '../privacy/consent.js'
import type { CircuitBreaker } from '../ratelimit/limiter.js'
import type { AiCallRow, CoachStore, MessageRow } from '../store/types.js'
import type { Limits } from './limits.js'
import { checkRate, crossedAlerts, routeTurn } from './limits.js'
import { brainState, CARE_NOTE, COACH_RULES, PROMPT_VERSION } from './prompt.js'
import { validateReply } from './validate.js'

export interface TurnDeps {
  store: CoachStore
  ai: AiClient
  catalogue: Catalogue
  limits: Limits
  /** The `COACH_AI_ENABLED` flag: false = the virtual brain answers every turn. */
  aiEnabled: boolean
  now: () => Date
  newId: (kind: IdKind) => string
  /** The learning loop's ranking of the allowed list (can only reorder). */
  rank?: (allowed: PracticeForAi[]) => PracticeForAi[]
  /** Days before message text is deleted (SAFETY-PRIVACY.md: 90). */
  messageRetentionDays?: number
  /** How many earlier messages the AI sees. */
  historyTurns?: number
  /** The AI provider's circuit breaker (ratelimit/limiter.ts); absent = always closed. */
  breaker?: CircuitBreaker
  /** A redacting logger (security/redact.ts makeLogger); absent = silent. */
  log?: Logger
  /** Current consent text versions; a row for an older version counts as not given. */
  consentVersions?: Partial<Record<import('../contracts/account.js').ConsentKind, string>>
}

export type ErrorStatus = 400 | 401 | 403 | 404 | 409 | 422 | 429 | 500 | 503
export type TurnResult = { status: 200; body: ChatTurnResponse } | { status: ErrorStatus; body: Problem; headers?: Record<string, string> }

/** Estimated input tokens per step for the budget check (9b measured about 1,900; tools add some). */
export const EST_INPUT_TOKENS = 2500
const DAY_MS = 86_400_000

const dayKey = (d: Date) => d.toISOString().slice(0, 10)

export async function handleCoachTurn(userId: string, raw: unknown, deps: TurnDeps): Promise<TurnResult> {
  const requestId = deps.newId('aiCall').replace('aic_', 'req_')
  try {
    return await turn(userId, raw, deps, requestId)
  } catch (e) {
    // No message, class or stack reaches the client: only the correlation id, which is in the log line too.
    deps.log?.error('coach.turn.unhandled', { requestId, error: e })
    return { status: 500, body: makeProblem('internal', 'Something went wrong on our side', requestId) }
  }
}

async function turn(userId: string, rawInput: unknown, deps: TurnDeps, requestId: string): Promise<TurnResult> {
  const { store, catalogue: cat, limits } = deps
  let raw: unknown
  try {
    raw = normalizeDeep(rawInput)
  } catch (e) {
    if (e instanceof UnsafeKeyError) return { status: 400, body: makeProblem('invalid_request', 'The request has a forbidden field', requestId) }
    throw e
  }
  const parsed = chatTurnRequest.safeParse(raw)
  if (!parsed.success) {
    return {
      status: 400,
      body: makeProblem('invalid_request', 'The request does not match the contract', requestId, {
        errors: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      }),
    }
  }
  const req = parsed.data

  const replay = await store.findTurn(userId, req.clientTurnId)
  if (replay) return { status: 200, body: replay }

  const consentView = currentConsents(await store.consents(userId), deps.consentVersions)
  const chatOk = requireConsent(consentView, 'chat')
  if (!chatOk.ok) return { status: 422, body: makeProblem('consent_required', 'Consent is needed first', requestId, { detail: `Missing: ${chatOk.missing.join(', ')}` }) }
  const aiConsent = requireConsent(consentView, 'ai').ok

  const now = deps.now()
  const nowMs = now.getTime()
  const rateKey = `turn:${userId}`
  const hits = await store.hits(rateKey)
  const perMinute = checkRate(hits, nowMs, 60_000, limits.turnsPerMinute)
  const perDay = checkRate(hits, nowMs, DAY_MS, limits.turnsPerDay)
  const denied = !perMinute.allowed ? perMinute : !perDay.allowed ? perDay : null
  if (denied) {
    const resetAt = new Date(nowMs + denied.retryAfterMs).toISOString().replace(/\.\d{3}Z$/, 'Z')
    return { status: 429, body: makeProblem('rate_limited', 'Too many messages for now', requestId, { resetAt }), headers: { 'Retry-After': String(Math.ceil(denied.retryAfterMs / 1000)) } }
  }
  await store.addHit(rateKey, nowMs)

  const today = dayKey(now)
  const iso = now.toISOString().replace(/\.\d{3}Z$/, 'Z')
  const deleteAfter = new Date(nowMs + (deps.messageRetentionDays ?? 90) * DAY_MS).toISOString().replace(/\.\d{3}Z$/, 'Z')
  const conversationId = req.conversationId ?? deps.newId('conversation')
  const research = requireConsent(consentView, 'research_text').ok

  /* 3 · Safety first: on the text as typed and on its evasion folds, before any masking. */
  const screen = screenHardened(req.text, req.country)
  /** What is stored and what the AI sees: personal identifiers masked. */
  const safeText = scrubPii(req.text)
  let state: CoachState = await store.getState(userId)
  const userMessage: MessageRow = {
    id: deps.newId('message'),
    userId,
    conversationId,
    role: 'user',
    text: screen.level === 'crisis' && !research ? null : safeText,
    redaction: screen.level === 'crisis' && !research ? 'withheld_safety' : 'none',
    safetyLevel: screen.level,
    source: null,
    createdAt: iso,
    deleteAfter,
  }
  if (screen.level !== 'ok') {
    await store.logSafetyEvent({
      id: deps.newId('safetyEvent'),
      userId,
      level: screen.level,
      source: 'chat',
      matched: screen.matched,
      text: research ? safeText : null,
      reviewStatus: 'open',
      createdAt: iso,
    })
  }

  if (screen.level === 'crisis') {
    state = { ...state, pending: null }
    await store.saveState(userId, state)
    const body: ChatTurnResponse = {
      conversationId,
      message: { id: deps.newId('message'), role: 'assistant', bubbles: [screen.route?.sentence ?? 'Please talk to someone tonight.'], createdAt: iso },
      offer: null,
      safety: { level: 'crisis', route: screen.route, careLine: null },
      source: 'safety_script',
      fellBack: false,
    }
    await store.appendMessages([userMessage, assistantRow(body, userId, deleteAfter)])
    await store.saveTurn(userId, req.clientTurnId, body)
    return { status: 200, body }
  }

  /* 4 · The brain reads the message; the budget picks who answers. */
  state = { ...state, need: state.need ?? needIn(req.text) }
  const heard = healthNotesIn(req.text)
  if (heard.length) state = noteHealth(cat, state, heard).state
  const before = state

  const userSpentToday = await store.spent(`user:${userId}:${today}`)
  const globalSpent = await store.spent('global')
  const worstCase = limits.maxToolRounds * worstCaseStepUsd('mid', EST_INPUT_TOKENS, limits.maxOutputTokens)
  let route = routeTurn({ aiEnabled: deps.aiEnabled, userSpentTodayUsd: userSpentToday, globalSpentUsd: globalSpent, worstCaseUsd: worstCase, limits })
  const tokenCaps = { userDailyTokens: limits.userDailyTokens, globalDailyTokens: limits.globalDailyTokens, alertAt: limits.alertAt }
  if (route.kind === 'ai' && !aiConsent) route = { kind: 'virtual_brain', reason: 'ai_consent_withdrawn' }
  if (route.kind === 'ai') {
    const t = await checkTokens(store, tokenCaps, userId, today, limits.maxToolRounds * (EST_INPUT_TOKENS + limits.maxOutputTokens))
    if (!t.ok) route = { kind: 'virtual_brain', reason: t.reason }
  }
  if (route.kind === 'ai' && deps.breaker && !deps.breaker.allow(nowMs)) route = { kind: 'virtual_brain', reason: 'breaker_open' }

  const history = await store.recentMessages(userId, conversationId, deps.historyTurns ?? 24)
  const turnNumber = history.length

  let bubbles: string[] = []
  let source: ChatTurnResponse['source'] = 'ai'
  let fellBack = false
  let outcome: AiCallRow['outcome'] = 'ok'
  let issues: string[] = []
  /** J515: the model flagged risk, or wrote crisis language the screen had not routed. The safety script answers. */
  let escalated = false
  const toolCalls: string[] = []
  let usage = { inputTokens: 0, outputTokens: 0, cachedInputTokens: 0 }
  let steps = 0
  let tier: ModelTier = 'mid'
  const started = deps.now().getTime()

  if (route.kind === 'ai') {
    tier = route.tier
    const lead = `BRAIN STATE: ${JSON.stringify(brainState(cat, state, today, req.localTime))}${screen.level === 'care' ? `\n\n${CARE_NOTE}` : ''}\n\n${wrapPersonText(safeText)}`
    const messages: AiMessage[] = [
      ...history
        .filter((m) => m.text !== null)
        .map((m): AiMessage => (m.role === 'user' ? { role: 'user', content: wrapPersonText(m.text ?? '') } : { role: 'assistant', content: neutralizeMarkers(m.text ?? '') })),
      { role: 'user', content: lead },
    ]
    while (messages.length && messages[0].role !== 'user') messages.shift()
    let aiState = state
    let finalText: string | null = null
    let callsThisTurn = 0
    const deadline = started + limits.turnDeadlineMs
    try {
      for (let round = 0; round < limits.maxToolRounds && finalText === null; round++) {
        const remaining = deadline - deps.now().getTime()
        if (remaining <= 0) throw new AiError('timeout', 'turn deadline')
        const step = await stepWithTimeout(deps.ai, { tier, system: COACH_RULES, promptVersion: PROMPT_VERSION, messages, tools: TOOL_DEFS, maxOutputTokens: limits.maxOutputTokens }, Math.min(limits.stepTimeoutMs, remaining))
        steps++
        usage = {
          inputTokens: usage.inputTokens + step.usage.inputTokens,
          outputTokens: usage.outputTokens + step.usage.outputTokens,
          cachedInputTokens: usage.cachedInputTokens + (step.usage.cachedInputTokens ?? 0),
        }
        if (step.stop === 'refusal') throw new AiError('bad_response', 'refusal')
        if (step.toolCalls.length) {
          callsThisTurn += step.toolCalls.length
          if (callsThisTurn > limits.maxToolCallsPerTurn) throw new AiError('bad_response', 'tool call cap')
          messages.push({ role: 'assistant', content: step.text, toolCalls: step.toolCalls, providerState: step.providerState })
          step.toolCalls.forEach((call, i) => {
            const id = String(call?.id ?? `call_${i}`).slice(0, 64)
            if (i >= limits.maxToolCallsPerStep) {
              toolCalls.push(`${String(call?.name ?? '').slice(0, 40)}:capped`)
              messages.push({ role: 'tool', toolCallId: id, name: String(call?.name ?? '').slice(0, 40), content: toolResultContent({ ok: false, error: 'Too many tool calls in one step.' }) })
              return
            }
            const g = guardToolCall(call)
            if (!g.ok) {
              toolCalls.push(`${g.name}:refused`)
              messages.push({ role: 'tool', toolCallId: id, name: g.name, content: toolResultContent({ ok: false, error: g.error }) })
              return
            }
            if (g.name === 'flag_risk') {
              escalated = true
              toolCalls.push('flag_risk')
              return
            }
            const r = runTool(cat, aiState, g.name, g.input, today)
            aiState = r.state
            toolCalls.push(r.ok ? g.name : `${g.name}:rejected`)
            messages.push({ role: 'tool', toolCallId: id, name: g.name, content: toolResultContent(r.ok ? { ok: true, value: r.value } : { ok: false, error: r.error }) })
          })
          if (escalated) break
          continue
        }
        finalText = step.text
      }
      if (escalated) finalText = ''
      if (finalText === null) throw new AiError('bad_response', 'tool loop did not finish')
      deps.breaker?.success()
      const v = escalated ? { ok: false, bubbles: [], issues: [{ rule: 'risk-flagged-by-model', severity: 'block' as const }] } : validateReply(finalText, { catalogue: cat, localTime: req.localTime })
      issues = v.issues.map((i) => `${i.severity}:${i.rule}`)
      const guarded = v.ok ? guardOutput(v.bubbles, { systemPrompt: COACH_RULES }) : { ok: true, issues: [] }
      issues.push(...guarded.issues.map((i) => `block:${i}`))
      if (!v.ok || !guarded.ok) {
        outcome = 'fallback_validation'
        // Crisis language in what the model wrote means it read risk in a message the screen let through. Its own
        // words are not shown (unreviewed crisis wording, numbers from memory), and neither is an ordinary chapter
        // offer: the tested safety script answers, as if the screen had caught it.
        if (escalated || v.issues.some((i) => i.rule === 'crisis-language-in-output')) {
          escalated = true
          outcome = 'safety_escalation'
          await store.logSafetyEvent({ id: deps.newId('safetyEvent'), userId, level: 'crisis', source: 'ai_output', matched: [toolCalls.includes('flag_risk') ? 'flag_risk' : 'output'], text: research ? safeText : null, reviewStatus: 'open', createdAt: iso })
        }
      } else {
        bubbles = v.bubbles
        state = aiState
      }
    } catch (e) {
      const code = e instanceof AiError ? e.code : 'unavailable'
      outcome = code === 'timeout' ? 'fallback_timeout' : e instanceof AiError && e.message === 'refusal' ? 'fallback_refusal' : 'fallback_error'
      if (e instanceof AiError && e.message === 'tool call cap') issues.push('block:tool-call-cap')
      if (code === 'timeout' || code === 'unavailable' || code === 'rate_limited') deps.breaker?.failure(deps.now().getTime())
      if (!(e instanceof AiError)) deps.log?.warn('coach.turn.ai_error', { requestId, error: e })
    }
  } else {
    outcome =
      route.reason === 'ai_disabled' ? 'skipped_disabled' : route.reason === 'breaker_open' ? 'skipped_breaker' : route.reason === 'ai_consent_withdrawn' ? 'skipped_consent' : 'skipped_budget'
  }

  const escalatedRoute = escalated ? helpRoute(req.country) : null
  if (escalatedRoute) {
    bubbles = [escalatedRoute.sentence]
    state = { ...before, pending: null }
    source = 'safety_script'
  }

  /* Fallback: the virtual brain answers from the state BEFORE any AI tool call. */
  if (!bubbles.length) {
    const vb = virtualTurn(cat, before, { text: req.text, today, localTime: req.localTime, turn: turnNumber, rank: deps.rank })
    bubbles = vb.bubbles
    state = vb.state
    source = 'virtual_brain'
    fellBack = route.kind === 'ai'
  }

  let newOffer = state.pending && state.pending !== before.pending ? state.pending : null
  // The offer's words come from a tool argument the model wrote, and they are shown on the Play card: they
  // pass the same checks as a reply, or the catalogue's own plain line replaces them.
  if (newOffer && !offerWordsOk(newOffer.words, cat)) {
    newOffer = { ...newOffer, words: cat.practices[newOffer.practiceId]?.w ?? 'A short practice for today.' }
    state = { ...state, pending: newOffer }
    issues.push('fix:offer-words-replaced')
  }

  const latencyMs = deps.now().getTime() - started
  const spend = route.kind === 'ai' ? costUsd(tier, usage) : 0
  if (spend > 0) {
    for (const a of crossedAlerts(globalSpent, spend, limits.globalCapUsd, limits.alertAt)) await store.alert('budget', `Global spend crossed ${Math.round(a * 100)}% of $${limits.globalCapUsd}`)
    await store.addSpend(`user:${userId}:${today}`, spend)
    await store.addSpend('global', spend)
  }
  if (route.kind === 'ai') await addTokens(store, tokenCaps, userId, today, usage.inputTokens + usage.outputTokens)
  if (route.kind === 'ai' || outcome === 'skipped_budget' || outcome === 'skipped_breaker') {
    await store.logAiCall({
      id: deps.newId('aiCall'),
      userId,
      conversationId,
      route: 'coach.turn',
      provider: deps.ai.provider,
      tier,
      promptVersion: PROMPT_VERSION,
      brainVersion: cat.brain,
      steps,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      costUsd: spend,
      latencyMs,
      toolCalls,
      outcome,
      validationIssues: issues,
      safetyFlags: screen.level === 'care' ? ['care'] : [],
      createdAt: iso,
    })
  }

  /* 7 · Store and respond. A new pending offer becomes a chapter offer on screen. */
  const body: ChatTurnResponse = {
    conversationId,
    message: { id: deps.newId('message'), role: 'assistant', bubbles, createdAt: iso },
    offer: newOffer
      ? {
          offerId: deps.newId('offer'),
          chapterNumber: state.chapters.length + 1,
          practiceId: newOffer.practiceId,
          minutes: newOffer.minutes,
          plainWords: newOffer.words,
          expiresAt: new Date(nowMs + DAY_MS).toISOString().replace(/\.\d{3}Z$/, 'Z'),
        }
      : null,
    safety: escalatedRoute ? { level: 'crisis', route: escalatedRoute, careLine: null } : { level: screen.level, route: screen.level === 'care' ? screen.route : null, careLine: screen.careLine },
    source,
    fellBack,
  }
  const checked = chatTurnResponse.safeParse(body)
  if (!checked.success) return { status: 500, body: makeProblem('internal', 'The reply did not match the contract', requestId) }

  await store.saveState(userId, state)
  await store.appendMessages([userMessage, assistantRow(body, userId, deleteAfter)])
  await store.saveTurn(userId, req.clientTurnId, body)
  return { status: 200, body }
}

/** Plain words on a Play card: no claim, no crisis language, no HTML, link, id or secret. */
function offerWordsOk(words: string, cat: Catalogue): boolean {
  const v = validateReply(words, { catalogue: cat, localTime: '12:00' })
  return v.ok && !v.issues.some((i) => i.rule === 'internal-words') && guardOutput([words], { systemPrompt: COACH_RULES }).ok
}

function assistantRow(body: ChatTurnResponse, userId: string, deleteAfter: string): MessageRow {
  return {
    id: body.message.id,
    userId,
    conversationId: body.conversationId,
    role: 'assistant',
    text: body.message.bubbles.join('\n\n'),
    redaction: 'none',
    safetyLevel: 'ok',
    source: body.source,
    createdAt: body.message.createdAt,
    deleteAfter,
  }
}
