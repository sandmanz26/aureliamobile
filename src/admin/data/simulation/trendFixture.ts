import type { Mark, Verdict } from './verdict'
import { TREND_METRICS, type TrendFile, type TrendMetricId, type TrendPoint, type TrendStep } from './trend'
import type { OwnerBlock } from './ownerMetrics'

/**
 * A synthetic trend of N steps (J447), to check the header trend stays readable at 20 to 50 iterations: deterministic
 * (a fixed LCG), 1 to 3 attempts an iteration, the last attempt that is Better kept and the next iteration built on it.
 * Review only: the board shows it with `?trend=fixture30` on staging and local, never on production. Not data.
 */
export function trendFixture(n = 30): TrendFile {
  let x = 447
  const rnd = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648)
  const steps: TrendStep[] = []
  let base = 'series-b-iteration-1'
  let it = 2
  while (steps.length < n) {
    const attempts = 1 + Math.floor(rnd() * 3)
    let kept: string | null = null
    for (let a = 1; a <= attempts && steps.length < n; a++) {
      const id = `series-b-iteration-${it}a${a}`
      const good = a === attempts && rnd() < 0.7
      const verdict: Verdict = good ? 'better' : (['not-better', 'not-better', 'mixed', 'worse', 'same'] as Verdict[])[Math.floor(rnd() * 5)]
      const points = {} as Record<TrendMetricId, TrendPoint>
      for (const m of TREND_METRICS) {
        const lean = good && (m.id === 'mood' || m.id === 'played') ? 0.6 : verdict === 'worse' ? -0.5 : 0
        const z = verdict === 'same' ? 0 : lean + (rnd() - 0.5) * 1.6
        const mark: Mark = verdict === 'same' ? 'same' : z > 0.45 ? 'up' : z < -0.45 ? 'down' : 'flat'
        const scale = m.id === 'mood' ? 0.1 : m.id === 'perChapter' ? 0.01 : m.id === 'played' ? 6 : 0.5
        const delta = Math.round((m.up ? z : -z) * scale * 10000) / 10000
        const prev = m.id === 'mood' ? 0.7 : m.id === 'perChapter' ? 0.37 : m.id === 'played' ? 120 : 4
        points[m.id] = { prev, now: Math.round((prev + delta) * 10000) / 10000, delta, better: 12, worse: 8, same: 0, n: 20, p: 0.5, mark }
      }
      steps.push({ id, n: it, baseline: base, reality: 'assumed', seeds: 30, verdict, points, rule: 'v3.1', attempt: a, owner: {} as OwnerBlock })
      if (good) kept = id
    }
    if (kept) base = kept
    it++
  }
  return { baseline: 'series-b-iteration-1', steps }
}
