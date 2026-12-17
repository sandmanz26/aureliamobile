/**
 * Admin → Simulation Board, iteration 2 on (J403): comparison with the previous iteration and the
 * split of the deltas. Iteration 2 changed two things at once (the brain plan per bad state, and the
 * chips playbook), so its data carries a control run (`d.control`: the new plans with iteration 1's
 * playbook). Previous → control is the brain-model effect; control → this iteration is the playbook
 * effect. Every number here is computed from the two files; nothing is typed in.
 */
import { OUTCOME_ORDER, isAsk, planLength, type Finding, type Outcome, type Persona, type SimData } from './simulation'

type End = { outcome: Outcome; ch: number }
export interface CompareRow { id: string; name: string; before: End & { len: number }; control: End; after: End & { len: number } }

/** One row per persona: the previous iteration, the control and this iteration. */
export function compareRows(base: SimData, d: SimData): CompareRow[] {
  return d.personas.map((p) => {
    const b = base.personas.find((x) => x.id === p.id)!
    const c = d.control?.personas.find((x) => x.id === p.id)?.end ?? p.end
    return { id: p.id, name: p.name, before: { outcome: b.end.outcome, ch: b.end.ch, len: planLength(b) }, control: { outcome: c.outcome, ch: c.ch }, after: { outcome: p.end.outcome, ch: p.end.ch, len: planLength(p) } }
  })
}

const countOf = (ends: End[]): Record<Outcome, number> => {
  const t: Record<Outcome, number> = { flip: 0, care: 0, drop: 0 }
  for (const e of ends) t[e.outcome]++
  return t
}

export interface Effect { from: Record<Outcome, number>; to: Record<Outcome, number>; changed: { id: string; name: string; from: End; to: End }[] }
export interface Attribution { brain: Effect; playbook: Effect; total: Effect }

/** Brain-model effect (previous → control) and playbook effect (control → this run), outcome by outcome. */
export function attribution(base: SimData, d: SimData): Attribution {
  const rows = compareRows(base, d)
  const effect = (f: (r: CompareRow) => End, t: (r: CompareRow) => End): Effect => ({
    from: countOf(rows.map(f)),
    to: countOf(rows.map(t)),
    changed: rows.filter((r) => f(r).outcome !== t(r).outcome).map((r) => ({ id: r.id, name: r.name, from: f(r), to: t(r) })),
  })
  return { brain: effect((r) => r.before, (r) => r.control), playbook: effect((r) => r.control, (r) => r.after), total: effect((r) => r.before, (r) => r.after) }
}

export const fmtCounts = (c: Record<Outcome, number>) => OUTCOME_ORDER.map((o) => c[o]).join('/')

export interface SlotOneRates { typed: [number, number]; chips: [number, number]; saidMore: number }

/** Slot 1 answer rates: typed in the control run (same plans, old playbook) vs chips in this run, and how many also said more. */
export function slotOneRates(d: SimData): SlotOneRates {
  const typed = d.control?.byUi.typed ?? [0, 0]
  let ok = 0
  let all = 0
  let saidMore = 0
  for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) if (e.sayMore && isAsk(e)) { all++; if (e.reply!.kind !== 'none') ok++; if (e.more?.typed) saidMore++ }
  return { typed, chips: [ok, all], saidMore }
}

const pct = ([a, b]: [number, number]) => (b ? Math.round((100 * a) / b) : 0)
const firstOver = (p: Persona) => p.chapters.filter((c) => !c.play.attempts[0]?.ok)

/** Iteration 2's three findings and the one change proposed for iteration 3, each computed from the data. */
export function findingsVs(base: SimData, d: SimData): { findings: Finding[]; next: string } {
  const a = attribution(base, d)
  const r = slotOneRates(d)
  const pb = a.playbook.changed
  const lens = d.personas.map(planLength)
  const misses = d.personas.flatMap((p) => firstOver(p).map((c) => ({ p, c })))
  const long = misses.filter(({ p, c }) => p.maxMin !== undefined && c.play.minutes > p.maxMin)
  const longEnded = long.filter(({ p, c }) => p.end.outcome === 'drop' && p.end.ch === c.n)
  return {
    findings: [
      {
        value: `${pct(r.chips)}%`,
        line: `of slot-1 questions answered as chips (${r.chips[0]}/${r.chips[1]}), against ${pct(r.typed)}% typed on the same plans (${r.typed[0]}/${r.typed[1]}); ${r.saidMore} also said more. It changed ${pb.length} outcome${pb.length === 1 ? '' : 's'}`,
        cites: pb.map((x) => ({ persona: x.id, name: x.name, ch: 1 })),
      },
      {
        value: `${a.brain.changed.length} of ${d.personas.length}`,
        line: `outcomes changed by the bad-state plans alone (${Math.min(...lens)}–${Math.max(...lens)} chapters instead of 40): goal/safety/stopped ${fmtCounts(a.brain.from)} → ${fmtCounts(a.brain.to)}`,
        cites: a.brain.changed.map((x) => ({ persona: x.id, name: x.name, ch: x.to.ch })),
      },
      {
        value: `${long.length} of ${misses.length}`,
        line: `first offers missed were longer than the person’s own limit (−0.12); ${longEnded.length ? `${longEnded.map((x) => x.p.name).join(', ')} stopped on one` : 'none ended a journey'}`,
        cites: [...longEnded, ...long.filter((x) => !longEnded.includes(x))].slice(0, 3).map(({ p, c }) => ({ persona: p.id, name: p.name, ch: c.n })),
      },
    ],
    next: 'Next: iteration 3 changes one thing: when a chapter runs longer than the person’s own limit, Arc & Pacing offers it at that length (the brain’s dose-down) instead of the full chapter. The safety-rule referrals go to the clinical lead, not the playbook.',
  }
}
