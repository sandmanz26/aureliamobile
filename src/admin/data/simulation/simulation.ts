/**
 * Admin → Simulation Board (U292, J398): the typed shape of a simulation iteration's output and
 * the small selectors the page reads. The data is the real run in docs/simulation/board/v4/sim.json,
 * copied unchanged except for each chapter's `play.akps` (a duplicate of `chapter.akps`, dropped to
 * keep the chunk smaller). Nothing here re-runs or alters the simulation; every number on the page is
 * computed from the file.
 *
 * Iterations are a registry: iteration 2 is one more entry with its own JSON.
 */

export type Dim = 'Script' | 'Voice' | 'Music' | 'Image'
export type Outcome = 'flip' | 'care' | 'drop'
export type Goal = 'sleep' | 'stress' | 'anxiety' | 'low-mood'

export interface Akp { dim: Dim; id: string; name: string; src?: string }
export interface Reply { t: string | null; kind: 'none' | 'n/a' | 'tap' | 'typed'; rule: string; roll?: number; thr?: number }
export interface Card { kind: 'data' | 'insight'; lines: string[]; series?: number[][]; rows?: { id: string; name: string; avg: number; n: number }[] }
export interface LogEntry {
  id: string
  slot: number
  window: 'Before' | 'After'
  agent: string
  ui: string
  text: string
  akps: string[]
  reply?: Reply
  sys: string
  opts?: string[]
  offer?: { label: string; id: string; name: string; dim: Dim }[]
  swap?: { id: string; name: string; dim: Dim }
  checkin?: { before: number; after: number }
  card?: Card
}
export interface Chapter {
  n: number
  brain: { lead: string; minutes: number; kind: string; day: number; layer: string; revisits: number }
  steered: { lead: string | null; minutes: number | null }
  bo: { bo: number; repeat: boolean; why: string }
  boTitle: string
  akps: Akp[]
  log: LogEntry[]
  reminders: { agent: string; text: string; day: number; n: number }[]
  play: { attempts: { day: number; p: number; roll: number; ok: boolean }[]; ok: boolean; rule: string; p: number; minutes: number }
  steer: { change: string; sentence: string; rule: string; why?: string } | null
  asked: number
  answered: number
  cont: boolean
}
export interface Persona {
  id: string
  name: string
  age: number
  job: string
  flip: Goal
  start: string
  traits: string[]
  clash?: boolean
  plan: { key: string; flip: string; title: string; flipChapter: number; planChapters: number; days: number }
  chapters: Chapter[]
  end: { outcome: Outcome; ch: number; rule: string }
  tweaks: { label: string; id: string; name: string; dim: Dim; ch: number }[]
  /**
   * The bad state this person is paired with (option B, U296): StateFlip,
   * severity band and trigger, for iteration 2 on. Iteration 1 has none: it
   * was made with the previous brain model, where every plan was sleep's.
   */
  badState?: PersonaBadState
}

/** A persona's bad state for planForBadState (src/admin/data/badStatePlan.ts). */
export interface PersonaBadState { flipId: string; severity: 'mild' | 'moderate' | 'severe'; trigger?: string }
export interface CoverageRow {
  id: string
  chapter: number
  stage: string
  window: string
  action: string
  rationale: string
  uiux: string
  agent: string
  ui: string
  planned: Record<Goal, number[]>
  reached: string[]
}
export interface SimData {
  generated: string
  brainSources: Record<string, string>
  plans: Record<Goal, { key: string; flip: string; title: string; flipChapter: number; map: Record<string, { bo: number; repeat: boolean; why: string }>; kit: Akp[] }>
  coverage: CoverageRow[]
  personas: Persona[]
}

export interface IterationEntry { id: string; label: string; ran: string; /** One line on the brain model it was made with. */ model?: string; load: () => Promise<SimData> }

export const ITERATIONS: IterationEntry[] = [
  {
    id: 'iteration-1',
    label: 'Iteration 1',
    ran: '17 Dec 2026 · seed “iter1”',
    model: 'Made with the previous brain model (all flips 40 chapters). Since U296 each StateFlip has its own length; iteration 2 will pair a bad state with each persona.',
    load: () => import('./iteration1.json?raw').then((m) => JSON.parse(m.default) as SimData),
  },
]

