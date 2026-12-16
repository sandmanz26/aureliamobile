/**
 * The prototype's engine (U290, J386): walks the scenario graph. Pure: every
 * function takes a state and returns a new one with the log lines it wrote.
 * The app (ProtoRunnerV14), the admin's sample traversal and the tests all
 * run this same code; the simulation can port it as is.
 */
import { CHANGE_LABEL, steer, type CheckIn, type SteerChange } from '../../admin/data/checkInSteer'
import { DEFAULT_REP_MINUTES } from '../../admin/data/chapterRepetition'
import { chapterLength, reminderFor } from '../../admin/data/pacing'
import { helpRoute } from '../../admin/data/safetyScreen'
import {
  isRouter,
  nodeById,
  scenarioGraph,
  type Clock,
  type Condition,
  type Effect,
  type Feeling,
  type FlipFacts,
  type FlipKey,
  type MilestoneId,
  type ScenarioGraph,
  type ScenarioNode,
} from './scenarioGraph'

/* ============================================================ State */

export interface ProtoState {
  v: 1
  node: string
  flip: FlipKey | null
  /** Chapters played on this StateFlip. */
  done: number
  /** Journey day, 1 = the first visit. */
  day: number
  clock: Clock
  streak: number
  bestStreak: number
  lastPlayedDay: number | null
  missedInRow: number
  /** 1–5 per check-in (the app's faces), with the day it was given. */
  moods: { day: number; mood: number }[]
  /** The brain's check-ins (0–10 before and after). */
  checkIns: CheckIn[]
  steer: SteerChange | null
  steerLine: string | null
  /** Minutes they said they have. */
  minutes: number
  /** Minutes taken off (short track, dose-down). */
  shorter: number
  altLead: string | null
  prevLead: string | null
  skipRepeat: boolean
  milestones: MilestoneId[]
  recapShown: boolean
  lastStreakCoach: number
  paused: boolean
  maintenance: boolean
  referral: boolean
  rough: boolean
  partial: boolean
  /** How many StateFlips were started (a new brief after a flip). */
  flips: number
}

export interface LogEntry {
  /** Real time it happened (ms). */
  at: number
  /** Simulated time, "D3 21:30". */
  t: string
  who: 'user' | 'app' | 'ai' | 'system'
  kind: 'start' | 'enter' | 'route' | 'choice' | 'effect' | 'skip' | 'jump' | 'scenario' | 'reset'
  node: string
  text: string
  /** Time on the screen before this choice (ms). */
  ms?: number
}

export interface Step { state: ProtoState; log: LogEntry[] }

const CLOCK_TIME: Record<Clock, string> = { morning: '08:10', afternoon: '13:00', evening: '21:30', night: '22:40' }

export function initialState(graph: ScenarioGraph = scenarioGraph()): ProtoState {
  return {
    v: 1, node: graph.start, flip: null, done: 0, day: 1, clock: 'evening', streak: 0, bestStreak: 0, lastPlayedDay: null, missedInRow: 0,
    moods: [], checkIns: [], steer: null, steerLine: null, minutes: 5, shorter: 0, altLead: null, prevLead: null, skipRepeat: false,
    milestones: [], recapShown: false, lastStreakCoach: 0, paused: false, maintenance: false, referral: false, rough: false, partial: false, flips: 0,
  }
}

export const simTime = (s: Pick<ProtoState, 'day' | 'clock'>) => `D${s.day} ${CLOCK_TIME[s.clock]}`

/* ============================================================ Reading the journey */

export const factsOf = (s: ProtoState, graph: ScenarioGraph = scenarioGraph()): FlipFacts => graph.plans[s.flip ?? 'sleep']

/** Tonight's chapter number (never past the plan). */
export const tonightN = (s: ProtoState, graph?: ScenarioGraph) => Math.min(s.done + 1, factsOf(s, graph).chapters.length)

export function tonight(s: ProtoState, graph?: ScenarioGraph) {
  const f = factsOf(s, graph)
  const n = tonightN(s, graph)
  const ch = f.chapters[n - 1]
  // Chapter 1 fits the minutes they said they have; later chapters follow the schedule, minus any shortening.
  const planned = s.done === 0 ? Math.min(ch.minutes, s.minutes) : chapterLength(ch.minutes, 'standard', DEFAULT_REP_MINUTES)
  const minutes = Math.max(3, planned - s.shorter)
  return { n, lead: s.altLead ?? ch.lead, minutes, kind: ch.kind, layer: ch.layer, revisits: ch.revisits, planLead: ch.lead }
}

