import { describe, expect, it } from 'vitest'
import { chapterTotals, chaptersFor, flipTime, livePlan, sleepTime, SLEEP_FLIP_ID } from '../admin/data/chapters'
import { flipNumbers, stateFlipById } from '../admin/data/stateFlips'
import { audienceClusters } from '../admin/data/audienceCnn'
import { GOOD_SCORE } from '../admin/data/stateFlipSleep'
import { simulatorCases, WORSE_CHECKINS } from './cases'
import { EDGES, NODES, edgeById, nodeById, VIEW_H, VIEW_W, NODE_W, NODE_H } from './system'

const cases = simulatorCases()

describe('simulator cases', () => {
  it('has the four cases, each with steps', () => {
    expect(cases.map((c) => c.id)).toEqual(['sleep', 'stress', 'b2b2c', 'replan'])
    for (const c of cases) expect(c.steps.length).toBeGreaterThanOrEqual(4)
  })

  it('every step references existing nodes and edges, and every edge joins two of its nodes', () => {
    for (const c of cases) {
      const ids = new Set(c.steps.map((s) => s.id))
      expect(ids.size).toBe(c.steps.length)
      for (const s of c.steps) {
        expect(s.nodes.length).toBeGreaterThan(0)
        for (const n of s.nodes) expect(nodeById(n), `${c.id}/${s.id}/${n}`).toBeTruthy()
        for (const e of s.edges) {
          const edge = edgeById(e)
          expect(edge, `${c.id}/${s.id}/${e}`).toBeTruthy()
          expect(s.nodes, `${c.id}/${s.id}/${e}`).toContain(edge!.from)
          expect(s.nodes, `${c.id}/${s.id}/${e}`).toContain(edge!.to)
        }
      }
    }
  })

  it('every cluster and StateFlip exists in the data', () => {
    const names = new Set(audienceClusters().map((c) => c.name))
    for (const c of cases) {
      expect(names.has(c.cluster.name)).toBe(true)
      expect(stateFlipById(c.flip.id)?.title).toBe(c.flip.title)
    }
  })

  it('sleep: start 25, chapter 7 and the totals come from the chapter model', () => {
    const s = cases[0]
    const ch = chaptersFor(SLEEP_FLIP_ID)
    const t = sleepTime()
    expect(s.start).toBe(25)
    expect(s.end.chapters).toBe(ch.length)
    expect(s.end.days).toBe(t.days)
    expect(s.end.cost).toBeCloseTo(chapterTotals().oneJourney, 6)
    expect(s.end.score).toBeGreaterThanOrEqual(GOOD_SCORE)
    const c7 = s.steps.find((x) => x.id === 'ch7')!
    expect(c7.chips.map((x) => x.text)).toContain(`lead AKP: ${ch[6].layers.script.akps[0].name}`)
    expect(c7.chips.map((x) => x.text)).toContain(`$${ch[6].totalCost.toFixed(2)} per chapter`)
    expect(c7.score).toBe(Math.round(ch[6].scoreBefore * 10) / 10)
  })

  it('cohort cases follow their StateFlip’s median person and cross the flip', () => {
    for (const c of cases.filter((x) => x.id === 'stress' || x.id === 'b2b2c')) {
      const n = flipNumbers(stateFlipById(c.flip.id)!)
      const t = flipTime(n.medianChapters)
      expect(c.end.chapters).toBe(t.chapters)
      expect(c.end.days).toBe(t.days)
      expect(c.end.score).toBeGreaterThanOrEqual(GOOD_SCORE)
      expect(c.start).toBeLessThan(GOOD_SCORE)
    }
  })

  it('re-plan: a worse week makes the path longer, and the end matches the live plan', () => {
    const r = cases[3]
    const lp = livePlan(0, WORSE_CHECKINS, { sleep: true })
    expect(lp.status).toBe('worse')
    expect(r.end.chapters).toBe(lp.now.chapters)
    expect(r.end.chapters).toBeGreaterThan(cases[0].end.chapters)
    expect(r.end.days).toBeGreaterThan(cases[0].end.days)
    expect(r.end.cost).toBeGreaterThan(cases[0].end.cost)
    expect(r.end.score).toBeGreaterThanOrEqual(GOOD_SCORE)
  })

  it('reader text carries no internal ids or file paths', () => {
    const text = JSON.stringify(cases)
    expect(text).not.toMatch(/\b[UJO]\d{2,3}\b|\.tsx?\b|src\//)
    expect(text).not.toMatch(/WS-|WN-|WM-|WI-/)
  })
})

describe('system diagram', () => {
  it('edges join known nodes and stay inside the view', () => {
    for (const e of EDGES) {
      expect(nodeById(e.from)).toBeTruthy()
      expect(nodeById(e.to)).toBeTruthy()
      for (const [x, y] of e.points) {
        expect(x).toBeGreaterThanOrEqual(0)
        expect(x).toBeLessThanOrEqual(VIEW_W)
        expect(y).toBeGreaterThanOrEqual(0)
        expect(y).toBeLessThanOrEqual(VIEW_H)
      }
    }
  })
  it('nodes do not overlap', () => {
    for (const a of NODES) for (const b of NODES) {
      if (a.id >= b.id) continue
      const apart = Math.abs(a.x - b.x) >= NODE_W + 8 || Math.abs(a.y - b.y) >= NODE_H + 8
      expect(apart, `${a.id} ${b.id}`).toBe(true)
    }
  })
})
