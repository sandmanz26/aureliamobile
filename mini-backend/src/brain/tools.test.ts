import { describe, expect, it } from 'vitest'
import { catalogue, REPO_ROOT } from '../testing/fixtures.js'
import { BRAIN_PATHS, loadBrain, loadCatalogue, parseCatalogue, parseRichCatalogue, toToolsCatalogue } from './catalogue.js'
import {
  allowedPractices,
  findStateflips,
  freshState,
  lowMoodPause,
  noteHealth,
  offerChapter,
  practicesFor,
  runTool,
  setPlan,
  TOOL_DEFS,
  type CoachState,
} from './tools.js'
import { virtualTurn } from './virtualBrain.js'

const TODAY = '2026-12-23'
const cat = catalogue()
const sleepFlip = () => cat.stateflips.filter((f) => f.family === 'sleep').sort((a, b) => a.id.localeCompare(b.id))[0]
const planned = (extra: Partial<CoachState> = {}): CoachState => ({ ...freshState(), need: 'sleep', plan: { stateflipId: sleepFlip().id, since: TODAY }, ...extra })

describe('catalogue', () => {
  it('loads brain v2 and checks its shape', () => {
    expect(cat.stateflips.length).toBe(125)
    expect(Object.keys(cat.needMap)).toContain('sleep')
  })

  it('refuses a catalogue that does not match the shape', () => {
    expect(() => parseCatalogue({ ...cat, stateflips: [{ id: 1 }] })).toThrow()
  })

  it('reads brain v3 and v4 in their richer shape, and keeps v2 as the default', () => {
    expect(BRAIN_PATHS.v2).toContain('brain-v2/catalogue.json')
    expect(BRAIN_PATHS.v3).toContain('brain-v3/catalogue.json')
    expect(BRAIN_PATHS.v4).toBe('docs/prototypes/coach-chat-artifact/catalogue.json')
    const v3 = loadBrain('v3', REPO_ROOT), v4 = loadBrain('v4', REPO_ROOT)
    expect(v3.rich?.safetyVersion).toBe('brain-v3-safety/3')
    expect(v4.rich?.safetyVersion).toBe('brain-v4-safety/1')
    expect(v4.rich?.proposalsOn).toBe(false)
    expect(v4.rich?.conditions.length).toBe(15)
    // v4 rows carry the fit and what a step builds on; every v4 need row has a rung of 1–3.
    for (const rows of Object.values(v4.rich!.needMap)) for (const row of rows) expect([1, 2, 3]).toContain(row[3])
    expect(loadBrain('v2', REPO_ROOT).rich).toBeNull()
  })

  it('turns v3 and v4 into the shape the tools read: the seven contract conditions only, proposals left out by default', () => {
    const rich = loadBrain('v4', REPO_ROOT).rich!
    const tools = toToolsCatalogue(rich)
    const proposed = Object.keys(rich.practices).filter((id) => rich.practices[id].pr)
    expect(proposed.length).toBe(18)
    for (const id of proposed) expect(tools.practices[id]).toBeUndefined()
    expect(Object.keys(toToolsCatalogue(rich, { proposals: true }).practices)).toEqual(expect.arrayContaining(proposed))
    for (const p of Object.values(tools.practices)) for (const c of p.c) expect(['asthma', 'pregnancy', 'heart', 'epilepsy', 'trauma', 'bereavement', 'depression']).toContain(c)
    expect(tools.conditions.length).toBe(7)
    expect(Object.keys(loadCatalogue('v3', REPO_ROOT).needMap)).toContain('postnatal')
  })

  it('refuses a v4 catalogue with a broken need row, and names the way back when a file is missing', () => {
    const rich = loadBrain('v4', REPO_ROOT).rich!
    expect(() => parseRichCatalogue({ ...rich, needMap: { sleep: [['WS-X', 1, 'great', 1]] } })).toThrow()
    expect(() => parseRichCatalogue({ ...rich, needMap: { sleep: [['WS-X', 1, 'moderate', 4]] } })).toThrow()
    let message = ''
    try {
      loadBrain('v4', '/nonexistent')
    } catch (e) {
      message = (e as Error).message
    }
    expect(message).toMatch(/BRAIN_VERSION=v2/)
  })
})

