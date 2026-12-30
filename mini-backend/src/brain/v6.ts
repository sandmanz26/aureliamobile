// Brain v6 in the backend (J515): the same knowledge the app's design v19 to v21 use, read from the same generated
// pack (docs/simulation/board/series-b/graph/brain-v6/app-pack.json), so the AI is handed what the app would show.
//
// What the pack adds to the older catalogues: the plan's own list of practices for each stage and length; a list of
// its own for each of eight health notes (a note can change the plan, not only remove from it); and the arc: repeat
// what is new up to three times, rest what left the person heavy, bring back what left them lighter, go short after
// two heavy answers. The functions below are the app's `src/v19/brain.ts`, taking the pack as an argument; a test
// holds the two equal, because the backend may not import the app and the app may not import the backend.
import { z } from 'zod'
import type { Condition } from '../contracts/common.js'
import type { CoachState, PracticeForAi } from './tools.js'

export type Kick = 'sleep' | 'stress' | 'worry' | 'mood'
export type Note = 'breathing' | 'heart' | 'pregnancy' | 'pain' | 'mobility' | 'panic' | 'hearing' | 'low-vision'
export const NOTES: Note[] = ['breathing', 'heart', 'pregnancy', 'pain', 'mobility', 'panic', 'hearing', 'low-vision']

const line = z.object({ say: z.string(), s: z.number(), alt: z.record(z.string(), z.string()).optional() })
const lists = z.object({ asked: z.array(z.string()), before: z.array(z.string()), by: z.record(z.string(), z.array(z.string())) })
const grade = z.enum(['strong', 'moderate', 'emerging'])
export const PACK_SCHEMA = 'aurelia.brain-v6/2'
/**
 * J532: beyond the shape, the pack must hold together: four plans, each with its three stages and every length, a
 * list for each of the eight notes, a script and an evidence grade for every kind a list names, and scripts whose
 * `not` names only the eight notes. A pack that parses but would throw when read is refused here, at load.
 */
export const packSchema = z.object({
  schema: z.literal(PACK_SCHEMA),
  version: z.string().min(1),
  shape: z.object({ chapters: z.number().int(), x: z.number().int(), y: z.number().int() }),
  arc: z.object({
    repeat: z.number(), restAfterHard: z.number(), restChapters: z.number(), anchorAfterGood: z.number(), anchorEvery: z.number(), gentleMinutes: z.number(), hard: z.number(), good: z.number(),
    flip: z.object({ window: z.number(), good: z.number() }),
    stages: z.array(z.object({ n: z.number(), id: z.string(), name: z.string(), why: z.string() })).length(3),
    gentle: z.array(z.string()),
  }),
  minutes: z.array(z.number().int().positive()).min(2),
  plans: z.record(z.string(), z.object({ need: z.string(), stages: z.record(z.string(), z.record(z.string(), lists)), evidence: z.record(z.string(), grade) })),
  practices: z.record(z.string(), z.object({ name: z.string(), what: z.string(), kind: z.string(), minutes: z.tuple([z.number(), z.number()]), steps: z.array(line).min(1), once: z.boolean(), moving: z.boolean(), paced: z.boolean(), not: z.array(z.string()), stop: z.string().min(1) })),
}).superRefine((p, ctx) => {
  const bad = (message: string) => ctx.addIssue({ code: 'custom', message })
  for (const k of ['sleep', 'stress', 'worry', 'mood']) {
    const plan = p.plans[k]
    if (!plan) { bad(`plans: ${k} is missing`); continue }
    for (const stage of ['1', '2', '3']) for (const m of p.minutes) {
      const l = plan.stages[stage]?.[String(m)]
      if (!l) { bad(`plans.${k}: no lists for stage ${stage}, ${m} minutes`); continue }
      for (const n of NOTES) if (!l.by[n]) bad(`plans.${k}.${stage}.${m}: no list for ${n}`)
      for (const t of [...l.asked, ...l.before, ...Object.values(l.by).flat()]) {
        if (!p.practices[t]) bad(`plans.${k}.${stage}.${m}: ${t} has no script`)
        else if (!plan.evidence[t]) bad(`plans.${k}: no evidence grade for ${t}`)
      }
    }
  }
  for (const [t, T] of Object.entries(p.practices)) {
    if (!(T.minutes[0] > 0 && T.minutes[0] <= T.minutes[1])) bad(`practices.${t}: minutes ${T.minutes.join('-')}`)
    for (const n of T.not) if (!(NOTES as string[]).includes(n)) bad(`practices.${t}: unknown note ${n}`)
  }
})
export type Pack = z.infer<typeof packSchema>

