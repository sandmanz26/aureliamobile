import { normalFrom } from '../../../brain/akpWeights'
import { PersonLearner, type Candidate, type LeadPick } from './personLearner'
import type { Chapter } from './simulation'

/**
 * Simulation Board (J439): learner L-v3, Iteration 7th, attempt 1's change, pre-registered in
 * docs/simulation/board/series-b/prereg/J439-iteration7-attempt1.{md,json} before any run.
 *
 * What it keeps from L-v2 (personLearner.ts): the same reward (a played chapter's recorded check-in change, minus the
 * person's own mean of earlier ones), the same model (shared AKP effect from the other people plus the person's own
 * effect, the same priors) and the same uniforms per candidate (the caller's Thompson keys, so no new roll).
 *
 * What it changes, the choice only: L-v2 draws a Thompson sample (mean + sd × z) and keeps the previous lead for two
 * chapters of a stage whatever it showed; on the board's runs that picks close to chance (the lead's hidden response
 * 0.06–0.08 on average against 0.37 for the best of the plan's own leads). L-v3 picks the highest posterior mean plus a
 * small optimism bonus (OPTIMISM × sd), so a practice nobody has tried is tried once its prior is the best guess and a
 * practice that did well is kept, with no stay rule. Ties (the same mean and sd, e.g. nothing tried yet) are broken by
 * the caller's uniforms, as before.
 *
 * Pure apart from L-v2's own tables; no clock, no randomness. Tested in personLearner3.test.ts.
 */
export const OPTIMISM = 0.25
/** The tie-break weight of the caller's normal draw: far below any difference the posterior can show (r4 rounding). */
const TIE = 1e-6

export class PersonLearnerV3 extends PersonLearner {
  override choose(person: string, _layer: string | null, _history: Chapter[], cands: Candidate[], uniforms: (id: string) => [number, number]): LeadPick {
    if (!cands.length) throw new Error('PersonLearnerV3.choose: no candidates')
    const draws = cands.map((c) => {
      const e = this.estimate(person, c.id)
      const [u1, u2] = uniforms(c.id)
      const score = e.mean + OPTIMISM * e.sd
      return { id: c.id, mean: e.mean, sd: e.sd, draw: Math.round((score + TIE * normalFrom(u1, u2)) * 1e7) / 1e7 }
    })
    let best = 0
    for (let i = 1; i < draws.length; i++) if (draws[i].draw > draws[best].draw) best = i
    return { pick: draws[best].id, draws, stayed: false, rule: `best posterior mean + ${OPTIMISM} × sd over ${cands.length} (L-v3: L-v2's estimate, no stay rule)` }
  }
}
