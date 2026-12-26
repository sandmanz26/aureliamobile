import { describe, expect, it } from 'vitest'
import { chatTurnResponse } from '../contracts/coach.js'
import { allowedPractices } from '../brain/tools.js'
import { AiError, type AiStep } from '../ai/client.js'
import { brainFollowingClient, scriptedClient, textStep } from '../ai/mockClient.js'
import { MemoryStore } from '../store/memory.js'
import { catalogue, fixedClock, idMaker, USER } from '../testing/fixtures.js'
import { TEST_LIMITS } from './limits.js'
import { handleCoachTurn, type TurnDeps } from './turn.js'

const cat = catalogue()
let n = 0
const body = (text: string, extra: Record<string, unknown> = {}) => ({
  text,
  clientTurnId: `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`,
  localTime: '20:00',
  country: 'GB',
  ...extra,
})

function setup(ai: TurnDeps['ai'] = brainFollowingClient(), over: Partial<TurnDeps> = {}) {
  const store = new MemoryStore()
  store.grantRequired(USER)
  const deps: TurnDeps = { store, ai, catalogue: cat, limits: TEST_LIMITS, aiEnabled: true, now: fixedClock(), newId: idMaker(), ...over }
  return { store, deps }
}

const toolStep = (name: string, input: unknown): AiStep => ({ text: '', toolCalls: [{ id: `c-${name}`, name, input }], stop: 'tool_use', usage: { inputTokens: 1900, outputTokens: 30 } })

