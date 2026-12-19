import { normalFrom } from '../../../brain/akpWeights'
import { MOOD_PRIOR } from '../../../brain/analysis'
import type { Chapter } from './simulation'

/**
 * Simulation Board (J430): learner L-v2, the lead-practice learner of Iteration 4th's re-run and of the extended power
 * check, specified in docs/simulation/board/series-b/prereg/J430.json before any run. It replaces L-v1 (akpWeights.ts +
 * learningLoop.ts `Learner`) only in new runs; every file that already used L-v1 keeps it byte for byte.
 *
 * Why (the adversarial review of Iteration 4th): L-v1 credits the lead with the mood change against the brain's own
 * adaptive forecast (about zero on average) and counts a minus twice in the evidence, so a tried AKP drifts below the
 * 0.5 prior (74–82% of learnt weights) and Thompson sampling keeps preferring AKPs it has never tried. It is also one
 * table shared by 10 people while half of A-resp is personal, and it switches the lead in most chapters.
 *
 *   reward    brain-visible only: the recorded change (after − before; a face or a word as its band's reading) of a
 *             played chapter's counted check-in, minus the person's own mean of earlier recorded changes (every
 *             practice), or minus MOOD_PRIOR before the first. No next-play credit.
 *   model     residual = shared AKP effect + the person's own effect + noise, normal priors (SIGMA, TAU_SHARED,
 *             TAU_PERSON). The shared part comes from the other people only; plus and minus count the same.
 *   choice    Thompson sampling: posterior mean + sd × z, z from the caller's two uniform numbers per candidate.
 *   stay      the lead of the person's previous played chapter of the same stage is kept until it has led MIN_RUN such
 *             chapters in a row, unless its last residual was a clear drop (≤ DROP): the business owner's
 *             "minus heavy", moved from the estimate to the decision.
 *
 * Pure apart from its own tables; no clock, no randomness (the caller passes the uniforms). Tested in personLearner.test.ts.
 */

export const SIGMA = 1
export const TAU_SHARED = 0.5
export const TAU_PERSON = 0.5
export const MIN_RUN = 2
export const DROP = -2

const r4 = (x: number) => Math.round(x * 10000) / 10000

interface Cell { n: number; s: number }
export interface Estimate { id: string; mean: number; sd: number; n: number; nShared: number }
export interface Candidate { id: string; name: string }
export interface LeadPick { pick: string; draws: { id: string; mean: number; sd: number; draw: number }[]; stayed: boolean; rule: string }

/** The counted check-in of a chapter as the brain recorded it (null when unplayed, unrated or merged). */
export function recordedChange(c: Pick<Chapter, 'play' | 'log'>): number | null {
  if (!c.play.ok) return null
  const e = c.log.find((x) => x.ui === 'rating' && x.checkin && !x.reply?.rule?.startsWith('merged'))
  return e?.checkin ? e.checkin.after - e.checkin.before : null
}
export const leadOf = (c: Pick<Chapter, 'akps'>) => c.akps.find((k) => k.src === 'lead' && k.id)?.id ?? null
const layerOf = (c: Chapter) => (c as Chapter & { brain?: { layer?: string } }).brain?.layer ?? null

export class PersonLearner {
  /** shared[akp] = totals over every person; own[person][akp] = that person's. */
  private shared = new Map<string, Cell>()
  private own = new Map<string, Map<string, Cell>>()
  /** The person's recorded changes so far (the baseline) and the last residual per AKP. */
  private seen = new Map<string, { n: number; s: number }>()
  private last = new Map<string, Map<string, number>>()
  /** Every update, for the diagnosis. */
  readonly trace: { person: string; ch: number; id: string; y: number; residual: number }[] = []

  private cell(m: Map<string, Cell>, id: string): Cell { let c = m.get(id); if (!c) { c = { n: 0, s: 0 }; m.set(id, c) } return c }
  private ownOf(p: string) { let m = this.own.get(p); if (!m) { m = new Map(); this.own.set(p, m) } return m }

  /** The person's baseline before their next check-in. */
  baseline(person: string): number { const b = this.seen.get(person); return b && b.n ? b.s / b.n : MOOD_PRIOR }