/** The backend's names for the pack's notes: only `breathing` differs (the contract has always said `asthma`). */
const NOTE_OF: Partial<Record<Condition, Note>> = { asthma: 'breathing', heart: 'heart', pregnancy: 'pregnancy', pain: 'pain', mobility: 'mobility', panic: 'panic', hearing: 'hearing', 'low-vision': 'low-vision' }
export const CONDITION_OF: Record<Note, Condition> = { breathing: 'asthma', heart: 'heart', pregnancy: 'pregnancy', pain: 'pain', mobility: 'mobility', panic: 'panic', hearing: 'hearing', 'low-vision': 'low-vision' }
/** The backend's need families → the pack's four plans. */
export const KICK_OF: Record<string, Kick> = { sleep: 'sleep', stress: 'stress', anxiety: 'worry', 'low-mood': 'mood' }
export const FAMILY_OF: Record<Kick, string> = { sleep: 'sleep', stress: 'stress', worry: 'anxiety', mood: 'low-mood' }

export type Health = Note[] | null
export const minutesKey = (P: Pack, m: number) => [...P.minutes].reverse().find((x) => x <= m) ?? P.minutes[0]
const LEAD: Note[] = ['pain', 'mobility', 'pregnancy', 'heart', 'breathing', 'panic', 'hearing', 'low-vision']

/** The plan's ordered kinds of practice for this stage, length and health. `null` = never asked: only what is fine for everyone. */
export function kindsFor(P: Pack, kick: Kick, stage: number, minutes: number, health: Health): string[] {
  const st = P.plans[kick].stages[String(stage)][String(minutesKey(P, minutes))]
  if (health === null) return st.before
  if (!health.length) return st.asked
  const known = health.filter((n) => NOTES.includes(n))
  if (!known.length) return st.before
  const lead = LEAD.find((n) => known.includes(n))!
  return st.by[lead].filter((t) => !P.practices[t].not.some((n) => known.includes(n as Note)))
}

export interface Played { type: string; mood: number | null }
const answered = (h: Played[]) => h.filter((x): x is { type: string; mood: number } => x.mood != null)
export const twoHard = (P: Pack, history: Played[]) => { const a = answered(history).slice(-2); return a.length === 2 && a.every((x) => x.mood <= P.arc.hard) }

export function flipState(P: Pack, history: Played[], done = history.length) {
  const A = P.arc, shape = P.shape
  const a = answered(history), last = a.slice(-A.flip.window)
  const good = last.filter((x) => x.mood >= A.good).length
  const flipped = done >= shape.y && last.length >= A.flip.window && good >= A.flip.good
  let stage = done < shape.x ? 1 : done < shape.y ? 2 : 3
  if (twoHard(P, history) && (done === shape.x || done === shape.y)) stage -= 1
  return { done, stage: stage as 1 | 2 | 3, flipped, heavy: twoHard(P, history), good, of: last.length }
}

export function learned(P: Pack, history: Played[]) {
  const A = P.arc
  const by: Record<string, { good: number; hard: number; last: number; lastHard: number }> = {}
  history.forEach((x, i) => {
    const t = (by[x.type] ??= { good: 0, hard: 0, last: -1, lastHard: -1 })
    t.last = i
    if (x.mood != null && x.mood >= A.good) t.good++
    if (x.mood != null && x.mood <= A.hard) { t.hard++; t.lastHard = i }
  })
  const done = history.length
  const resting = Object.keys(by).filter((k) => by[k].hard >= A.restAfterHard && by[k].hard > by[k].good && done - by[k].lastHard <= A.restChapters)
  const anchors = Object.keys(by).filter((k) => by[k].good >= A.anchorAfterGood && by[k].good > by[k].hard).sort((x, y) => by[y].good - by[x].good || (x < y ? -1 : 1))
  return { by, resting, anchors }
}

