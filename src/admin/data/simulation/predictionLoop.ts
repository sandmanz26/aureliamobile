import {
  calibration,
  overChapters,
  predictSequence,
  score,
  scoreBy,
  type EngagementKind,
  type Observed,
  type Prediction,
  type Score,
} from '../../../brain/analysis'
import { GOALS, type MetricId } from '../productGoals'
import type { Chapter, LogEntry, Persona, SimData } from './simulation'

/**
 * Simulation Board (U306, J412): the brain's prediction-vs-actual loop run over an iteration.
 *
 * Reality is the committed iteration JSON: each reply, play and check-in there was decided by the persona's own
 * traits and seeded rolls when the generator ran, before this file existed. This adapter reads only what the brain
 * could observe (who spoke, what kind of question, whether the person answered, the check-in numbers) and never a
 * roll, threshold or trait (tested in predictionLoop.test.ts by changing the traits and rolls). The loop measures;
 * it does not feed any decision, so every outcome on the board is unchanged.
 */

const isMerged = (e: LogEntry) => !!e.reply?.rule.startsWith('merged chapter')

function kindOf(e: LogEntry): EngagementKind | null {
  if (!e.reply || e.reply.kind === 'n/a' || isMerged(e)) return null
  if (e.ui === 'confirm') return 'play'
  if (e.ui === 'typed') return 'reply-typed'
  if (e.ui === 'chips') return 'reply-chips'
  if (e.ui === 'rating') return 'checkin'
  if (e.ui === 'change') return 'suggestion'
  return null
}

/** One line on why the engagement is built this way (the long reason, the playbook's own, sits behind the ⓘ). */
export const WHY_SHORT: Record<EngagementKind, string> = {
  play: 'One tap to start, so the chapter is easy to begin.',
  'reply-typed': 'Open question, so they can say it in their own words.',
  'reply-chips': 'Ready answers, so replying takes one tap.',
  checkin: 'Before and after, so the brain sees if it helped.',
  suggestion: 'They choose the change, so the next chapter fits them.',
}

/** The brain-observable engagements of one persona, in time order. */
export function engagementsOf(p: Persona): Observed[] {
  const out: Observed[] = []
  for (const c of p.chapters) {
    const day = c.play.attempts[0]?.day ?? c.brain.day
    for (const e of c.log) {
      const kind = kindOf(e)
      if (!kind) continue
      const actual = kind === 'suggestion' ? !!e.swap : e.reply!.kind !== 'none'
      const moodDelta = kind === 'checkin' && actual && e.checkin ? e.checkin.after - e.checkin.before : null
      out.push({ person: p.id, chapter: c.n, day, agent: e.agent, kind, actual, moodDelta, ref: { action: e.id, slot: e.slot } })
    }
  }
  return out
}

export interface LoopResult {
  /** With the loop: each prediction starts from this person's past outcomes. */
  loop: Prediction[]
  /** Without it: the population prior every time (the honest baseline the loop has to beat). */
  baseline: Prediction[]
  overall: { loop: Score; baseline: Score }
  byKind: { key: string; loop: Score; baseline: Score }[]
  byAgent: { key: string; s: Score }[]
  byPerson: { key: string; s: Score }[]
  calibration: ReturnType<typeof calibration>
  chapters: { from: number; to: number; loop: Score; baseline: Score }[]
}

export function runLoop(d: SimData): LoopResult {
  const loop: Prediction[] = []
  const baseline: Prediction[] = []
  for (const p of d.personas) {
    const ev = engagementsOf(p)
    loop.push(...predictSequence(ev, true))
    baseline.push(...predictSequence(ev, false))
  }
  const bk = scoreBy(baseline, (x) => x.kind)
  const ch = overChapters(baseline)
  return {
    loop,
    baseline,
    overall: { loop: score(loop), baseline: score(baseline) },
    byKind: scoreBy(loop, (x) => x.kind).map((x) => ({ key: x.key, loop: x.s, baseline: bk.find((y) => y.key === x.key)!.s })),
    byAgent: scoreBy(loop, (x) => x.agent),
    byPerson: scoreBy(loop, (x) => x.person),
    calibration: calibration(loop),
    chapters: overChapters(loop).map((x) => ({ from: x.from, to: x.to, loop: x.s, baseline: ch.find((y) => y.from === x.from)!.s })),
  }
}

