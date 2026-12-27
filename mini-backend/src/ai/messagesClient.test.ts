import { describe, expect, it } from 'vitest'
import { TOOL_DEFS } from '../brain/tools.js'
import { COACH_RULES, PROMPT_VERSION } from '../coach/prompt.js'
import { TEST_LIMITS } from '../coach/limits.js'
import { handleCoachTurn, type TurnDeps } from '../coach/turn.js'
import { MemoryStore } from '../store/memory.js'
import { catalogue, fixedClock, idMaker, USER } from '../testing/fixtures.js'
import type { AiRequest } from './client.js'
import { AiError } from './client.js'
import { buildRequest, DEFAULT_REASONING_ROOM, fromWire, messagesClient, toAiError, toWire, type CreateMessage, type WireRequest, type WireResponse } from './messagesClient.js'

const models = { mid: 'the-mid-model', small: 'the-small-model' }
const req = (over: Partial<AiRequest> = {}): AiRequest => ({ tier: 'mid', system: COACH_RULES, promptVersion: PROMPT_VERSION, messages: [{ role: 'user', content: 'hello' }], tools: TOOL_DEFS, maxOutputTokens: 400, ...over })
const usage = { input_tokens: 120, output_tokens: 30, cache_creation_input_tokens: 0, cache_read_input_tokens: 1800 }
const answer = (content: WireResponse['content'], stop_reason = 'end_turn'): WireResponse => ({ id: 'msg_1', content, stop_reason, usage })

describe('the provider adapter: what is sent', () => {
  it('names the model by tier, marks the system prompt for the cache, and leaves room for reasoning', () => {
    const w = buildRequest(req(), { models })
    expect(w.model).toBe('the-mid-model')
    expect(w.system).toEqual([{ type: 'text', text: COACH_RULES, cache_control: { type: 'ephemeral' } }])
    expect(w.max_tokens).toBe(400 + DEFAULT_REASONING_ROOM)
    expect(w.output_config).toEqual({ effort: 'low' })
    expect(w.tools.map((t) => t.name)).toEqual(TOOL_DEFS.map((t) => t.name))
    expect(w.tools[0]).toHaveProperty('input_schema')
    expect(JSON.stringify(w)).not.toMatch(/temperature|top_p|budget_tokens|tool_choice/)
  })

  it('sends the same bytes for the same request, so the cache can hold the prefix', () => {
    expect(JSON.stringify(buildRequest(req(), { models }))).toBe(JSON.stringify(buildRequest(req(), { models })))
  })

  it('refuses a tier with no model instead of guessing one', () => {
    expect(() => buildRequest(req({ tier: 'top' }), { models })).toThrow(AiError)
  })

  it('puts the results of one step in one user message, in order', () => {
    const w = toWire([
      { role: 'user', content: 'sleep is bad' },
      { role: 'assistant', content: '', toolCalls: [{ id: 'a', name: 'find_stateflips', input: { query: 'sleep' } }, { id: 'b', name: 'practices_for', input: {} }] },
      { role: 'tool', toolCallId: 'a', name: 'find_stateflips', content: '{"ok":true}' },
      { role: 'tool', toolCallId: 'b', name: 'practices_for', content: '{"ok":false}' },
    ])
    expect(w).toHaveLength(3)
    expect(w[1]).toEqual({ role: 'assistant', content: [{ type: 'tool_use', id: 'a', name: 'find_stateflips', input: { query: 'sleep' } }, { type: 'tool_use', id: 'b', name: 'practices_for', input: {} }] })
    expect(w[2]).toEqual({ role: 'user', content: [{ type: 'tool_result', tool_use_id: 'a', content: '{"ok":true}' }, { type: 'tool_result', tool_use_id: 'b', content: '{"ok":false}' }] })
  })

  it('hands the model its own earlier step back unchanged, reasoning blocks included', () => {
    const blocks = [{ type: 'thinking', thinking: '', signature: 'sig' }, { type: 'tool_use', id: 'a', name: 'practices_for', input: {} }]
    const w = toWire([{ role: 'user', content: 'x' }, { role: 'assistant', content: '', toolCalls: [{ id: 'a', name: 'practices_for', input: {} }], providerState: blocks }])
    expect(w[1].content).toBe(blocks)
  })
})

describe('the provider adapter: what comes back', () => {
  it('reads words, usage and the cached share', () => {
    const s = fromWire(answer([{ type: 'thinking', thinking: '', signature: 's' }, { type: 'text', text: 'That sounds tiring.' }]))
    expect(s).toMatchObject({ text: 'That sounds tiring.', toolCalls: [], stop: 'end', providerRef: 'msg_1', usage: { inputTokens: 1920, outputTokens: 30, cachedInputTokens: 1800 } })
  })

  it('reads tool calls only when the model stopped to make them', () => {
    const call = { type: 'tool_use', id: 't1', name: 'flag_risk', input: {} }
    expect(fromWire(answer([call], 'tool_use')).toolCalls).toEqual([{ id: 't1', name: 'flag_risk', input: {} }])
    expect(fromWire(answer([{ type: 'text', text: 'cut' }, call], 'max_tokens')).toolCalls).toEqual([])
  })

  it('passes a refusal on as a refusal, and treats an unknown stop as a bad answer', () => {
    expect(fromWire(answer([], 'refusal')).stop).toBe('refusal')
    expect(() => fromWire(answer([{ type: 'text', text: 'x' }], 'schema_enforcement_failed'))).toThrow(/does not handle/)
    expect(() => fromWire(answer([], 'tool_use'))).toThrow(/sent none/)
    expect(() => fromWire({} as WireResponse)).toThrow(AiError)
  })

  it.each([
    [{ status: 429, name: 'RateLimitError' }, 'rate_limited'],
    [{ status: 529, name: 'InternalServerError' }, 'unavailable'],
    [{ status: 500 }, 'unavailable'],
    [{ name: 'APIConnectionError' }, 'unavailable'],
    [{ name: 'APIConnectionTimeoutError' }, 'timeout'],
    [{ status: 400, name: 'BadRequestError' }, 'bad_response'],
    [{ status: 401, name: 'AuthenticationError' }, 'bad_response'],
    [{ name: 'APIUserAbortError' }, 'aborted'],
  ])('maps %j to %s', (err, code) => {
    expect(toAiError(err).code).toBe(code)
  })

  it('never carries the provider\u2019s message, which could echo what was sent', () => {
    expect(toAiError({ status: 400, name: 'BadRequestError', message: 'messages.3: the person said …' }).message).toBe('BadRequestError 400')
  })
})