export type ChapterKind = 'gentle' | 'repeat' | 'anchor' | 'new'
export interface Chapter { type: string; name: string; minutes: number; stage: 1 | 2 | 3; kind: ChapterKind; why: string }

/** The plan's next chapter: brain v6's `chapterFor`, as in the app. */
export function chapterFor(P: Pack, p: { kick: Kick; health: Health; minutes: number; history: Played[]; done?: number; nos?: { type: string; done: number }[] }): Chapter | null {
  const A = P.arc, history = p.history, st = flipState(P, history, p.done), L = learned(P, history)
  const minutes = st.heavy ? Math.min(p.minutes, A.gentleMinutes) : p.minutes
  const list = kindsFor(P, p.kick, st.stage, minutes, p.health)
  // "Not for me" rests a kind for a while, as in the app (J532: the two are now held equal on it by a test).
  const no = new Set((p.nos ?? []).filter((n) => st.done - n.done <= A.restChapters).map((n) => n.type))
  const open = list.filter((t) => !L.resting.includes(t) && !no.has(t))
  const pool = open.length ? open : list
  if (!pool.length) return null
  const out = (type: string, kind: ChapterKind, why: string): Chapter => { const T = P.practices[type]; return { type, name: T.name, minutes: Math.max(T.minutes[0], Math.min(T.minutes[1], minutes)), stage: st.stage, kind, why } }
  const mech = (t: string) => P.practices[t].kind
  const last = history.at(-1)
  let run = 0
  for (let i = history.length - 1; i >= 0 && history[i].type === last!.type; i--) run++
  if (st.heavy) {
    const kind = pool.find((t) => A.gentle.includes(mech(t)) && t !== last?.type) ?? pool.find((t) => A.gentle.includes(mech(t))) ?? pool[0]
    return out(kind, 'gentle', 'it has been heavy, so this one is short')
  }
  if (last && pool.includes(last.type) && run < A.repeat && !(last.mood != null && last.mood <= A.hard)) return out(last.type, 'repeat', run === 1 ? 'the same as last time, so you know how it goes' : 'once more, then something new')
  let sinceAnchor = 0
  for (let i = history.length - 1; i >= 0 && !L.anchors.includes(history[i].type); i--) sinceAnchor++
  const anchor = L.anchors.find((t) => pool.includes(t) && t !== last?.type)
  if (anchor && sinceAnchor >= A.anchorEvery - 1) return out(anchor, 'anchor', 'this one has left you lighter before')
  const fresh = pool.filter((t) => t !== last?.type).map((t, i) => ({ t, i })).sort((a, b) => (L.by[a.t]?.last ?? -1) - (L.by[b.t]?.last ?? -1) || a.i - b.i)
  return out(fresh[0]?.t ?? pool[0], 'new', A.stages[st.stage - 1].why)
}

/* ------------------------------------------------------------ the backend's view */

export interface V6 { pack: Pack; idOf: Record<string, string>; typeOf: Record<string, string> }
/** Minutes when the person has not said: the pack's second length. */
export const DEFAULT_MINUTES = 5
/** A 0–10 check-in on the app's five-step scale (Heavy … At ease), which the arc's thresholds are written for. */
export const moodOf = (after: number) => Math.max(1, Math.min(5, Math.floor(after / 2) + 1))

/** The minutes a chapter of this kind can be: inside its script's own range. `null` for a kind the pack does not have or a number that is not one. */
export function minutesInScript(P: Pack, type: string, asked: number): number | null {
  const T = P.practices[type]
  if (!T || !Number.isFinite(asked)) return null
  return Math.max(T.minutes[0], Math.min(T.minutes[1], Math.round(asked)))
}