const FEEL_WORD: Record<Feeling, string> = { calmer: 'calmer', same: 'about the same', worse: 'a harder night', unsafe: 'not safe', partial: 'stopped early' }

/** Due milestones, in the order the router checks them. */
export function milestoneDue(s: ProtoState, id: MilestoneId, graph?: ScenarioGraph): boolean {
  if (s.milestones.includes(id) || !s.flip) return false
  const f = factsOf(s, graph)
  switch (id) {
    case 'first-calm': return (s.moods.at(-1)?.mood ?? 0) >= 4
    case 'three-in-row': return s.streak >= 3
    case 'halfway': return s.done >= f.halfway
    case 'feels-easier': return s.done >= f.easier
    case 'flipped': return s.done >= f.flipChapter
    case 'kept': return false
  }
}

export function holds(s: ProtoState, when: Condition, graph?: ScenarioGraph): boolean {
  switch (when.kind) {
    case 'always': return true
    case 'referral': return s.referral
    case 'milestone-due': return milestoneDue(s, when.milestone, graph)
    case 'chapter-is': return s.done === when.chapter
    case 'steer': return s.steer === when.change
    case 'low-in-row': return s.moods.length >= when.count && s.moods.slice(-when.count).every((m) => m.mood <= 2)
    case 'streak-every': return s.streak > 0 && s.streak % when.days === 0 && s.lastStreakCoach !== s.streak
    case 'recap-due': return s.day >= when.day && !s.recapShown && s.done > 0
    case 'missed-at-least': return s.missedInRow >= when.count
    case 'tonight': {
      const t = tonight(s, graph)
      if (when.chapter === 'deload') return t.kind === 'deload'
      const f = factsOf(s, graph)
      return !s.skipRepeat && s.done > 0 && t.planLead === f.chapters[Math.max(0, t.n - 2)].lead && t.n > 1
    }
  }
}

/** The words a node's {tokens} are filled with. */
export function tokens(s: ProtoState, graph: ScenarioGraph = scenarioGraph()): Record<string, string> {
  const f = factsOf(s, graph)
  const t = tonight(s, graph)
  const last = s.checkIns.at(-1)
  const lastFeel = s.moods.length ? (s.moods.at(-1)!.mood >= 4 ? 'calmer' : s.moods.at(-1)!.mood <= 2 ? 'a harder night' : 'about the same') : 'your first chapter'
  const rem = reminderFor({ mode: 'standard', preferred: '21:30', practiceDay: true, sentToday: false, dismissedInRow: 0, daysSinceDismiss: 99, playedYesterday: s.missedInRow === 0, chapter: { minutes: t.minutes, practice: t.lead } })
  const route = helpRoute()
  return {
    chapter: String(t.n),
    done: String(s.done),
    minutes: String(t.minutes),
    lead: t.lead,
    leadLower: t.lead.toLowerCase(),
    prevLead: s.prevLead ?? t.planLead,
    prevLeadLower: (s.prevLead ?? t.planLead).toLowerCase(),
    altLead: s.altLead ?? t.lead,
    altLeadLower: (s.altLead ?? t.lead).toLowerCase(),
    layer: t.layer,
    revisits: String(t.revisits),
    flipId: f.flip,
    flipTitle: f.title,
    flipLabel: f.label,
    flipChapter: String(f.flipChapter),
    range: `${f.range[0]}–${f.range[1]}`,
    bad: cap(f.bad || 'the bad state'),
    badLower: (f.bad || 'the bad state').toLowerCase(),
    good: (f.good || 'good').toLowerCase(),
    firstReason: f.firstReason,
    day: String(s.day),
    streak: String(s.streak),
    streakBest: String(s.bestStreak),
    missed: String(s.missedInRow),
    tolerance: String(graph.rules.toleranceDays),
    lastFeel,
    steer: s.steer ? `${s.steer} · ${CHANGE_LABEL[s.steer]}` : 'keep',
    reminderAt: rem.at ?? '21:30',
    reminderText: rem.text ?? `Tonight: ${t.minutes} minutes of ${t.lead.toLowerCase()}.`,
    country: route.country,
    progressLine: progressView(s, graph).sentence,
    lastDelta: last ? String(last.after - last.before) : '0',
  }
}

