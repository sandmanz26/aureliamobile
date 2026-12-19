import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { COMPARE_ROWS, attribution, changedPeople, seedDiff } from './iterationCompare'
import { NEXT_EXPECT, expectedVsActual, nextFor } from './nextIteration'
import { decisionTally, findingsB, typedRate } from './seriesB'
import { overallIdeas } from './sessionScore'
import { runLoop } from './predictionLoop'
import type { SimData } from './simulation'

// Iteration 2nd (J416 / U310): one change against Iteration 1st (every new insight on a card after the chapter it fires
// in), everything else the same. These pin the honest reading: as our rules are nothing but the cards can differ.
const read = (f: string) => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8')) as SimData
const d1 = read('seriesB-iteration1.json')
const d2 = read('seriesB-iteration2.json')
const run = d2.iteration!

describe('Iteration 2nd (U310)', () => {
  it('changes only the cards: same personas, plays, replies, check-ins and ends as Iteration 1st', () => {
    expect(d2.personas.map((p) => p.id)).toEqual(d1.personas.map((p) => p.id))
    const asks = (c: SimData['personas'][number]['chapters'][number]) => c.log.filter((e) => e.reply && e.reply.kind !== 'n/a').map((e) => [e.id, e.reply!.t, e.reply!.kind, e.checkin ?? null])
    const strip = (d: SimData) => JSON.stringify(d.personas.map((p) => ({ end: p.end, ch: p.chapters.map((c) => ({ play: c.play, steer: c.steer, asks: asks(c) })) })))
    expect(strip(d2)).toBe(strip(d1))
    expect(typedRate(d2)).toEqual(typedRate(d1))
    // The only added messages are the brain's insight cards, after the chapter, in played chapters, carrying its insights.
    for (let i = 0; i < d2.personas.length; i++) for (let k = 0; k < d2.personas[i].chapters.length; k++) {
      const c2 = d2.personas[i].chapters[k], c1 = d1.personas[i].chapters[k]
      const extra = c2.log.filter((e) => !c1.log.some((x) => x.id === e.id))
      for (const e of extra) {
        expect(e.id).toBe('DS-insight')
        expect(e.window).toBe('After')
        expect(e.brain).toBe('insight')
        expect(c2.play.ok).toBe(true)
        expect(e.card?.brain?.map((b) => b.rule)).toEqual(c2.data!.decisions.filter((x) => x.type === 'insight').map((x) => x.rule))
      }
    }
  })

  it('shows every insight made in a played chapter: 42 of 44 (5 of 44 in Iteration 1st)', () => {
    const t1 = decisionTally(d1).find((x) => x.type === 'insight')!, t2 = decisionTally(d2).find((x) => x.type === 'insight')!
    expect([t1.shown, t1.fired]).toEqual([5, 44])
    expect([t2.shown, t2.fired]).toEqual([42, 44])
    for (const p of d2.personas) for (const c of p.chapters) for (const x of c.data?.decisions ?? []) if (x.type === 'insight') expect(x.shown).toBe(c.play.ok)
  })

  it('reports both realities: as-is identical, the assumption labelled with its two numbers', () => {
    expect(run.baseline).toBe('series-b-iteration-1')
    expect([run.assumption.CARD_NEW, run.assumption.CARD_REPEAT]).toEqual([0.04, -0.02])
    expect(run.assumption.note).toMatch(/ASSUMPTION, hidden from the brain/)
    expect(changedPeople(run, 'asIs')).toEqual([])
    const a = attribution(run, 'asIs')
    // U311 added rows Iteration 2nd does not measure (felt uplift): they read null, not a difference.
    expect(a.filter((r) => r.diff !== 0 && r.diff !== null).map((r) => r.row.id)).toEqual(['seen'])
    // J423 (natural coach turns, every iteration regenerated): goal −24.53 → −2.06, cost $38.48 → $41.03.
    expect(run.asIs.first.goal).toBe(-2.06)
    expect(run.asIs.first.usd).toBe(41.03)
    // Under the assumption, the honest result (not tuned). Before J423: 2/4/4 → 2/3/5 (Maya stopped earlier); since
    // J423: 2/4/4 → 2/4/4, and Hana is the one whose journey moves.
    expect([run.assumed.first.flip, run.assumed.first.care, run.assumed.first.drop]).toEqual([2, 4, 4])
    expect([run.assumed.second.flip, run.assumed.second.care, run.assumed.second.drop]).toEqual([2, 4, 4])
    expect(changedPeople(run, 'assumed').map((p) => p.id)).toContain('hana')
    expect(run.variant.same).toBe(true)
  })

  it('has 20 seeds; as-is nothing but the cards differs under any seed', () => {
    expect(run.seeds.rows.map((r) => r.seed)).toEqual(['iter1', ...Array.from({ length: 19 }, (_, i) => `seed-${String(i + 2).padStart(2, '0')}`)])
    for (const row of COMPARE_ROWS.filter((r) => r.get(run.asIs.first) !== null)) {
      const s = seedDiff(run, 'asIs', row)
      if (row.id === 'seen') expect(s.better).toBe(20)
      else expect([s.better, s.worse, s.same]).toEqual([0, 0, 20])
    }
    expect(seedDiff(run, 'assumed', COMPARE_ROWS.find((r) => r.id === 'seen')!).better).toBe(20)
  })

  it('checks Iteration 1st’s expectations against what happened, without rewriting them', () => {
    const c = expectedVsActual(run)
    expect(c.map((x) => x.id)).toEqual(NEXT_EXPECT.map((x) => x.id))
    expect(c.map((x) => x.verdict)).toEqual(['partly', 'met', 'met', 'met'])
    expect(c[0].actual).toBe('42 of 44')
    expect(c[1].assumed).toMatch(/2\/4\/4 → 2\/4\/4/)
  })

  it('finds what changed and proposes Iteration 3rd: one reviewed AI idea against Iteration 2nd', () => {
    const f = findingsB(d2)
    expect(f.findings[0].value).toBe('0 of 10')
    expect(f.findings[1].value).toBe('42 of 44')
    for (const x of f.findings) for (const c of x.cites) expect(d2.personas.find((p) => p.id === c.persona)!.chapters.some((ch) => ch.n === c.ch)).toBe(true)
    expect(f.next).toMatch(/Iteration 3rd/)
    const n = nextFor('series-b-iteration-2')
    expect(n.target).toBe('Iteration 3rd')
    expect(n.plan.find((x) => x.id === 'stage-c')?.when).toBe('Iteration 3rd')
    // The product owner's plan for Iteration 3rd is recorded first (J417): real replies, AI reply variety, more AKPs,
    // life events, an Insight agent.
    expect(n.plan.slice(0, 5).map((x) => x.id)).toEqual(['real-replies', 'ai-variety', 'more-akps', 'life-events', 'insight-agent'])
    const akpIds = new Set(d2.personas.flatMap((p) => p.chapters.flatMap((c) => [...c.akps.flatMap((a) => (a.id ? [a.id] : [])), ...c.log.flatMap((e) => e.akps)])))
    // J423: 52 → 53 (one more chapter played brings one more AKP into a build).
    expect(akpIds.size).toBe(53)
    // U311: Iteration 3rd has since run (the product owner's plan, not Stage C).
    expect(n.ran).toMatch(/Iteration 3rd/)
    expect(nextFor('series-b-iteration-1').ran).toMatch(/Iteration 2nd/)
    // The AI's own ideas: "insights never reach the person" closes; the rest stay.
    const rules = (d: SimData) => overallIdeas(d, runLoop(d)).map((x) => x.rule)
    expect(rules(d1)).toContain('insights-unseen')
    expect(rules(d2)).not.toContain('insights-unseen')
  })

  it('reruns to byte-identical output, and keeps Iteration 1st byte-identical through the shared engine', () => {
    const root = resolve(__dirname, '../../../..')
    const out = execFileSync('node', ['docs/simulation/board/series-b/iteration2/simulate.mjs', '--check'], { cwd: root, encoding: 'utf8', timeout: 180_000 })
    expect(out).toContain('engine: Iteration 1st (sim + variant) still byte-identical')
    expect(out).toContain('as-is: Iteration 2nd ends exactly like Iteration 1st for all 10 people')
    expect(out).toContain('check: identical to seriesB-iteration2.json')
  }, 200_000)
})