/** What the backend's state says about health, in the pack's terms. */
export function healthOf(state: CoachState): { health: Health; unknown: Condition[] } {
  const unknown = state.conditions.filter((c) => !NOTE_OF[c])
  const notes = state.conditions.map((c) => NOTE_OF[c]).filter((n): n is Note => !!n)
  // Never asked, or a condition the pack has no list for (epilepsy, trauma, a loss, depression): the short list that
  // is fine for everyone, minus what the known notes rule out.
  if (unknown.length || (!notes.length && !state.healthAsked)) return { health: null, unknown }
  return { health: notes, unknown }
}

export function historyOf(v6: V6, state: CoachState): Played[] {
  return state.chapters.map((c) => {
    const ci = state.checkins.find((x) => x.day === c.day && (x.practiceId ?? c.practiceId) === c.practiceId)
    return { type: v6.typeOf[c.practiceId] ?? c.practiceId, mood: ci ? moodOf(ci.after) : null }
  })
}

/** The allowed list for this person, the plan's next chapter first, with the arc's reason. */
export function allowedV6(v6: V6, family: string, state: CoachState): PracticeForAi[] {
  const P = v6.pack, kick = KICK_OF[family]
  if (!kick) return []
  const { health } = healthOf(state)
  const notes = state.conditions.map((c) => NOTE_OF[c]).filter((n): n is Note => !!n)
  const history = historyOf(v6, state)
  const st = flipState(P, history)
  const minutes = st.heavy ? Math.min(DEFAULT_MINUTES, P.arc.gentleMinutes) : DEFAULT_MINUTES
  const ruledOut = (t: string) => P.practices[t].not.some((n) => notes.includes(n as Note))
  const list = kindsFor(P, kick, st.stage, minutes, health).filter((t) => !ruledOut(t))
  const next = chapterFor(P, { kick, health, minutes: DEFAULT_MINUTES, history })
  const resting = learned(P, history).resting
  const order = [...(next && list.includes(next.type) ? [next.type] : []), ...list.filter((t) => t !== next?.type && !resting.includes(t))]
  return order.slice(0, 12).map((t, i) => {
    const T = P.practices[t]
    return {
      id: v6.idOf[t],
      practice: T.name,
      what: T.what,
      minutes: i === 0 && next ? next.minutes : Math.max(T.minutes[0], Math.min(T.minutes[1], minutes)),
      // J532: the grade the catalogue gives this kind for this need. It was 'moderate' for everything; most are 'emerging'.
      evidence: P.plans[kick].evidence[t] ?? ('emerging' as const),
      best_time: kick === 'sleep' ? 'evening' : 'any',
      why: i === 0 && next ? `the plan's next chapter: ${next.why}` : `in the plan for this stage (${P.arc.stages[st.stage - 1].name})`,
      caution: T.stop,
    }
  })
}

/** What the AI is told about earlier chapters, so "the one from the first night" can be answered. No ids. */
export function recordOf(v6: V6, state: CoachState) {
  const history = historyOf(v6, state)
  const st = flipState(v6.pack, history)
  const L = learned(v6.pack, history)
  const name = (t: string) => v6.pack.practices[t]?.name ?? 'a practice'
  return {
    stage: v6.pack.arc.stages[st.stage - 1].name,
    earlierChapters: state.chapters.slice(-7).map((c, i, all) => {
      const h = history[state.chapters.length - all.length + i]
      return { chapter: state.chapters.length - all.length + i + 1, practice: name(h.type), minutes: c.minutes, leftThem: h.mood === null ? 'not said' : h.mood >= v6.pack.arc.good ? 'lighter' : h.mood <= v6.pack.arc.hard ? 'heavy' : 'about the same' }
    }),
    leftThemLighterBefore: L.anchors.map(name),
    restingBecauseItLeftThemHeavy: L.resting.map(name),
    heavyStretch: st.heavy,
  }
}
