import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PRIORITY_CUTS, confidenceOf, featureNeeds, levelOf, onTop, priorityOf, toBuild } from './featureNeeds'
import type { LogEntry, SimData } from './simulation'
import { NO_EVIDENCE, UI_DEFS, chipsFit, nextCounts, nextThen, questionOf, questionWord, scaleFits, uiNeeds } from './uiNeeds'

const load = (f: string) => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8')) as SimData
const d4full = load('seriesB-iteration4.json')
/** J430: seed iter1 alone (without the every-seed spread), for the per-seed detectors and formula. */
const d4 = { ...d4full, iteration: { ...d4full.iteration!, needsAcross: undefined } } as SimData
const ROOT = resolve(__dirname, '../../../..')

/** A one-person run whose chapter 1 log is `log` (everything else from Iteration 4th's first persona). */
function withLog(log: Partial<LogEntry>[]): SimData {
  const p = structuredClone(d4.personas[0])
  const base = { slot: 1, window: 'Before' as const, agent: 'x', akps: [], sys: '', reply: { t: null, kind: 'none' as const, rule: '' } }
  p.chapters = [{ ...p.chapters[0], reminders: [], log: log.map((e, i) => ({ ...base, id: `t${i}`, ui: 'say', text: '', ...e })) as LogEntry[] }]
  return { ...d4, personas: [p] }
}
const ids = (d: SimData) => uiNeeds(d).needs.map((n) => n.id)