/** Iteration 1's flip chapter: the previous brain model gave every StateFlip 40 (U296 changed that for later iterations). */
export const FLIP_CHAPTER = 40
export const STAGES = [
  { id: 'mood', label: 'Mood', from: 1, to: 9 },
  { id: 'habit', label: 'Habit', from: 10, to: 22 },
  { id: 'skill', label: 'Skill', from: 23, to: 40 },
] as const
export const stageOf = (n: number) => STAGES.find((s) => n >= s.from && n <= s.to) ?? STAGES[2]

export const OUTCOMES: Record<Outcome, { label: string; def: string }> = {
  flip: { label: 'Reached the goal', def: 'Played all 40 chapters and the StateFlip happened.' },
  care: { label: 'Paused for safety', def: 'Mood kept falling, so the safety rule stopped the plan and pointed to a professional.' },
  drop: { label: 'Stopped using the app', def: 'No chapter for 3 days in a row.' },
}
export const OUTCOME_ORDER: Outcome[] = ['flip', 'care', 'drop']

export const GOALS: Record<Goal, string> = { sleep: 'Sleep', stress: 'Stress', anxiety: 'Anxiety', 'low-mood': 'Low mood' }

export function outcomeCounts(d: SimData): Record<Outcome, number> {
  const t: Record<Outcome, number> = { flip: 0, care: 0, drop: 0 }
  for (const p of d.personas) t[p.end.outcome]++
  return t
}

const answeredOk = (r?: Reply) => !!r && r.kind !== 'none' && r.kind !== 'n/a'

/** The 1–3 word reason for a persona's outcome, read from the end rule and the persona's traits. */
export function reasonFor(p: Persona): string {
  if (p.end.outcome === 'flip') return 'Felt better'
  if (p.end.outcome === 'care') return /falling/.test(p.end.rule) ? 'Mood kept falling' : 'Mood stayed low'
  if (p.clash) return 'Reminder clash'
  const first = p.chapters[0]?.log.find((e) => e.ui === 'typed')
  if (p.end.ch === 1 && first && !answeredOk(first.reply)) return 'No reply to Q1'
  return 'Missed 3 days'
}

export type StepState = 'played' | 'low' | 'missed' | 'flip' | 'future'
export const STEP_LABEL: Record<StepState, string> = {
  played: 'Played',
  low: 'Played, few replies',
  missed: 'Not played · journey ended',
  flip: 'StateFlip',
  future: 'Not reached',
}

/** One state per brain chapter 1–40. "Few replies" = under half of the chapter's questions answered. */
export function timeline(p: Persona): StepState[] {
  return Array.from({ length: FLIP_CHAPTER }, (_, i) => {
    const c = p.chapters.find((x) => x.n === i + 1)
    if (!c) return 'future'
    if (!c.play.ok) return 'missed'
    if (c.n === FLIP_CHAPTER && p.end.outcome === 'flip') return 'flip'
    return c.asked > 0 && c.answered / c.asked < 0.5 ? 'low' : 'played'
  })
}

export const isAsk = (e: LogEntry) => !!e.reply && e.reply.kind !== 'n/a'
export const rescued = (c: Chapter) => c.play.ok && c.play.attempts.length > 1

export interface Finding { value: string; line: string; cites: { persona: string; name: string; ch: number }[] }