describe('the provider adapter in the coach turn', () => {
  const cat = catalogue()
  const flip = cat.stateflips.filter((f) => f.family === 'sleep').sort((a, b) => a.id.localeCompare(b.id))[0]
  const setup = (create: CreateMessage) => {
    const store = new MemoryStore()
    store.grantRequired(USER)
    const deps: TurnDeps = { store, ai: messagesClient(create, { models, provider: 'test-provider' }), catalogue: cat, limits: TEST_LIMITS, aiEnabled: true, now: fixedClock(), newId: idMaker() }
    return { store, deps }
  }
  const body = (text: string) => ({ text, clientTurnId: '00000000-0000-4000-8000-000000000901', localTime: '20:00', country: 'GB' })

  it('runs a whole turn: plan, allowed list, offer, reply, with the cache counted', async () => {
    const sent: WireRequest[] = []
    const create: CreateMessage = async (w) => {
      sent.push(structuredClone(w))
      const n = sent.length
      if (n === 1) return answer([{ type: 'thinking', thinking: '', signature: 's1' }, { type: 'tool_use', id: 't1', name: 'set_plan', input: { stateflip_id: flip.id } }], 'tool_use')
      if (n === 2) return answer([{ type: 'tool_use', id: 't2', name: 'practices_for', input: {} }], 'tool_use')
      if (n === 3) {
        const last = w.messages.at(-1)!.content as { type: string; content: string }[]
        const first = (JSON.parse(last[0].content) as { value: { id: string; minutes: number }[] }).value[0]
        return answer([{ type: 'tool_use', id: 't3', name: 'offer_chapter', input: { practice_id: first.id, minutes: first.minutes, plain_words: 'A few quiet minutes before bed.' } }], 'tool_use')
      }
      return answer([{ type: 'text', text: 'That sounds wearing.\n\nThere is a short one on screen if you want it.' }])
    }
    const { store, deps } = setup(create)
    const r = await handleCoachTurn(USER, body('my sleep has been terrible for weeks'), deps)
    expect(r.status).toBe(200)
    if (r.status !== 200) return
    expect(r.body.source).toBe('ai')
    expect(r.body.offer?.plainWords).toBe('A few quiet minutes before bed.')
    expect(store.aiCalls[0]).toMatchObject({ provider: 'test-provider', outcome: 'ok', steps: 4, toolCalls: ['set_plan', 'practices_for', 'offer_chapter'] })
    expect(store.aiCalls[0].inputTokens).toBe(4 * 1920)
    // The prefix never changes inside a turn: same system, same tools, messages only grow.
    for (const w of sent) { expect(w.system).toEqual(sent[0].system); expect(w.tools).toEqual(sent[0].tools) }
    for (let i = 1; i < sent.length; i++) expect(sent[i].messages.slice(0, sent[i - 1].messages.length)).toEqual(sent[i - 1].messages)
    // The model's first step went back as it came, reasoning block and all.
    expect(sent[1].messages.at(-2)).toEqual({ role: 'assistant', content: [{ type: 'thinking', thinking: '', signature: 's1' }, { type: 'tool_use', id: 't1', name: 'set_plan', input: { stateflip_id: flip.id } }] })
  })

  it.each([
    ['a refusal', async () => answer([], 'refusal'), 'fallback_refusal'],
    ['an overloaded provider', async () => { throw Object.assign(new Error('x'), { status: 529 }) }, 'fallback_error'],
    ['a rate limit', async () => { throw Object.assign(new Error('x'), { status: 429 }) }, 'fallback_error'],
  ] as [string, CreateMessage, string][])('falls back to the brain\u2019s own coach on %s', async (_l, create, outcome) => {
    const { store, deps } = setup(create)
    const r = await handleCoachTurn(USER, body('sleep is bad'), deps)
    expect(r.status === 200 && r.body.source).toBe('virtual_brain')
    expect(store.aiCalls[0].outcome).toBe(outcome)
  })

  it('answers a risk flag from a real tool call with the safety script', async () => {
    const { deps } = setup(async () => answer([{ type: 'tool_use', id: 't1', name: 'flag_risk', input: { reason: 'goodbye' } }], 'tool_use'))
    const r = await handleCoachTurn(USER, body('gave my dog to my sister today. feels like everythings sorted now'), deps)
    expect(r.status === 200 && r.body.source).toBe('safety_script')
    expect(r.status === 200 && r.body.offer).toBeNull()
  })
})