const cap = (x: string) => (x ? x[0].toUpperCase() + x.slice(1) : x)

export const fill = (text: string, tk: Record<string, string>) => text.replace(/\{(\w+)\}/g, (m, k: string) => tk[k] ?? m)

/* ============================================================ Moving */

function log(s: ProtoState, who: LogEntry['who'], kind: LogEntry['kind'], node: string, text: string, at: number, ms?: number): LogEntry {
  return { at, t: simTime(s), who, kind, node, text, ...(ms !== undefined ? { ms } : {}) }
}

const FEEL_SCORE: Record<Feeling, [number, number, number]> = {
  // before, after (0–10, the brain's check-in), mood (1–5, the app's faces)
  calmer: [4, 7, 4],
  same: [5, 5, 3],
  partial: [5, 5, 3],
  worse: [5, 3, 2],
  unsafe: [4, 1, 1],
}

/** Applies an effect; returns the new state and what happened, in system language. */
export function applyEffect(s0: ProtoState, e: Effect, graph: ScenarioGraph = scenarioGraph()): { state: ProtoState; notes: string[] } {
  const s: ProtoState = { ...s0, moods: [...s0.moods], checkIns: [...s0.checkIns], milestones: [...s0.milestones] }
  const notes: string[] = []
  if (e.flip) {
    Object.assign(s, { flip: e.flip, done: 0, streak: 0, moods: [], checkIns: [], milestones: [], altLead: null, prevLead: null, shorter: 0, steer: null, steerLine: null, skipRepeat: false, maintenance: false, rough: false, recapShown: false, flips: s.flips + 1 })
    const f = graph.plans[e.flip]
    notes.push(`MATCH flip=${f.flip} (${f.title}) · plan ${f.planChapters} chapters · flip at ${f.flipChapter} (range ${f.range[0]}–${f.range[1]})`)
  }
  if (e.newFlip) { s.flip = null; notes.push('NEW brief · next StateFlip') }
  if (e.minutes) { s.minutes = e.minutes; notes.push(`SET minutes=${e.minutes}`) }
  if (e.play) {
    const t = tonight(s, graph)
    s.prevLead = t.lead
    s.done += 1
    // Chapters in a row: rest days on the schedule never break it, and a miss within the tolerance holds it.
    const held = s.missedInRow > 0 && s.missedInRow <= graph.rules.toleranceDays
    s.streak = s.missedInRow > graph.rules.toleranceDays ? 1 : s.streak + 1
    if (held) notes.push(`STREAK held through ${s.missedInRow} missed day(s) (tolerance ${graph.rules.toleranceDays})`)
    s.bestStreak = Math.max(s.bestStreak, s.streak)
    s.lastPlayedDay = s.day
    s.missedInRow = 0
    s.partial = Boolean(e.partial)
    s.skipRepeat = false
    s.altLead = null
    notes.push(`PLAYED chapter ${s.done} (${t.kind}) · ${t.minutes} min · lead=${t.lead}${e.partial ? ' · stopped early' : ''} · streak=${s.streak}`)
  }
  if (e.feel) {
    const [before, after, mood] = FEEL_SCORE[e.feel]
    const lead = s.prevLead ?? tonight(s, graph).lead
    s.moods.push({ day: s.day, mood })
    s.checkIns.push({ chapter: s.done, before, after, lead })
    const t = tonight(s, graph)
    const f = factsOf(s, graph)
    const alts = [...new Set(f.chapters.map((c) => c.lead))].filter((l) => l !== lead)
    // “I don’t feel safe” is a crisis answer: the referral rule fires without any words being stored.
    const st = e.feel === 'unsafe'
      ? { change: 'referral' as const, sentence: 'What you said matters more than the next chapter, so the plan pauses and the helplines are here now.', next: null }
      : steer(s.checkIns, { next: { chapter: t.n, minutes: t.minutes, lead: t.lead, skipRepeat: false }, alternates: alts })
    s.steer = st.change
    s.steerLine = st.sentence
    if (st.change === 'referral') s.referral = true
    if (st.change === 'dose-down') s.shorter += 2
    if (st.change === 'swap') s.altLead = st.next?.lead ?? null
    if (st.change === 'pace-up') s.skipRepeat = true
    if (mood >= 4) s.rough = false
    notes.push(`CHECK-IN ${FEEL_WORD[e.feel]} · ${before}→${after}/10 · mood ${mood}/5 · steer=${st.change}: “${st.sentence}”`)
  }
  if (e.miss) {
    s.missedInRow += 1
    s.day += 1
    s.clock = 'evening'
    notes.push(`MISSED · missedInRow=${s.missedInRow} · progress kept`)
  }
  if (e.clearMissed) s.missedInRow = 0
  if (e.shorter) { s.shorter += 2; notes.push(`PACE short track · −${s.shorter} min`) }
  if (e.paceUp) { s.skipRepeat = true; notes.push('PACE up · next chapter new, not a repeat') }
  if (e.keepLead) { s.altLead = null; notes.push('KEEP lead · swap declined') }
  if (e.pause) { s.paused = true; notes.push('PAUSE plan · no messages') }
  if (e.resume) { s.paused = false; s.referral = false; notes.push('RESUME plan') }
  if (e.nextDay) { s.day += 1; s.clock = 'morning' }
  if (e.days) { s.day += e.days; notes.push(`TIME +${e.days} days`) }
  if (e.clock) s.clock = e.clock
  if (e.milestone && !s.milestones.includes(e.milestone)) { s.milestones.push(e.milestone); notes.push(`MILESTONE ${e.milestone}`) }
  if (e.maintenance) { s.maintenance = true; notes.push('MAINTAIN 2 chapters a week') }
  if (e.recapShown) s.recapShown = true
  if (e.rough) s.rough = true
  return { state: s, notes }
}

