import { describe, expect, it } from 'vitest'
import { baseAkpById } from './akps'
import { chapterMinutes, chaptersFor, chapterTotals, costPerFlipAt, gamePlan, mediaCostAt, MODEL_MINUTES, replan, SLEEP_FLIP_ID } from './chapters'
import { MEDIA, total } from './costModel'
import { sleepFlip } from './flipModel'
import { sleepChapterPlan } from './sleepChapterPlan'
import { calibrationChapters } from './stateFlipFormulas'

describe('the Chapter contract (U170)', () => {
  const list = chaptersFor(SLEEP_FLIP_ID)

  it('has the one model’s 42 chapters for start 25, numbered and id’d', () => {
    expect(list).toHaveLength(calibrationChapters(1))
    expect(list).toHaveLength(42)
    expect(list[6].id).toBe('CH-SF-PHY-01-007')
    list.forEach((c, i) => expect(c.number).toBe(i + 1))
  })

  it('follows sleepChapterPlan for score, uplift, progress and layer', () => {
    const plan = sleepChapterPlan()
    list.forEach((c, i) => {
      expect(c.scoreBefore).toBe(plan[i].before)
      expect(c.scoreAfter).toBe(plan[i].after)
      expect(c.causalLayer).toBe(plan[i].layer)
      expect(c.progressToTarget).toBe(plan[i].progress)
    })
    expect(list.at(-1)!.progressToTarget).toBe(1)
    expect(list.at(-1)!.reaches).toBe('Z')
  })

  it('keeps minutes between 3 and 8, by layer', () => {
    for (const c of list) {
      expect(c.minutes).toBeGreaterThanOrEqual(3)
      expect(c.minutes).toBeLessThanOrEqual(8)
      expect(c.minutes).toBe(chapterMinutes(c.causalLayer, c.number))
    }
  })

  it('has every AKP in the catalogue, five layers, and no video cost', () => {
    for (const c of list) {
      for (const m of MEDIA) for (const a of c.layers[m].akps) expect(baseAkpById(a.id), a.id).toBeDefined()
      expect(c.layers.script.akps).toHaveLength(2)
      expect(c.layers.video.cost).toBe(0)
      expect(c.totalCost).toBeCloseTo(MEDIA.reduce((t, m) => t + c.layers[m].cost, 0), 10)
    }
  })

  it('prices each chapter with costModel at its own length', () => {
    for (const c of list) expect(c.totalCost).toBeCloseTo(total(mediaCostAt(c.minutes)), 10)
  })

  it('builds a readable, deterministic draft prompt', () => {
    const c = list[0]
    expect(c.prompt).toMatch(/^DRAFT PROMPT, NOT SENT/)
    expect(c.prompt).toContain('3 minutes')
    for (const a of c.layers.voice.akps) expect(c.prompt).toContain(a.id)
    expect(chaptersFor(SLEEP_FLIP_ID)[0].prompt).toBe(c.prompt)
  })

  it('uses the four sleep markers as the check-in', () => {
    expect(list[0].checkIn.questions.map((q) => q.id)).toEqual(['latency', 'wakings', 'hours', 'energy'])
  })

  it('returns no chapters for StateFlips without a per-chapter plan', () => {
    expect(chaptersFor('SF-MEN-01')).toEqual([])
  })

  it('totals agree with the one model', () => {
    const t = chapterTotals()
    const s = sleepFlip(1)
    // At the model's 10 minutes the formula gives the model's figure exactly.
    expect(total(mediaCostAt(MODEL_MINUTES))).toBeCloseTo(s.costPerChapter, 10)
    expect(costPerFlipAt(s.costPerChapter)).toBeCloseTo(s.costPerFlip, 10)
    expect(t.model.costPerFlip).toBe(s.costPerFlip)
    // With shorter chapters, the same formula on the mean chapter cost.
    expect(t.costPerFlip).toBeCloseTo((t.meanCostPerChapter * s.chaptersPlayed) / s.chance, 10)
    expect(t.costPerFlip).toBeLessThan(s.costPerFlip)
    expect(t.oneJourney).toBeCloseTo(list.reduce((a, c) => a + c.totalCost, 0), 10)
    expect(t.per1000Flips).toBeCloseTo(t.costPerFlip * 1000, 6)
  })
})

describe('the Coach Planner (gamePlan, replan)', () => {
  const base = { startScore: 25, minutesPerDay: 15, daysPerWeek: 5, busyDays: [2] }

  it('plans the model’s chapters and fits each day’s minutes', () => {
    const p = gamePlan(base)
    expect(p.chapters).toBe(42)
    expect(p.totalMinutes).toBe(chaptersFor(SLEEP_FLIP_ID).reduce((t, c) => t + c.minutes, 0))
    expect(p.days.flatMap((d) => d.slots)).toHaveLength(42)
    for (const d of p.days) {
      if (d.rest) expect(d.slots).toHaveLength(0)
      if (d.busy) expect(d.slots.length).toBeLessThanOrEqual(1)
      expect(d.slots.length).toBeLessThanOrEqual(3)
      if (d.slots.length > 1) expect(d.minutes).toBeLessThanOrEqual(15)
    }
    expect(p.chance).toBe(sleepFlip(1).chance)
  })

  it('a higher start needs fewer chapters; more minutes need fewer days', () => {
    expect(gamePlan({ ...base, startScore: 50 }).chapters).toBeLessThan(42)
    expect(gamePlan({ ...base, minutesPerDay: 30 }).calendarDays).toBeLessThan(gamePlan(base).calendarDays)
  })

  it('better compresses, same swaps, worse extends; played chapters stay', () => {
    const p = gamePlan(base)
    const b = replan(p, 'better', 10)
    expect(b.plan.chapters).toBeLessThan(42)
    expect(b.skipped.length).toBe(42 - b.plan.chapters)
    const s = replan(p, 'same', 10)
    expect(s.plan.chapters).toBe(42)
    expect(s.swapped).toEqual(['11', '12', '13'])
    expect(s.plan.slots[10].lead).not.toBe(p.slots[10].lead)
    const w = replan(p, 'worse', 10)
    expect(w.plan.chapters).toBe(42 + w.added.length)
    expect(w.added[0]).toBe('11r')
    for (const r of [b, s, w]) {
      expect(r.plan.played).toBe(10)
      expect(r.plan.slots.slice(0, 10)).toEqual(p.slots.slice(0, 10))
    }
  })
})
