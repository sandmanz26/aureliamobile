// Learning loop, stage 1: practice stats per need family, from real check-ins.
//
// One row per (family, practice): how often it was the chapter's practice, how
// often the after-score beat the before-score, the mean change. A check-in is
// credited to the chapter's own practice only (lead-only credit, as the
// pilot plan's loop). Ties count as neither a success nor a failure; they are
// kept so completion and flat sessions stay visible.
//
// Pure: the same check-ins always give the same stats, in a stable order.

export interface CheckInFact {
  userId: string
  family: string
  practiceId: string
  before: number
  after: number
  /** ISO day, for windows; not used by the maths. */
  day: string
}

export interface PracticeStat {
  family: string
  practiceId: string
  n: number
  successes: number
  failures: number
  ties: number
  meanDelta: number
  /** Distinct people: a practice seen by one person is a direction, not a finding. */
  people: number
}

export function practiceStats(facts: readonly CheckInFact[]): PracticeStat[] {
  const rows = new Map<string, { s: PracticeStat; sum: number; people: Set<string> }>()
  for (const f of facts) {
    if (!Number.isFinite(f.before) || !Number.isFinite(f.after)) continue
    const key = `${f.family}\u0000${f.practiceId}`
    const row = rows.get(key) ?? { s: { family: f.family, practiceId: f.practiceId, n: 0, successes: 0, failures: 0, ties: 0, meanDelta: 0, people: 0 }, sum: 0, people: new Set<string>() }
    const d = f.after - f.before
    row.s.n++
    row.sum += d
    row.people.add(f.userId)
    if (d > 0) row.s.successes++
    else if (d < 0) row.s.failures++
    else row.s.ties++
    rows.set(key, row)
  }
  return [...rows.values()]
    .map(({ s, sum, people }) => ({ ...s, meanDelta: Math.round((sum / s.n) * 1000) / 1000, people: people.size }))
    .sort((a, b) => a.family.localeCompare(b.family) || a.practiceId.localeCompare(b.practiceId))
}