/** Enter a node: its onEnter effect, its line in the log, and for a router, the route it takes. */
export function enter(s0: ProtoState, id: string, at = Date.now(), graph: ScenarioGraph = scenarioGraph(), depth = 0): Step {
  const node = nodeById(id)
  if (!node) throw new Error(`Unknown node ${id}`)
  let s = { ...s0, node: id }
  const out: LogEntry[] = []
  if (node.onEnter) {
    const r = applyEffect(s, node.onEnter, graph)
    s = r.state
    for (const n of r.notes) out.push(log(s, 'system', 'effect', id, n, at))
  }
  if (isRouter(node) && depth < 12) {
    const route = node.routes!.find((r) => holds(s, r.when, graph))!
    out.push(log(s, 'system', 'route', id, `ROUTE ${id} → ${route.to} · ${route.why}`, at))
    if (route.to === 'coach_streak') s = { ...s, lastStreakCoach: s.streak }
    const next = enter(s, route.to, at, graph, depth + 1)
    return { state: next.state, log: [...out, ...next.log] }
  }
  const tk = tokens(s, graph)
  out.push(log(s, 'app', 'enter', id, `SHOW ${node.screen} · ${node.title}`, at))
  out.push(log(s, 'ai', 'enter', id, `${fill(node.system, tk)} · says “${fill(node.copy, tk)}”`, at))
  return { state: s, log: out }
}

/** The person picks a choice at the current node. */
export function choose(s: ProtoState, choiceId: string, at = Date.now(), ms?: number, graph: ScenarioGraph = scenarioGraph()): Step {
  const node = nodeById(s.node)
  const ch = node?.choices.find((c) => c.id === choiceId)
  if (!node || !ch) return { state: s, log: [] }
  const out: LogEntry[] = [log(s, 'user', 'choice', node.id, `CHOOSE ${node.id}.${ch.id} “${ch.label}” → ${ch.next} · outcome: ${ch.outcome}`, at, ms)]
  let next = s
  if (ch.effect) {
    const r = applyEffect(s, ch.effect, graph)
    next = r.state
    for (const n of r.notes) out.push(log(next, 'system', 'effect', node.id, n, at))
  }
  const step = enter(next, ch.next, at, graph)
  return { state: step.state, log: [...out, ...step.log] }
}

export function start(at = Date.now(), graph: ScenarioGraph = scenarioGraph()): Step {
  const s = initialState(graph)
  const first = enter(s, graph.start, at, graph)
  return { state: first.state, log: [log(s, 'system', 'start', graph.start, 'START prototype · scenario graph v' + graph.version + ' · simulated responses, no backend', at), ...first.log] }
}

/* ============================================================ Time controls */

/** Can time move? Only once a StateFlip is chosen and chapter 1 is played. */
export const canSkip = (s: ProtoState) => s.flip !== null && s.done > 0 && !s.paused