/* --------------------------------------------- the agent graph of a chapter */

/** Who speaks in a chapter, in order, with consecutive repeats folded; builds and reminders included. */
export function agentFlow(c: Chapter): { agents: string[]; handoffs: number } {
  const seq: string[] = []
  const push = (a: string) => { if (seq.at(-1) !== a) seq.push(a) }
  const before = c.log.filter((e) => e.window === 'Before')
  const after = c.log.filter((e) => e.window !== 'Before')
  for (const e of before) push(e.agent)
  if (c.play.ok) { push('AKP & Lego'); push('Audio & Cache') }
  for (const r of c.reminders) push(r.agent)
  for (const e of after) push(e.agent)
  return { agents: seq, handoffs: Math.max(0, seq.length - 1) }
}

/** The roster: the coach and the agents behind it. Safety & Scope only speaks when a safety rule fires. */
export const ROSTER = ['Front coach', 'State & Context', 'Arc & Pacing', 'AKP & Lego', 'Audio & Cache', 'Flip Evaluator', 'Reminder', 'Safety & Scope'] as const

/* --------------------------------------------- the product metrics, simulated */

export interface MetricRow { id: MetricId; label: string; target: number; value: number; unit: 'share' | 'count'; how: string; n: string }

const playedDays = (p: Persona) => p.chapters.filter((c) => c.play.ok).map((c) => c.play.attempts.at(-1)!.day)

/**
 * The product goals (Admin → Product goals, productGoals.ts) the simulation can stand in for, computed from the run.
 * Each mapping is ours and stated in `how`; the targets are the product goals' own numbers, never re-set here.
 */
export function metricsVsTargets(d: SimData): MetricRow[] {
  const ps = d.personas
  const goal = (id: MetricId) => GOALS.find((g) => g.id === id)!
  const share = (k: number, n: number) => (n ? Math.round((k / n) * 1000) / 1000 : 0)
  const act = ps.filter((p) => p.chapters[0]?.play.attempts[0]?.ok).length
  const checks = ps.flatMap((p) => p.chapters.flatMap((c) => c.log.filter((e) => e.ui === 'rating' && e.checkin && !isMerged(e)).map((e) => e.checkin!)))
  const better = checks.filter((x) => x.after > x.before).length
  const flips = ps.filter((p) => p.end.outcome === 'flip').length
  const d7 = ps.filter((p) => playedDays(p).some((x) => x >= 8)).length
  const d30 = ps.filter((p) => playedDays(p).some((x) => x >= 31)).length
  const perWeek = ps.map((p) => { const ds = playedDays(p); return ds.length ? ds.length / Math.max(1, Math.ceil(Math.max(...ds) / 7)) : 0 }).sort((a, b) => a - b)
  const median = perWeek.length ? (perWeek[(perWeek.length - 1) >> 1] + perWeek[perWeek.length >> 1]) / 2 : 0
  const row = (id: MetricId, value: number, unit: 'share' | 'count', how: string, n: string): MetricRow => ({ id, label: goal(id).label, target: goal(id).target, value, unit, how, n })
  return [
    row('activation', share(act, ps.length), 'share', 'Played chapter 1 on the first day it was offered.', `${act}/${ps.length} people`),
    row('felt', share(better, checks.length), 'share', 'Check-ins where after is higher than before.', `${better}/${checks.length} check-ins`),
    row('stateflip', share(flips, ps.length), 'share', 'Reached the StateFlip chapter of their plan.', `${flips}/${ps.length} people`),
    row('d7', share(d7, ps.length), 'share', 'Played a chapter on day 8 or later.', `${d7}/${ps.length} people`),
    row('d30', share(d30, ps.length), 'share', 'Played a chapter on day 31 or later.', `${d30}/${ps.length} people`),
    row('chapters-week', Math.round(median * 10) / 10, 'count', 'Median chapters played per active week.', `${ps.length} people`),
  ]
}