/** The three findings of the run, each computed from the data (same formulas as build-page.mjs). */
export function findings(d: SimData): Finding[] {
  let typedOk = 0
  let typedAll = 0
  for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) if (e.ui === 'typed' && isAsk(e)) { typedAll++; if (answeredOk(e.reply)) typedOk++ }
  const noQ1 = d.personas.filter((p) => reasonFor(p) === 'No reply to Q1')
  const care = d.personas.filter((p) => p.end.outcome === 'care')
  const res = d.personas.map((p) => ({ p, chs: p.chapters.filter(rescued).map((c) => c.n) })).filter((x) => x.chs.length)
  const resN = res.reduce((s, x) => s + x.chs.length, 0)
  const top = [...res].sort((a, b) => b.chs.length - a.chs.length).slice(0, 3)
  return [
    {
      value: `${Math.round((100 * typedOk) / typedAll)}%`,
      line: `of typed questions answered (${typedOk}/${typedAll}); ${noQ1.length} people stopped after leaving the first one blank`,
      cites: noQ1.map((p) => ({ persona: p.id, name: p.name, ch: 1 })),
    },
    {
      value: `${care.length} of ${d.personas.length}`,
      line: 'paused by the safety rule, mostly on falling after-chapter mood',
      cites: care.map((p) => ({ persona: p.id, name: p.name, ch: p.end.ch })),
    },
    {
      value: String(resN),
      line: 'chapters played only after a reminder; a fixed 21:00 reminder ended one journey',
      cites: top.map((x) => ({ persona: x.p.id, name: x.p.name, ch: x.chs[0] })),
    },
  ]
}

export const NEXT_ITERATION =
  'Next: iteration 2 changes one thing: the four typed questions (001, 011, 072, 082) become chips with an optional “say more” field.'

export function akpCounts(akps: Akp[]): Record<Dim, number> {
  const t: Record<Dim, number> = { Script: 0, Voice: 0, Music: 0, Image: 0 }
  for (const a of akps) t[a.dim]++
  return t
}

/** Distinct AKPs a persona received over the chapters played. */
export function akpsReceived(p: Persona): number {
  const s = new Set<string>()
  for (const c of p.chapters) if (c.play.ok) for (const a of c.akps) s.add(a.id)
  return s.size
}

/* ------------------------------------------------------------ the thread */

export type Step =
  | { k: 'ai'; n: number; e: LogEntry }
  | { k: 'user'; text: string; kind: 'tap' | 'typed' }
  | { k: 'silent' }
  | { k: 'reminder'; text: string }
  | { k: 'player'; lead: string; minutes: number; ok: boolean; day: number; tries: number }
  | { k: 'steer'; text: string; change: string }
  | { k: 'end'; outcome: Outcome; text: string }

/**
 * One chapter as the chat a person would see, in order: each Aurelia message (numbered, so the
 * Behind-the-scenes list can match it), the reply or its absence, reminders and the player between
 * the Before and After windows, the brain's steer, and the journey's end on its last chapter.
 */
export function thread(p: Persona, c: Chapter): Step[] {
  const out: Step[] = []
  let n = 0
  const pushReply = (e: LogEntry) => {
    if (!isAsk(e)) return
    if (answeredOk(e.reply)) out.push({ k: 'user', text: e.reply!.t ?? '', kind: e.reply!.kind as 'tap' | 'typed' })
    else out.push({ k: 'silent' })
  }
  const before = c.log.filter((e) => e.window === 'Before')
  const after = c.log.filter((e) => e.window === 'After')
  for (const e of before) { out.push({ k: 'ai', n: ++n, e }); pushReply(e) }
  for (const r of c.reminders) out.push({ k: 'reminder', text: r.text })
  const lastTry = c.play.attempts[c.play.attempts.length - 1]
  out.push({ k: 'player', lead: c.steered.lead ?? c.brain.lead, minutes: c.play.minutes, ok: c.play.ok, day: lastTry?.day ?? c.brain.day, tries: c.play.attempts.length })
  if (c.play.ok) for (const e of after) { out.push({ k: 'ai', n: ++n, e }); pushReply(e) }
  if (c.steer && c.steer.change !== 'none' && c.steer.change !== 'keep') out.push({ k: 'steer', text: c.steer.sentence, change: c.steer.change })
  if (c.n === p.end.ch && p.end.outcome !== 'flip') {
    out.push({ k: 'end', outcome: p.end.outcome, text: p.end.outcome === 'care' ? 'Plan paused by the safety rule.' : 'No chapter for 3 days in a row: the journey ends here.' })
  }
  return out
}