  /** Learn from the person's newest chapter (called after every chapter; does nothing unless it was played and rated). */
  learn(person: string, chapters: Chapter[]): void {
    const c = chapters.at(-1)
    if (!c) return
    const y = recordedChange(c), id = leadOf(c)
    if (y === null || !id) return
    const residual = r4(y - this.baseline(person))
    const sh = this.cell(this.shared, id), ow = this.cell(this.ownOf(person), id)
    sh.n++; sh.s = r4(sh.s + residual); ow.n++; ow.s = r4(ow.s + residual)
    const b = this.seen.get(person) ?? { n: 0, s: 0 }
    this.seen.set(person, { n: b.n + 1, s: b.s + y })
    let l = this.last.get(person); if (!l) { l = new Map(); this.last.set(person, l) } l.set(id, residual)
    this.trace.push({ person, ch: c.n, id, y, residual })
  }

  /** The posterior of the person's effect for one AKP (shared part from the other people, then their own). */
  estimate(person: string, id: string): Estimate {
    const all = this.shared.get(id) ?? { n: 0, s: 0 }
    const mine = this.own.get(person)?.get(id) ?? { n: 0, s: 0 }
    const nO = all.n - mine.n, sO = all.s - mine.s
    const k = (SIGMA ** 2 + TAU_PERSON ** 2) / TAU_SHARED ** 2
    const m = sO / (nO + k)
    const v = (SIGMA ** 2 + TAU_PERSON ** 2) / (nO + k)
    const prior = v + TAU_PERSON ** 2
    const prec = 1 / prior + mine.n / SIGMA ** 2
    return { id, mean: r4((m / prior + mine.s / SIGMA ** 2) / prec), sd: r4(Math.sqrt(1 / prec)), n: mine.n, nShared: all.n }
  }

  /** The shared estimate of an AKP over every person (for the diagnosis: is a tried AKP below the prior?). */
  sharedMean(id: string): number | null {
    const all = this.shared.get(id)
    if (!all || !all.n) return null
    const k = (SIGMA ** 2 + TAU_PERSON ** 2) / TAU_SHARED ** 2
    return r4(all.s / (all.n + k))
  }
  tried(): string[] { return [...this.shared].filter(([, c]) => c.n > 0).map(([id]) => id).sort() }

  /**
   * Choose the lead among `cands` for the person's chapter `ch` of stage `layer`, given their chapters so far.
   * `uniforms(id)` gives the two uniform numbers for that candidate (seeded by the caller).
   */
  choose(person: string, layer: string | null, history: Chapter[], cands: Candidate[], uniforms: (id: string) => [number, number]): LeadPick {
    if (!cands.length) throw new Error('PersonLearner.choose: no candidates')
    const ids = new Set(cands.map((c) => c.id))
    // The stay rule: the run of the same lead over the person's latest played chapters of this stage.
    const same = history.filter((c) => c.play.ok && layerOf(c) === layer && leadOf(c))
    const prev = same.at(-1)
    if (prev) {
      const id = leadOf(prev)!
      let run = 0
      for (let i = same.length - 1; i >= 0 && leadOf(same[i]) === id; i--) run++
      const lastR = this.last.get(person)?.get(id)
      if (ids.has(id) && run < MIN_RUN && !(lastR !== undefined && lastR <= DROP)) {
        return { pick: id, draws: [], stayed: true, rule: `kept: led ${run} of ${MIN_RUN} chapters of this stage in a row, no clear drop` }
      }
    }
    const draws = cands.map((c) => {
      const e = this.estimate(person, c.id)
      const [u1, u2] = uniforms(c.id)
      return { id: c.id, mean: e.mean, sd: e.sd, draw: r4(e.mean + e.sd * normalFrom(u1, u2)) }
    })
    let best = 0
    for (let i = 1; i < draws.length; i++) if (draws[i].draw > draws[best].draw) best = i
    return { pick: draws[best].id, draws, stayed: false, rule: `Thompson sampling over ${cands.length} (L-v2: shared + own effect, symmetric)` }
  }
}