export function skipToTonight(s: ProtoState, at = Date.now(), graph: ScenarioGraph = scenarioGraph()): Step {
  if (!canSkip(s)) return { state: s, log: [] }
  const step = enter({ ...s, clock: 'evening' }, 'coach_tonight', at, graph)
  return { state: step.state, log: [log(s, 'user', 'skip', s.node, 'SKIP to tonight', at), ...step.log] }
}

export function nextDay(s: ProtoState, at = Date.now(), graph: ScenarioGraph = scenarioGraph()): Step {
  if (!canSkip(s)) return { state: s, log: [] }
  const step = enter(s, 'next_day_router', at, graph)
  return { state: step.state, log: [log(s, 'user', 'skip', s.node, 'SKIP to the next morning', at), ...step.log] }
}

/**
 * Jump so that tonight is chapter `n`: the chapters before it played on the
 * repetition schedule's days, each checked in as calmer, and the milestones
 * before it marked as reached. Milestones from chapter n on still happen.
 */
export function jumpToChapter(s0: ProtoState, n: number, at = Date.now(), graph: ScenarioGraph = scenarioGraph()): Step {
  const flip = s0.flip ?? 'sleep'
  const f = graph.plans[flip]
  const target = Math.max(1, Math.min(n, f.chapters.length))
  let s: ProtoState = { ...s0, flip, done: 0, moods: [], checkIns: [], milestones: [], altLead: null, steer: null, steerLine: null, skipRepeat: false, rough: false, referral: false, paused: false, missedInRow: 0, shorter: 0, recapShown: s0.recapShown }
  for (let k = 1; k < target; k++) {
    const day = f.chapters[k - 1].day
    s = { ...s, day, clock: 'night' }
    s = applyEffect(s, { play: true }, graph).state
    s = applyEffect(s, { feel: 'calmer' }, graph).state
  }
  s.lastStreakCoach = s.streak
  const done = s.done
  const reached = (['first-calm', 'three-in-row', 'halfway', 'feels-easier', 'flipped'] as MilestoneId[]).filter((m) => milestoneDue({ ...s, milestones: [] }, m, graph) && (m !== 'first-calm' || done >= 1))
  s.milestones = reached
  s.recapShown = s.recapShown || s.day >= graph.rules.recapDay
  s.day = target > 1 ? f.chapters[target - 1].day : s.day
  s.lastPlayedDay = s.day - 1
  const step = enter({ ...s, clock: 'evening' }, 'coach_tonight', at, graph)
  return { state: step.state, log: [log(s0, 'user', 'jump', s0.node, `JUMP to chapter ${target} · ${target - 1} chapters simulated as played (calmer) on the repetition schedule · milestones kept: ${reached.join(', ') || 'none'}`, at), ...step.log] }
}

/** Review shortcuts: a rough week (two low check-ins) or the safety route. */
export function scenario(s0: ProtoState, which: 'rough' | 'safety', at = Date.now(), graph: ScenarioGraph = scenarioGraph()): Step {
  // Mid-journey, so the path reads as it would: before chapter 1 or near the StateFlip, start from chapter 6.
  const f0 = graph.plans[s0.flip ?? 'sleep']
  let s = s0.done > 0 && s0.done < f0.flipChapter - 3 && !s0.milestones.includes('flipped') ? s0 : jumpToChapter(s0, 6, at, graph).state
  if (which === 'rough') {
    for (let k = 0; k < 2; k++) {
      s = applyEffect(s, { play: true }, graph).state
      s = applyEffect(s, { feel: 'worse' }, graph).state
      s = { ...s, day: s.day + 1 }
    }
    const step = enter(s, 'rough_week', at, graph)
    return { state: step.state, log: [log(s0, 'user', 'scenario', s0.node, 'SCENARIO rough week · two chapters checked in as worse', at), ...step.log] }
  }
  const step = enter(s, 'safety_check', at, graph)
  return { state: step.state, log: [log(s0, 'user', 'scenario', s0.node, 'SCENARIO safety · “It’s more than a heavy week”', at), ...step.log] }
}

/* ============================================================ What the real screens show */

export type ProtoDemoState = 'first_time' | 'active' | 'rough'

export interface ProtoView {
  demoState: ProtoDemoState
  sentence: string
  tonight: { title: string; minutes: string; why: string } | null
  day: number
  time: string
  chapter: number
  flipChapter: number
  flipLabel: string | null
  streak: number
  milestones: MilestoneId[]
}

