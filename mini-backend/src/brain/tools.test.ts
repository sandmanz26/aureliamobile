import { describe, expect, it } from 'vitest'
import { catalogue, REPO_ROOT } from '../testing/fixtures.js'
import { BRAIN_PATHS, loadCatalogue, parseCatalogue } from './catalogue.js'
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

  it('has a path switch for brain v3 and says clearly when it is not built', () => {
    expect(BRAIN_PATHS.v3).toContain('graph/brain-v3/')
    let message = ''
    try {
      loadCatalogue('v3', REPO_ROOT)
    } catch (e) {
      message = (e as Error).message
    }
    // Either v3 exists and parses, or the error names the path and the way back.
    if (message) expect(message).toMatch(/BRAIN_VERSION=v2/)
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
    expect(TOOL_DEFS.map((t) => t.name)).toEqual(['find_stateflips', 'set_plan', 'note_health', 'practices_for', 'offer_chapter'])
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