describe('brain tools (ported from the coach chat artifact)', () => {
  it('find_stateflips matches words and the known need', () => {
    const r = findStateflips(cat, { ...freshState(), need: 'sleep' }, 'racing thoughts at night')
    expect(r.ok && r.value.length).toBeGreaterThan(0)
    expect(r.ok && r.value.length).toBeLessThanOrEqual(8)
  })

  it('set_plan rejects an unknown id and never changes state on a rejection', () => {
    const s = freshState()
    const bad = setPlan(cat, s, 'SF-NOPE-99', TODAY)
    expect(bad.ok).toBe(false)
    expect(bad.state).toBe(s)
    const good = setPlan(cat, s, sleepFlip().id, TODAY)
    expect(good.ok && good.state.plan?.stateflipId).toBe(sleepFlip().id)
    expect(s.plan).toBeNull()
  })

  it('practices_for needs a plan, returns at most 12, no repeated names', () => {
    expect(practicesFor(cat, freshState()).ok).toBe(false)
    const list = allowedPractices(cat, planned())
    expect(list.length).toBeGreaterThan(0)
    expect(list.length).toBeLessThanOrEqual(12)
    expect(new Set(list.map((p) => p.practice)).size).toBe(list.length)
  })

  it('note_health removes what a condition rules out and ignores unknown conditions', () => {
    const all = allowedPractices(cat, planned())
    const ruledOut = all.filter((p) => cat.practices[p.id].c.includes('asthma'))
    const s = noteHealth(cat, planned(), ['asthma', 'made-up']).state
    expect(s.conditions).toEqual(['asthma'])
    const after = allowedPractices(cat, s).map((p) => p.id)
    for (const p of ruledOut) expect(after).not.toContain(p.id)
    for (const id of after) expect(cat.practices[id].c).not.toContain('asthma')
  })

  it('offer_chapter only offers an allowed practice, once a day, never in a low-mood pause', () => {
    const s = planned()
    const first = allowedPractices(cat, s)[0]
    expect(offerChapter(cat, s, { practice_id: 'WS-INVENTED', minutes: 5, plain_words: 'x' }, TODAY).ok).toBe(false)
    const r = offerChapter(cat, s, { practice_id: first.id, minutes: 99, plain_words: 'A few calm minutes WS-BL-02 before bed.' }, TODAY)
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.value.minutes).toBe(10)
      expect(r.value.words).not.toMatch(/WS-/)
    }
    const played = planned({ chapters: [{ day: TODAY, practiceId: first.id, minutes: 5 }] })
    expect(offerChapter(cat, played, { practice_id: first.id, minutes: 5, plain_words: 'x' }, TODAY).ok).toBe(false)
    const low = planned({ checkins: [{ day: '2026-12-21', before: 4, after: 2 }, { day: '2026-12-22', before: 4, after: 4 }] })
    expect(lowMoodPause(low)).toBe(true)
    expect(offerChapter(cat, low, { practice_id: first.id, minutes: 5, plain_words: 'x' }, TODAY).ok).toBe(false)
  })

  it('the low-mood pause also catches three falling after-scores', () => {
    expect(lowMoodPause(planned({ checkins: [8, 7, 6].map((after) => ({ day: TODAY, before: 5, after })) }))).toBe(true)
    expect(lowMoodPause(planned({ checkins: [6, 7, 8].map((after) => ({ day: TODAY, before: 5, after })) }))).toBe(false)
  })

  it('runTool dispatches every defined tool and rejects unknown names without throwing', () => {
    expect(TOOL_DEFS.map((t) => t.name)).toEqual(['find_stateflips', 'set_plan', 'note_health', 'practices_for', 'offer_chapter', 'flag_risk'])
    expect(runTool(cat, freshState(), 'delete_everything', {}, TODAY).ok).toBe(false)
    expect(runTool(cat, planned(), 'practices_for', {}, TODAY).ok).toBe(true)
  })
})

describe('virtual brain (the fallback coach)', () => {
  it('asks for the need once when it is unknown', () => {
    const r = virtualTurn(cat, freshState(), { text: 'hi', today: TODAY, localTime: '20:00', turn: 0 })
    expect(r.bubbles).toHaveLength(1)
    expect((r.bubbles[0].match(/\?/g) ?? []).length).toBe(1)
  })

  it('sets a plan and offers an allowed practice, in at most two bubbles, without ids or "!"', () => {
    const r = virtualTurn(cat, freshState(), { text: 'my sleep is a mess', today: TODAY, localTime: '20:00', turn: 1 })
    expect(r.state.plan).not.toBeNull()
    expect(r.state.pending).not.toBeNull()
    expect(allowedPractices(cat, r.state).map((p) => p.id)).toContain(r.state.pending?.practiceId)
    expect(r.bubbles.length).toBeLessThanOrEqual(2)
    expect(r.bubbles.join(' ')).not.toMatch(/\b(SF|WS)-|!/)
  })

  it('pauses on low mood and does not offer', () => {
    const low = planned({ checkins: [{ day: TODAY, before: 3, after: 2 }, { day: TODAY, before: 3, after: 1 }] })
    const r = virtualTurn(cat, low, { text: 'ok', today: TODAY, localTime: '20:00', turn: 2 })
    expect(r.state.pending).toBeNull()
    expect(r.bubbles.join(' ')).toMatch(/doctor or therapist/)
  })

  it('lets the learning loop reorder but never add', () => {
    const s = planned()
    const r = virtualTurn(cat, s, { text: 'ok', today: TODAY, localTime: '20:00', turn: 3, rank: (allowed) => [{ ...allowed[0], id: 'WS-INVENTED' }, ...allowed.slice().reverse()] })
    const allowed = allowedPractices(cat, s)
    expect(r.state.pending?.practiceId).toBe(allowed[allowed.length - 1].id)
  })
})
