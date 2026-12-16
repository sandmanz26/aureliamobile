/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { GOALS } from '../../admin/data/productGoals'
import { choose, conversion, enter, fill, jumpToChapter, nextDay, progressView, SAMPLE_PATHS, scenario, skipToTonight, start, tokens, walk } from './engine'
import { edgesOf, FLIP_KEYS, isRouter, MILESTONES, nodeById, scenarioGraph, scenarioGraphJson, STAGES } from './scenarioGraph'

const graph = scenarioGraph()
const ids = new Set(graph.nodes.map((n) => n.id))

describe('scenario graph (U290)', () => {
  it('has unique ids, every stage used, and every choice and route leads to a real node', () => {
    expect(ids.size).toBe(graph.nodes.length)
    for (const s of STAGES) expect(graph.nodes.some((n) => n.stage === s.id), s.id).toBe(true)
    for (const n of graph.nodes) for (const e of edgesOf(n)) expect(ids.has(e.to), `${n.id} → ${e.to}`).toBe(true)
  })

  it('every node is reachable from the first visit', () => {
    const seen = new Set([graph.start])
    const queue = [graph.start]
    while (queue.length) for (const e of edgesOf(nodeById(queue.shift()!)!)) if (!seen.has(e.to)) { seen.add(e.to); queue.push(e.to) }
    expect([...ids].filter((id) => !seen.has(id))).toEqual([])
  })

  it('screens offer 2–4 choices whose weights sum to 1; routers end on an always; terminals offer none', () => {
    for (const n of graph.nodes) {
      if (n.terminal) expect(n.choices, n.id).toEqual([])
      else if (isRouter(n)) {
        expect(n.choices, n.id).toEqual([])
        expect(n.routes!.at(-1)!.when.kind, n.id).toBe('always')
      } else {
        expect(n.choices.length, n.id).toBeGreaterThanOrEqual(2)
        expect(n.choices.length, n.id).toBeLessThanOrEqual(4)
        expect(n.choices.reduce((t, c) => t + c.weight, 0), n.id).toBeCloseTo(1, 6)
        expect(n.copy.length, n.id).toBeGreaterThan(0)
      }
    }
  })

  it('names a real product and wellness metric on every node', () => {
    const metrics = new Map(GOALS.map((g) => [g.id, g.group]))
    for (const n of graph.nodes) {
      expect(metrics.has(n.productMetric), n.id).toBe(true)
      expect(['wellness', 'safety'].includes(metrics.get(n.wellnessMetric) ?? '') || n.wellnessMetric === 'felt', n.id).toBe(true)
    }
  })

  it('covers the asked moments: drop-offs, milestones, the five coach messages, safety, recap, rough week and the StateFlip', () => {
    const drops = graph.nodes.filter((n) => n.dropOff)
    expect(drops.length).toBeGreaterThanOrEqual(5)
    for (const d of drops) expect(d.choices.some((c) => c.next === 'end'), d.id).toBe(true)
    for (const m of MILESTONES) expect(graph.nodes.some((n) => n.milestone === m.id), m.id).toBe(true)
    expect(new Set(graph.nodes.map((n) => n.coach).filter(Boolean))).toEqual(new Set(['morning', 'tonight', 'missed', 'streak', 'stalled']))
    for (const id of ['first_visit', 'brief', 'three_questions', 'chapter1_made', 'chapter1_play', 'checkin_first', 'day2_return', 'day2_no_return', 'tonight_repeat', 'tonight_deload', 'rough_week', 'safety_route', 'recap', 'flip_reached', 'm_kept']) expect(ids.has(id), id).toBe(true)
  })

  it('grounds the chapters in the AI brain: the StateFlip lands inside the plan’s range for every StateFlip', () => {
    for (const k of FLIP_KEYS) {
      const p = graph.plans[k]
      expect(p.planChapters, k).toBeGreaterThan(20)
      expect(p.flipChapter, k).toBeGreaterThanOrEqual(p.range[0])
      expect(p.flipChapter, k).toBeLessThanOrEqual(p.range[1])
      expect(p.learnt < p.halfway && p.halfway < p.easier && p.easier < p.flipChapter, k).toBe(true)
      expect(p.deloads.length, k).toBeGreaterThan(0)
      expect(p.chapters.filter((c) => c.kind === 'deload').map((c) => c.n), k).toEqual(p.deloads)
    }
  })

  it('at least one path reaches the StateFlip within the plan’s chapter range, for each StateFlip', () => {
    for (const k of FLIP_KEYS) {
      const pick = { sleep: 'sleep', stress: 'stress', anxiety: 'anxiety', 'low-mood': 'low' }[k]
      const w = walk((node, s, r) => (node.id === 'brief' ? pick : SAMPLE_PATHS.flip.policy(node, s, r)), { stopAt: 'flip_reached' })
      expect(w.end, k).toBe('flip')
      const [lo, hi] = graph.plans[k].range
      expect(w.state.done, k).toBeGreaterThanOrEqual(lo)
      expect(w.state.done, k).toBeLessThanOrEqual(hi)
      for (const m of ['first-calm', 'three-in-row', 'halfway', 'feels-easier', 'flipped']) expect(w.state.milestones, `${k} ${m}`).toContain(m)
    }
  })

  it('the sample paths end where they say', () => {
    const flip = walk(SAMPLE_PATHS.flip.policy)
    expect(flip.end).toBe('kept')
    expect(flip.nodes).toContain('tonight_deload')
    expect(flip.nodes).toContain('tonight_repeat')
    expect(flip.nodes).toContain('recap')
    expect(walk(SAMPLE_PATHS.rough.policy).nodes).toContain('rough_week')
    const safety = walk(SAMPLE_PATHS.safety.policy)
    expect(safety.nodes).toContain('safety_route')
    expect(safety.end).toBe('kept')
    const drop = walk(SAMPLE_PATHS.drop.policy)
    expect(drop.end).toBe('lost')
    expect(drop.nodes).toContain('drop_day2')
  })

  it('fills every token in every node’s words', () => {
    let s = jumpToChapter(start(0).state, 9, 0).state
    for (const n of graph.nodes) {
      const tk = tokens({ ...s, node: n.id })
      expect(fill(n.copy, tk), n.id).not.toMatch(/\{\w+\}/)
      expect(fill(n.system, tk), n.id).not.toMatch(/\{\w+\}/)
    }
    s = start(0).state
    expect(fill(nodeById('first_visit')!.copy, tokens(s))).not.toMatch(/\{/)
  })

  it('the JSON export matches the TypeScript source (npm run build:proto-graph)', () => {
    const file = readFileSync(resolve(process.cwd(), 'public/proto/scenario-graph.json'), 'utf8')
    expect(file).toBe(scenarioGraphJson())
    expect(JSON.parse(file).nodes.length).toBe(graph.nodes.length)
  })
})

describe('prototype engine (U290)', () => {
  it('choices move the journey: StateFlip, minutes, chapter, check-in and the steer', () => {
    let s = start(0).state
    expect(s.node).toBe('first_visit')
    s = choose(s, 'tell', 0).state
    s = choose(s, 'stress', 0).state
    expect(s.flip).toBe('stress')
    s = choose(s, 'mild', 0).state
    expect(s.minutes).toBe(3)
    expect(s.node).toBe('chapter1_made')
    s = choose(s, 'play', 0).state
    s = choose(s, 'end', 0).state
    expect(s.done).toBe(1)
    expect(s.node).toBe('checkin_first')
    const step = choose(s, 'worse', 0, 4200)
    expect(step.state.steer).toBe('dose-down')
    expect(step.state.shorter).toBe(2)
    expect(step.state.node).toBe('day2_return')
    expect(step.log[0]).toMatchObject({ who: 'user', kind: 'choice', ms: 4200 })
    expect(step.log.some((l) => l.who === 'ai')).toBe(true)
  })

  it('feeling calmer after chapter 1 is the first calm night, then the morning after', () => {
    let s = start(0).state
    for (const id of ['tell', 'sleep', 'moderate', 'play', 'end', 'calmer']) s = choose(s, id, 0).state
    expect(s.node).toBe('m_first_calm')
    expect(s.milestones).toEqual(['first-calm'])
    s = choose(s, 'keep', 0).state
    expect(s.node).toBe('day2_return')
    expect(s.day).toBe(2)
  })

  it('skips time and jumps chapters; milestones before the jump are kept, later ones still happen', () => {
    let s = start(0).state
    expect(nextDay(s, 0).state).toBe(s)
    s = jumpToChapter(s, 7, 0).state
    expect(s.done).toBe(6)
    expect(s.node).toBe('coach_tonight')
    expect(s.milestones).toContain('three-in-row')
    expect(s.milestones).not.toContain('halfway')
    s = choose(s, 'open', 0).state
    expect(s.node).toBe('tonight_deload')
    s = skipToTonight(s, 0).state
    expect(s.node).toBe('coach_tonight')
    const morning = nextDay(s, 0).state
    expect(morning.day).toBe(s.day + 1)
    const f = graph.plans.sleep
    let j = jumpToChapter(s, f.flipChapter, 0).state
    for (const id of ['open', 'play', 'end', 'calmer']) j = choose(j, id, 0).state
    expect(j.node).toBe('m_flipped')
  })

  it('a rough week and the safety route update what Progress shows', () => {
    const base = jumpToChapter(start(0).state, 8, 0).state
    expect(progressView(base).demoState).toBe('active')
    const rough = scenario(base, 'rough', 0).state
    expect(rough.node).toBe('rough_week')
    expect(progressView(rough)).toMatchObject({ demoState: 'rough', sentence: 'A heavy week. You’re still here.' })
    const safety = choose(scenario(base, 'safety', 0).state, 'unsafe', 0).state
    expect(safety.node).toBe('safety_route')
    expect(safety.paused).toBe(true)
    const unsafeCheckIn = choose(enter(base, 'checkin_after', 0).state, 'unsafe', 0).state
    expect(unsafeCheckIn.node).toBe('safety_route')
    expect(unsafeCheckIn.checkIns.every((c) => !c.note)).toBe(true)
  })

  it('the conversion pathway narrows from the first visit to the StateFlip (simulated)', () => {
    const c = conversion(null, 300)
    const shares = c.steps.map((s) => s.share)
    for (let i = 1; i < shares.length; i++) expect(shares[i]).toBeLessThanOrEqual(shares[i - 1])
    expect(shares.at(-1)).toBeGreaterThan(0)
  })
})