describe('UI to work on (J428)', () => {
  const r = uiNeeds(d4)

  it('every issue names real files that hold what it says', () => {
    for (const def of UI_DEFS) {
      expect(def.code.length).toBeGreaterThan(0)
      for (const c of def.code) {
        const p = resolve(ROOT, c.path)
        expect(existsSync(p), c.path).toBe(true)
        if (c.has) expect(readFileSync(p, 'utf8').includes(c.has), `${c.path} has ${c.has}`).toBe(true)
      }
      for (const t of [def.what, def.fix]) expect(t.split(/\s+/).length, t).toBeLessThanOrEqual(15)
    }
  })

  it('reads the question a message asks, and whether its answer fits', () => {
    expect(questionOf('Quick check, no effort: how are you now? Tap a face for before and now.')).toBe('how are you now')
    expect(questionWord('Looking back over the whole arc, what do you notice')).toBe('what')
    expect(scaleFits('How are you now, next to before')).toBe(true)
    expect(scaleFits('Did the cue feel natural and easy to start')).toBe(false)
    expect(scaleFits('What worked best when you took the lead')).toBe(false)
    expect(chipsFit('Does worry about tomorrow keep pulling you back on', ['Clock', 'Tomorrow', 'Both', 'Neither'])).toBe(false)
    expect(chipsFit('Does clock-watching or worry about tomorrow keep you awake', ['Clock', 'Tomorrow'])).toBe(true)
    expect(chipsFit('Is today a hard one', ['Yes', 'No'])).toBe(true)
    expect(chipsFit('Where do you notice it most', ['Jaw', 'Chest'])).toBe(true)
  })

  it('each detector fires on its own evidence and stays quiet without it', () => {
    expect(ids(withLog([{ ui: 'rating', text: 'Did that help? Tap a face for before and now.' }]))).toContain('checkin-format')
    expect(ids(withLog([{ ui: 'rating', text: 'How are you now? Tap a face for before and now.' }]))).not.toContain('checkin-format')
    expect(ids(withLog([{ ui: 'chips', text: 'Does it keep you up?', opts: ['Clock', 'Tomorrow'] }]))).toContain('chips-fit')
    expect(ids(withLog([{ ui: 'chips', text: 'Does it keep you up?', opts: ['Yes', 'No'] }]))).not.toContain('chips-fit')
    expect(ids(withLog([{ ui: 'chips', text: 'All good. A lighter rhythm is yours to choose any time. Where else?', opts: ['Work', 'Home'] }]))).toContain('offer-no-button')
    expect(ids(withLog([{ ui: 'chips', text: 'A lighter rhythm is yours to choose any time.', opts: ['Lighter rhythm', 'Keep going'] }]))).not.toContain('offer-no-button')
    expect(ids(withLog([{ text: 'Your StateFlip is close.' }]))).toContain('internal-words')
    expect(ids(withLog([{ text: 'Nice work tonight.' }]))).not.toContain('internal-words')
  })

  it('a run the detectors cannot measure says so instead of inventing an issue', () => {
    const older = r.checked.find((c) => c.id === 'older-faces')
    expect(older?.why).toMatch(/^Not measurable/)
    for (const c of r.checked) expect(c.why === NO_EVIDENCE || c.why.startsWith('Not measurable')).toBe(true)
  })

  it('priority by the feature-needs formula; examples are verbatim from the run', () => {
    const shown = new Set(d4.personas.flatMap((p) => p.chapters.flatMap((c) => [
      ...c.log.flatMap((e) => [e.text, ...(e.text.split(/(?<=[.!?])\s+/)), ...(e.opts ? [`${questionOf(e.text)}? → ${e.opts.join(' / ')}`] : [])]),
      ...c.reminders.map((x) => x.text.replace(/\s*\(.*\)\s*$/, '')),
      ...c.akps.map((a) => a.name),
    ])))
    for (const n of r.needs) {
      expect(n.confidence).toBe(confidenceOf(n.people.length, n.instances, n.basis))
      expect(n.priority).toBe(priorityOf(n.reach, n.severity, n.confidence))
      expect(n.level).toBe(levelOf(n.priority))
      if (n.id !== 'plan-vs-played') for (const x of n.examples) expect(shown.has(x), x).toBe(true)
    }
    for (let i = 1; i < r.needs.length; i++) expect(r.needs[i - 1].priority).toBeGreaterThanOrEqual(r.needs[i].priority)
    expect(r.needs.length + r.checked.length).toBe(UI_DEFS.length)
  })

  it('priority words and the summary: cut-offs 30 and 15; the summary counts the cards on top', () => {
    expect(PRIORITY_CUTS).toEqual({ high: 30, medium: 15 })
    expect([levelOf(30), levelOf(29), levelOf(15), levelOf(14)]).toEqual(['High', 'Medium', 'Medium', 'Low'])
    expect(onTop(['High', 'Medium', 'Low'])).toBe(2)
    expect(onTop(['Low', 'Low', 'Low', 'Low'])).toBe(3)
    expect(onTop([])).toBe(0)
    expect(nextThen({ features: 5, ui: 1 })).toBe('Then build 5 features and fix 1 UI issue.')
    expect(nextThen({ features: null, ui: null })).toBe('')
    const c = nextCounts(featureNeeds(d4), r)
    expect(c.features).toBe(onTop(toBuild(featureNeeds(d4).needs).map((n) => levelOf(n.priority))))
  })

  it('J430: over every seed — priority is the mean over all seeds, each issue says in how many it was seen', () => {
    const all = uiNeeds(d4full)
    const ac = d4full.iteration!.needsAcross!
    for (const n of all.needs) {
      const a = ac.ui.find((x) => x.id === n.id)!
      expect(n.priority).toBe(Math.round(a.priority))
      expect(n.level).toBe(levelOf(n.priority))
      expect(n.across!.seen).toBe(a.seen)
    }
    expect(all.needs.length + all.checked.length).toBe(UI_DEFS.length)
    expect(all.needs.map((n) => [n.id, n.priority, n.level, n.across!.seen])).toMatchSnapshot()
  })

  it('Iteration 4th: the issues it finds (a snapshot, so a change shows in review)', () => {
    expect(r.needs.map((n) => [n.id, n.priority, n.level, n.people.length, n.instances])).toMatchSnapshot()
  })

  it('generic: runs on every iteration’s file without throwing', () => {
    for (const f of ['seriesB-iteration1.json', 'seriesB-iteration2.json', 'seriesB-iteration3.json']) {
      const x = uiNeeds(load(f))
      expect(x.needs.length + x.checked.length).toBe(UI_DEFS.length)
    }
  })
})