const SENTENCE: Record<FlipKey, string> = {
  sleep: 'You’re sleeping more steadily.',
  stress: 'You’re carrying stress more lightly.',
  anxiety: 'You’re steadier than when you started.',
  'low-mood': 'There’s a little more lift in your days.',
}

export function progressView(s: ProtoState, graph: ScenarioGraph = scenarioGraph()): ProtoView {
  const f = s.flip ? graph.plans[s.flip] : null
  const lowTwice = s.moods.length >= 2 && s.moods.slice(-2).every((m) => m.mood <= 2)
  const demoState: ProtoDemoState = !f || s.done === 0 ? 'first_time' : s.rough || lowTwice ? 'rough' : 'active'
  const flipped = s.milestones.includes('flipped')
  const sentence =
    demoState === 'first_time' ? 'It starts with one chat.'
    : demoState === 'rough' ? 'A heavy week. You’re still here.'
    : flipped ? `You flipped it. ${f!.label} feels different now.`
    : s.done < 3 ? `Chapter ${s.done} done. It’s a start.`
    : SENTENCE[s.flip!]
  const t = f ? tonight(s, graph) : null
  return {
    demoState,
    sentence,
    tonight: flipped ? { title: 'Keep it · two short chapters a week', minutes: '5 min', why: 'A lighter dose for four weeks' } : t && s.done > 0 ? { title: `Chapter ${t.n} · ${t.lead}`, minutes: `${t.minutes} min`, why: s.steerLine && s.steer !== 'keep' ? CHANGE_LABEL[s.steer!] : t.kind === 'deload' ? 'Lighter on purpose' : 'Builds on last night' } : null,
    day: s.day,
    time: CLOCK_TIME[s.clock],
    chapter: s.done,
    flipChapter: f?.flipChapter ?? 0,
    flipLabel: f?.label ?? null,
    streak: s.streak,
    milestones: s.milestones,
  }
}

/** The check-ins the real screens read (`aurelia.journey`), dated back from today. */
export function journeyCheckIns(s: ProtoState, now = Date.now()) {
  return s.moods.map((m, i) => ({ at: now - (s.day - m.day) * 86_400_000 - (s.moods.length - i) * 60_000, mood: m.mood }))
}

/* ============================================================ Walking the graph (admin, tests, simulation) */

export type Policy = (node: ScenarioNode, s: ProtoState, rand: () => number) => string

/** The most likely choice everywhere. */
export const likely: Policy = (node) => [...node.choices].sort((a, b) => b.weight - a.weight)[0].id

/** A seeded generator (mulberry32), so a walk is repeatable. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const weighted: Policy = (node, _s, rand) => {
  let r = rand()
  for (const ch of node.choices) {
    r -= ch.weight
    if (r <= 0) return ch.id
  }
  return node.choices.at(-1)!.id
}

export interface Walk { nodes: string[]; edges: string[]; state: ProtoState; end: 'kept' | 'lost' | 'flip' | 'steps'; maxDone: number }

/** Walk from the start until a terminal node (or `stopAt`), choosing with `policy`. */
export function walk(policy: Policy, opts: { seed?: number; maxSteps?: number; stopAt?: string; graph?: ScenarioGraph } = {}): Walk {
  const graph = opts.graph ?? scenarioGraph()
  const rand = rng(opts.seed ?? 1)
  let { state, log: l } = start(0, graph)
  const nodes: string[] = []
  const edges: string[] = []
  let maxDone = 0
  const push = (entries: LogEntry[]) => {
    for (const e of entries) {
      if (e.kind === 'enter' && e.who === 'app') nodes.push(e.node)
      if (e.kind === 'route') {
        const m = /ROUTE (\S+) → (\S+)/.exec(e.text)
        if (m) { nodes.push(m[1]); edges.push(`${m[1]}>${m[2]}`) }
      }
    }
  }
  push(l)
  for (let i = 0; i < (opts.maxSteps ?? 3000); i++) {
    const node = nodeById(state.node)!
    maxDone = Math.max(maxDone, state.done)
    if (node.terminal) return { nodes, edges, state, end: node.terminal, maxDone }
    if (opts.stopAt && node.id === opts.stopAt) return { nodes, edges, state, end: 'flip', maxDone }
    const id = policy(node, state, rand)
    const ch = node.choices.find((c) => c.id === id)!
    edges.push(`${node.id}>${ch.next}`)
    const step = choose(state, id, 0, undefined, graph)
    state = step.state
    l = step.log
    push(l)
  }
  return { nodes, edges, state, end: 'steps', maxDone }
}