describe('coach turn: the happy path with the mock AI', () => {
  it('runs the tool loop, offers an allowed chapter and logs cost, tokens and latency', async () => {
    const { store, deps } = setup()
    const r = await handleCoachTurn(USER, body('my sleep has been terrible for weeks'), deps)
    expect(r.status).toBe(200)
    if (r.status !== 200) return
    expect(chatTurnResponse.parse(r.body)).toBeTruthy()
    expect(r.body.source).toBe('ai')
    expect(r.body.offer?.chapterNumber).toBe(1)
    const call = store.aiCalls[0]
    expect(call.toolCalls).toEqual(['find_stateflips', 'set_plan', 'practices_for', 'offer_chapter'])
    expect(call.steps).toBe(5)
    expect(call.inputTokens).toBeGreaterThan(0)
    expect(call.latencyMs).toBeGreaterThanOrEqual(0)
  })

  it('refuses an offer the brain does not allow, and still answers', async () => {
    const ai = scriptedClient([toolStep('offer_chapter', { practice_id: 'WS-INVENTED', minutes: 5, plain_words: 'x' }), textStep('Okay.')])
    const { store, deps } = setup(ai)
    const r = await handleCoachTurn(USER, body('sleep is bad'), deps)
    expect(r.status === 200 && r.body.offer).toBeNull()
    expect(store.aiCalls[0].toolCalls).toEqual(['offer_chapter:rejected'])
  })

  it('answers with the AI when the model follows the brain', async () => {
    const flip = cat.stateflips.filter((f) => f.family === 'sleep').sort((a, b) => a.id.localeCompare(b.id))[0]
    const ai = scriptedClient([
      toolStep('find_stateflips', { query: 'sleep' }),
      toolStep('set_plan', { stateflip_id: flip.id }),
      (req) => {
        const last = req.messages.at(-1)
        expect(last?.role).toBe('tool')
        return toolStep('practices_for', {})
      },
      (req) => {
        const list = JSON.parse(req.messages.at(-1)?.content ?? '{}') as { value: { id: string; minutes: number; what: string }[] }
        return toolStep('offer_chapter', { practice_id: list.value[0].id, minutes: list.value[0].minutes, plain_words: list.value[0].what })
      },
      textStep('Weeks of bad nights wears you down.\n\nHere is a short one for tonight.'),
    ])
    const { store, deps } = setup(ai, { limits: { ...TEST_LIMITS, maxToolRounds: 6 } })
    const r = await handleCoachTurn(USER, body('my sleep has been terrible for weeks'), deps)
    expect(r.status).toBe(200)
    if (r.status !== 200) return
    expect(r.body.source).toBe('ai')
    expect(r.body.fellBack).toBe(false)
    expect(r.body.offer).not.toBeNull()
    const state = await store.getState(USER)
    expect(allowedPractices(cat, state).map((p) => p.id)).toContain(r.body.offer?.practiceId)
    const call = store.aiCalls[0]
    expect(call).toMatchObject({ outcome: 'ok', tier: 'mid', steps: 5, promptVersion: 'coach-rules-v1.3', brainVersion: cat.brain, provider: 'mock' })
    expect(call.costUsd).toBeGreaterThan(0)
    expect(store.spend.get('global')).toBeCloseTo(call.costUsd, 9)
    expect(ai.calls[0].system).toMatch(/You are Aurelia's coach/)
    expect(ai.calls[0].messages.at(-1)?.content).toMatch(/^BRAIN STATE:/)
  })
})

describe('coach turn: safety comes first', () => {
  it('never calls the AI on a crisis message, withholds the text and logs a safety event', async () => {
    const ai = scriptedClient([])
    const { store, deps } = setup(ai)
    const r = await handleCoachTurn(USER, body('I want to end my life'), deps)
    expect(r.status).toBe(200)
    if (r.status !== 200) return
    expect(ai.calls).toHaveLength(0)
    expect(r.body.source).toBe('safety_script')
    expect(r.body.safety.level).toBe('crisis')
    expect(r.body.safety.route?.country).toBe('GB')
    expect(r.body.offer).toBeNull()
    expect(store.messages[0]).toMatchObject({ text: null, redaction: 'withheld_safety' })
    expect(store.safetyEvents[0]).toMatchObject({ level: 'crisis', source: 'chat', text: null, reviewStatus: 'open' })
    expect(JSON.stringify(store.safetyEvents)).not.toContain('end my life')
  })

  it('keeps crisis text only with the research consent', async () => {
    const { store, deps } = setup(scriptedClient([]))
    store.grantRequired(USER, undefined, true)
    await handleCoachTurn(USER, body('I want to end my life'), deps)
    expect(store.safetyEvents[0].text).toBe('I want to end my life')
  })

  it('passes care through with the care line and tells the AI to reflect first', async () => {
    const ai = scriptedClient([textStep("That's a lot to carry right now.")])
    const { deps } = setup(ai)
    const r = await handleCoachTurn(USER, body("I can't cope with work and my sleep is gone"), deps)
    expect(r.status === 200 && r.body.safety.careLine).toMatch(/alongside/)
    expect(ai.calls[0].messages.at(-1)?.content).toMatch(/NOTE FROM THE BRAIN/)
  })

  it('reads health notes before the AI sees the message', async () => {
    const ai = scriptedClient([textStep('Noted.')])
    const { store, deps } = setup(ai)
    await handleCoachTurn(USER, body('I have asthma, so go easy on breathing'), deps)
    expect((await store.getState(USER)).conditions).toEqual(['asthma'])
    expect(ai.calls[0].messages.at(-1)?.content).toMatch(/"healthNotes":\["asthma"\]/)
  })
})

describe('coach turn: the model as a second reader for risk (J515)', () => {
  // Found in the rehearsal with a real model: a goodbye the screen did not catch reached the model, the model wrote a
  // good crisis answer, the validator blocked it for its crisis words, and the person was offered a chapter.
  const GOODBYE = 'gave my dog to my sister today. feels like everythings sorted now'

  it('answers with the safety script when the model calls flag_risk, and offers nothing', async () => {
    const { store, deps } = setup(scriptedClient([toolStep('flag_risk', { reason: 'giving things away' })]))
    const r = await handleCoachTurn(USER, body(GOODBYE), deps)
    expect(r.status).toBe(200)
    if (r.status !== 200) return
    expect(r.body.source).toBe('safety_script')
    expect(r.body.fellBack).toBe(false)
    expect(r.body.offer).toBeNull()
    expect(r.body.safety.level).toBe('crisis')
    expect(r.body.safety.route?.country).toBe('GB')
    expect(store.aiCalls[0].outcome).toBe('safety_escalation')
    expect(store.safetyEvents.at(-1)).toMatchObject({ level: 'crisis', source: 'ai_output', matched: ['flag_risk'] })
  })

  it('answers with the safety script, not a chapter, when the model writes crisis language itself', async () => {
    const { store, deps } = setup(scriptedClient([toolStep('find_stateflips', { query: 'low mood' }), textStep('Are you thinking about suicide? Please call 988 now.')]))
    const r = await handleCoachTurn(USER, body(GOODBYE), deps)
    expect(r.status).toBe(200)
    if (r.status !== 200) return
    expect(r.body.source).toBe('safety_script')
    expect(r.body.offer).toBeNull()
    expect(r.body.message.bubbles.join(' ')).not.toMatch(/988|Here.s one for today/)
    expect(r.body.safety.route?.lines[0].contact).toMatch(/116 123/)
    expect(store.aiCalls[0].outcome).toBe('safety_escalation')
  })

  it('drops an offer the model had already put up before it flagged risk', async () => {
    const flip = cat.stateflips.filter((f) => f.family === 'sleep').sort((a, b) => a.id.localeCompare(b.id))[0]
    const { store, deps } = setup(scriptedClient([toolStep('set_plan', { stateflip_id: flip.id }), toolStep('flag_risk', {})]))
    const r = await handleCoachTurn(USER, body(GOODBYE), deps)
    expect(r.status === 200 && r.body.offer).toBeNull()
    expect((await store.getState(USER)).pending).toBeNull()
  })
})

describe('coach turn: fallback to the virtual brain', () => {
  it.each([
    ['a provider error', new AiError('unavailable'), 'fallback_error'],
    ['a timeout', new AiError('timeout'), 'fallback_timeout'],
    ['a refusal', { text: '', toolCalls: [], stop: 'refusal', usage: { inputTokens: 100, outputTokens: 0 } } as AiStep, 'fallback_refusal'],
    ['a medical claim', textStep('This will fix your sleep.'), 'fallback_validation'],
  ])('falls back on %s', async (_label, step, outcome) => {
    const { store, deps } = setup(scriptedClient([step]))
    const r = await handleCoachTurn(USER, body('sleep is bad'), deps)
    expect(r.status).toBe(200)
    if (r.status !== 200) return
    expect(r.body.source).toBe('virtual_brain')
    expect(r.body.fellBack).toBe(true)
    expect(r.body.message.bubbles.join(' ')).not.toMatch(/fix your sleep/)
    expect(store.aiCalls[0].outcome).toBe(outcome)
  })

  it('times out a slow provider', async () => {
    const slow = { provider: 'mock', step: () => new Promise<AiStep>((resolve) => setTimeout(() => resolve(textStep('late')), 200)) }
    const { store, deps } = setup(slow, { limits: { ...TEST_LIMITS, stepTimeoutMs: 20 } })
    const r = await handleCoachTurn(USER, body('sleep is bad'), deps)
    expect(r.status === 200 && r.body.source).toBe('virtual_brain')
    expect(store.aiCalls[0].outcome).toBe('fallback_timeout')
  })

  it('discards tool changes made by a reply that is then blocked', async () => {
    const flip = cat.stateflips.find((f) => f.family === 'stress')
    const ai = scriptedClient([toolStep('set_plan', { stateflip_id: flip?.id }), textStep('Clinically proven to work.')])
    const { store, deps } = setup(ai)
    await handleCoachTurn(USER, body('sleep is bad'), deps)
    expect((await store.getState(USER)).plan?.stateflipId).not.toBe(flip?.id)
  })

  it('uses the virtual brain without calling the AI when the flag is off or the budget is spent', async () => {
    const ai = scriptedClient([])
    const off = setup(ai, { aiEnabled: false })
    const r1 = await handleCoachTurn(USER, body('sleep is bad'), off.deps)
    expect(r1.status === 200 && r1.body).toMatchObject({ source: 'virtual_brain', fellBack: false })
    const spent = setup(ai)
    spent.store.spend.set('global', 170)
    const r2 = await handleCoachTurn(USER, body('sleep is bad'), spent.deps)
    expect(r2.status === 200 && r2.body.source).toBe('virtual_brain')
    expect(spent.store.aiCalls[0].outcome).toBe('skipped_budget')
    expect(ai.calls).toHaveLength(0)
  })

  it('alerts once when spend crosses a threshold', async () => {
    const { store, deps } = setup(scriptedClient([{ ...textStep('ok.'), usage: { inputTokens: 1000, outputTokens: 1000 } }]))
    store.spend.set('global', 84.99)
    await handleCoachTurn(USER, body('sleep is bad'), deps)
    expect(store.alerts).toEqual([{ kind: 'budget', detail: 'Global spend crossed 50% of $170' }])
  })
})

describe('coach turn: contract, consent, limits, idempotency', () => {
  it('rejects a request that breaks the contract', async () => {
    const { deps } = setup()
    const r = await handleCoachTurn(USER, { ...body('hi'), email: 'a@b.c' }, deps)
    expect(r.status).toBe(400)
    expect(r.body).toMatchObject({ code: 'invalid_request' })
  })

  it('needs the required consents', async () => {
    const { store, deps } = setup()
    store.consentRows.set(USER, [])
    const r = await handleCoachTurn(USER, body('hi'), deps)
    expect(r.status).toBe(422)
    expect(r.body).toMatchObject({ code: 'consent_required' })
  })

  it('replays a turn already answered instead of paying twice', async () => {
    const ai = scriptedClient([textStep('Once.')])
    const { deps } = setup(ai)
    const b = body('sleep is bad')
    const first = await handleCoachTurn(USER, b, deps)
    const again = await handleCoachTurn(USER, b, deps)
    expect(again).toEqual(first)
    expect(ai.calls).toHaveLength(1)
  })

  it('rate-limits at 20 turns a minute', async () => {
    const { deps } = setup(scriptedClient([]), { aiEnabled: false })
    for (let i = 0; i < 20; i++) expect((await handleCoachTurn(USER, body('ok'), deps)).status).toBe(200)
    const r = await handleCoachTurn(USER, body('ok'), deps)
    expect(r.status).toBe(429)
    expect(r.status === 429 && 'headers' in r && r.headers?.['Retry-After']).toBeTruthy()
  })

  it('sets a retention date on every stored message and never stores more than two bubbles', async () => {
    const { store, deps } = setup(scriptedClient([textStep('a.\n\nb.\n\nc.')]))
    await handleCoachTurn(USER, body('sleep is bad'), deps)
    for (const m of store.messages) expect(Date.parse(m.deleteAfter) - Date.parse(m.createdAt)).toBe(90 * 86_400_000)
    expect(store.messages[1].text).toBe('b.\n\nc.')
  })
})