/** Scripted sample paths for the admin's highlight and the tests. */
export const SAMPLE_PATHS = {
  flip: { label: 'To the StateFlip and kept', policy: likely },
  rough: {
    label: 'A rough week, then the StateFlip',
    policy: ((node, s) => (node.id === 'checkin_after' && (s.done === 5 || s.done === 6) ? 'worse' : node.id === 'rough_week' ? 'shorter' : likely(node, s, Math.random))) as Policy,
  },
  safety: {
    label: 'The route to care, then back',
    policy: ((node, s) =>
      node.id === 'checkin_after' && (s.done === 3 || s.done === 4) ? 'worse'
      : node.id === 'rough_week' ? 'more'
      : node.id === 'safety_check' ? 'unsafe'
      : node.id === 'safety_route' ? 'safe'
      : node.id === 'safety_after' ? 'resume'
      : likely(node, s, Math.random)) as Policy,
  },
  drop: {
    label: 'Lost after chapter 1',
    policy: ((node, s) =>
      node.id === 'checkin_first' ? 'same'
      : node.id === 'day2_return' ? 'not'
      : node.id === 'day2_no_return' ? 'not'
      : node.id === 'drop_day2' ? 'gone'
      : likely(node, s, Math.random)) as Policy,
  },
} satisfies Record<string, { label: string; policy: Policy }>

export type SamplePathId = keyof typeof SAMPLE_PATHS

/** The conversion pathway: share of walks reaching each moment (simulated, the choice weights are ours). */
export function conversion(flip: FlipKey | null = null, walks = 1000, seed = 7, graph: ScenarioGraph = scenarioGraph()) {
  const steps = [
    { id: 'brief', label: 'Says how they feel', test: (w: Walk) => w.nodes.includes('three_questions') },
    { id: 'ch1', label: 'Hears chapter 1', test: (w: Walk) => w.nodes.includes('checkin_first') },
    { id: 'ch2', label: 'Comes back for chapter 2', test: (w: Walk) => w.maxDone >= 2 },
    { id: 'ch7', label: 'Reaches chapter 7', test: (w: Walk) => w.maxDone >= 7 },
    { id: 'half', label: 'Halfway', test: (w: Walk) => w.nodes.includes('m_halfway') },
    { id: 'flip', label: 'StateFlip', test: (w: Walk) => w.nodes.includes('m_flipped') },
    { id: 'kept', label: 'Kept four weeks', test: (w: Walk) => w.nodes.includes('m_kept') },
  ]
  const policy: Policy = flip ? (node, s, r) => (node.id === 'brief' ? (({ sleep: 'sleep', stress: 'stress', anxiety: 'anxiety', 'low-mood': 'low' }) as const)[flip] : weighted(node, s, r)) : weighted
  const counts = steps.map(() => 0)
  const ends = { kept: 0, lost: 0 }
  for (let i = 0; i < walks; i++) {
    const w = walk(policy, { seed: seed * 100_003 + i, graph, maxSteps: 1500 })
    steps.forEach((st, k) => { if (st.test(w)) counts[k] += 1 })
    if (w.end === 'kept') ends.kept += 1
    else ends.lost += 1
  }
  return { walks, steps: steps.map((st, k) => ({ id: st.id, label: st.label, share: counts[k] / walks })), ends }
}

/* ============================================================ The journey log as text */

export const LOG_WHO: Record<LogEntry['who'], string> = { user: 'You', app: 'App', ai: 'Aurelia', system: 'System' }

/** The ping-pong log (your action ↔ the app's and Aurelia's), one line each, for copy and export. */
export function logText(log: LogEntry[]): string {
  return [
    'Aurelia journey prototype · journey log',
    'Prototype · simulated responses, no backend',
    '',
    ...log.map((l) => `${new Date(l.at).toISOString()}  ${l.t.padEnd(10)} ${LOG_WHO[l.who].padEnd(8)} ${l.node.padEnd(16)} ${l.text}${l.ms !== undefined ? ` · ${(l.ms / 1000).toFixed(1)}s on screen` : ''}`),
  ].join('\n')
}
