import { z } from 'zod'
import { reportError } from '../lib/monitoring'
import pack from './brainPack.json'
import type { KickId, PlanShape } from '../v15/kickstart'
import type { Practice } from '../v18/practice'

/**
 * Design v19 (J504): what tonight's chapter is, from the AI brain (brain v6), in the browser. The plans, the order of
 * the practices, the scripts and every line for a health note come from `brainPack.json`, which the brain's builder
 * writes (`node scripts/v19-brain.mjs` copies it here; never edit it). This file only reads it: it filters by the
 * person's notes and walks the StateFlip arc. `brain.test.ts` holds its picks equal to the brain's own, chapter by
 * chapter. No AI and no network: rules and data. Pure.
 */
export type Note19 = 'breathing' | 'heart' | 'pregnancy' | 'pain' | 'mobility' | 'panic' | 'hearing' | 'low-vision'
/** `null` = not answered: only practices that are fine for everyone. */
export type Health19 = Note19[] | null
export const HEALTH_CHOICES_19: { id: Note19; label: string }[] = [
  { id: 'breathing', label: 'Asthma or breathing' },
  { id: 'heart', label: 'Heart or blood pressure' },
  { id: 'pregnancy', label: 'Pregnancy' },
  { id: 'pain', label: 'Pain or an injury' },
  { id: 'mobility', label: 'Walking is hard, or a wheelchair' },
  { id: 'panic', label: 'Panic attacks' },
  { id: 'hearing', label: 'Hard of hearing' },
  { id: 'low-vision', label: 'Low vision' },
]

/** What is kept, in a line: for the row in Me. */
export const healthHint = (h: Health19) => (h === null ? 'Not answered: only practices that are fine for everyone' : h.length ? h.map((n) => HEALTH_CHOICES_19.find((c) => c.id === n)!.label).join(', ') : 'Nothing to work around')

const NOTE_IDS = ['breathing', 'heart', 'pregnancy', 'pain', 'mobility', 'panic', 'hearing', 'low-vision'] as const
const KICK_IDS = ['sleep', 'stress', 'worry', 'mood'] as const
/** The pack's shape this file can read. A pack of another shape is refused whole (J532). */
export const PACK_SCHEMA = 'aurelia.brain-v6/2'
const line = z.object({ say: z.string(), s: z.number(), alt: z.record(z.string(), z.string()).optional() })
const lists = z.object({ asked: z.array(z.string()), before: z.array(z.string()), by: z.record(z.string(), z.array(z.string())) })
const grade = z.enum(['strong', 'moderate', 'emerging'])
const script = z.object({ name: z.string(), what: z.string(), kind: z.string(), minutes: z.tuple([z.number(), z.number()]), steps: z.array(line).min(1), once: z.boolean(), moving: z.boolean(), paced: z.boolean(), not: z.array(z.enum(NOTE_IDS)), stop: z.string().min(1) })
/**
 * J532: the pack is checked when it is read, not trusted. Beyond the shape: every plan has its three stages and every
 * length, a list for each of the eight notes, and every kind a list names has a script.
 */
export const packSchema = z
  .object({
    schema: z.literal(PACK_SCHEMA),
    version: z.string().min(1),
    arc: z.object({
      repeat: z.number(), restAfterHard: z.number(), restChapters: z.number(), anchorAfterGood: z.number(), anchorEvery: z.number(), gentleMinutes: z.number(), hard: z.number(), good: z.number(),
      flip: z.object({ window: z.number(), good: z.number() }),
      stages: z.array(z.object({ n: z.number(), id: z.string(), name: z.string(), why: z.string() })).length(3),
      gentle: z.array(z.string()),
    }),
    health: z.record(z.string(), z.string()),
    minutes: z.array(z.number().int().positive()).min(1),
    open: z.array(line),
    openMoving: z.array(line),
    close: z.array(line),
    plans: z.record(z.string(), z.object({ need: z.string(), stages: z.record(z.string(), z.record(z.string(), lists)), evidence: z.record(z.string(), grade) })),
    practices: z.record(z.string(), script),
  })
  .superRefine((p, ctx) => {
    const bad = (message: string) => ctx.addIssue({ code: 'custom', message })
    for (const n of NOTE_IDS) if (!p.health[n]) bad(`health: no entry for ${n}`)
    for (const k of KICK_IDS) {
      const plan = p.plans[k]
      if (!plan) { bad(`plans: ${k} is missing`); continue }
      for (const stage of ['1', '2', '3']) for (const m of p.minutes) {
        const l = plan.stages[stage]?.[String(m)]
        if (!l) { bad(`plans.${k}: no lists for stage ${stage}, ${m} minutes`); continue }
        for (const n of NOTE_IDS) if (!l.by[n]) bad(`plans.${k}.${stage}.${m}: no list for ${n}`)
        for (const t of [...l.asked, ...l.before, ...Object.values(l.by).flat()]) {
          if (!p.practices[t]) bad(`plans.${k}.${stage}.${m}: ${t} has no script`)
          else if (!plan.evidence[t]) bad(`plans.${k}: no evidence grade for ${t}`)
        }
      }
    }
    for (const [t, T] of Object.entries(p.practices)) if (!(T.minutes[0] > 0 && T.minutes[0] <= T.minutes[1])) bad(`practices.${t}: minutes ${T.minutes.join('-')}`)
  })
type Parsed = z.infer<typeof packSchema>
type Line = z.infer<typeof line>
type Script = Omit<Parsed['practices'][string], 'not'> & { not: Note19[] }
type Lists = { asked: string[]; before: string[]; by: Record<string, string[]> }
type Pack = Omit<Parsed, 'practices'> & { practices: Record<string, Script> }

/** A pack that offers nothing: what the app reads when the real one is refused. Every pick is then `null`, which each screen already handles. */
const EMPTY: Pack = {
  schema: PACK_SCHEMA, version: 'none',
  arc: { repeat: 3, restAfterHard: 2, restChapters: 6, anchorAfterGood: 2, anchorEvery: 4, gentleMinutes: 3, hard: 2, good: 4, flip: { window: 5, good: 3 }, stages: [1, 2, 3].map((n) => ({ n, id: `s${n}`, name: '', why: '' })), gentle: [] },
  health: {}, minutes: [3, 5, 10, 15], open: [], openMoving: [], close: [], plans: {}, practices: {},
}
/** Reads a pack, or refuses it: the reason is reported (no user content in it) and the empty pack is used. */
export function readPack(raw: unknown): { pack: Pack; ok: boolean } {
  const r = packSchema.safeParse(raw)
  if (r.success) return { pack: r.data as Pack, ok: true }
  reportError(new Error(`brain pack refused: ${r.error.issues.slice(0, 3).map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`), { source: 'v19.brain.pack' })
  return { pack: EMPTY, ok: false }
}
const READ = readPack(pack)
const P = READ.pack
/** `false` when the bundled pack was refused: no chapter can be picked. */
export const PACK_OK = READ.ok
export const ARC = P.arc
export const BRAIN_VERSION = P.version
export const PRACTICE_TYPES = Object.keys(P.practices)
export const scriptOf = (type: string): Script | undefined => P.practices[type]

/** The pack holds lists for these lengths; any other length reads the nearest one below it. */
const minutesKeyOf = (from: Pack, m: number) => [...from.minutes].reverse().find((x) => x <= m) ?? from.minutes[0]
export const minutesKey = (m: number) => minutesKeyOf(P, m)
/**
 * A note can change the plan itself (pain brings movement in), so with several notes the list of the first one in
 * this order leads, and whatever another note rules out is taken away. The result is always inside what the brain
 * allows for all of them together (tested for every pair and triple).
 */
const LEAD: Note19[] = ['pain', 'mobility', 'pregnancy', 'heart', 'breathing', 'panic', 'hearing', 'low-vision']
export function kindsFor(kick: KickId, stage: number, minutes: number, health: Health19, from: Pack = P): string[] {
  const st: Lists | undefined = from.plans[kick]?.stages[String(stage)]?.[String(minutesKeyOf(from, minutes))]
  // J532: a plan, stage or length the pack does not hold gives nothing to offer, and says so once; it never throws into a screen.
  if (!st) {
    reportError(new Error(`brain: no lists for ${String(kick)} stage ${stage}`), { source: 'v19.brain.kindsFor' })
    return []
  }
  if (health === null) return st.before
  // A note this pack does not know is left out (stored data is checked on reading; this is the second net).
  const known = health.filter((n) => (NOTE_IDS as readonly string[]).includes(n))
  if (!known.length) return health.length ? st.before : st.asked
  const lead = LEAD.find((n) => known.includes(n))!
  return (st.by[lead] ?? st.before).filter((t) => from.practices[t] && !from.practices[t].not.some((n) => known.includes(n)))
}

/**
 * J532: a kind of practice can be renamed or taken out of a later pack, while this browser still holds the old name
 * (which chapters were played, "not for me", a chapter left half-way). `to` is the kind it became, or `null` when it
 * was removed. Empty today: nothing has been renamed since the first pack.
 */
export const TYPE_ALIASES: Record<string, string | null> = {}
/** The kind as this pack knows it: itself, what it was renamed to, or `null` when the pack has no such kind any more. */
export function currentType(type: string, aliases: Record<string, string | null> = TYPE_ALIASES, known: (t: string) => boolean = (t) => !!P.practices[t]): string | null {
  let t: string | null = type
  for (let i = 0; i < 5 && t !== null && !known(t) && t in aliases; i++) t = aliases[t]
  return t !== null && known(t) ? t : null
}
/** The minutes a chapter of this kind can really be: inside its script's own range, whatever was asked for. */
export function minutesFor(type: string, asked: number): number | null {
  const T = P.practices[type]
  if (!T || !Number.isFinite(asked)) return null
  return Math.max(T.minutes[0], Math.min(T.minutes[1], asked))
}

export interface Played { type: string; mood: number | null }
const answered = (h: Played[]) => h.filter((x): x is { type: string; mood: number } => x.mood != null)
export const twoHard19 = (history: Played[]) => { const a = answered(history).slice(-2); return a.length === 2 && a.every((x) => x.mood <= ARC.hard) }

export interface FlipState { done: number; stage: 1 | 2 | 3; flipped: boolean; complete: boolean; heavy: boolean; direction: 'lighter' | 'heavier' | 'steady' | 'too-early'; good: number; of: number }
/** Where the StateFlip stands. `done` is passed when chapters were played before this version kept their kind. */
export function flipState19(history: Played[], shape: PlanShape, done = history.length): FlipState {
  const a = answered(history), last = a.slice(-ARC.flip.window)
  const good = last.filter((x) => x.mood >= ARC.good).length
  const flipped = done >= shape.y && last.length >= ARC.flip.window && good >= ARC.flip.good
  const mean = (l: { mood: number }[]) => l.reduce((s, x) => s + x.mood, 0) / l.length
  const d = a.length >= 6 ? mean(a.slice(-3)) - mean(a.slice(0, 3)) : null
  let stage = done < shape.x ? 1 : done < shape.y ? 2 : 3
  // A stage is not entered on a heavy stretch: the plan waits a chapter, it does not push.
  if (twoHard19(history) && (done === shape.x || done === shape.y)) stage -= 1
  return { done, stage: stage as 1 | 2 | 3, flipped, complete: done >= shape.chapters, heavy: twoHard19(history), direction: d === null ? 'too-early' : d >= 1 ? 'lighter' : d <= -1 ? 'heavier' : 'steady', good, of: last.length }
}

/** Per kind of practice: how often it left the person lighter or heavy, and when it was last played. */
export function learned19(history: Played[]) {
  const by: Record<string, { good: number; hard: number; last: number; lastHard: number }> = {}
  history.forEach((x, i) => {
    const t = (by[x.type] ??= { good: 0, hard: 0, last: -1, lastHard: -1 })
    t.last = i
    if (x.mood != null && x.mood >= ARC.good) t.good++
    if (x.mood != null && x.mood <= ARC.hard) { t.hard++; t.lastHard = i }
  })
  const done = history.length
  const resting = Object.keys(by).filter((k) => by[k].hard >= ARC.restAfterHard && by[k].hard > by[k].good && done - by[k].lastHard <= ARC.restChapters)
  const anchors = Object.keys(by).filter((k) => by[k].good >= ARC.anchorAfterGood && by[k].good > by[k].hard).sort((x, y) => by[y].good - by[x].good || (x < y ? -1 : 1))
  return { by, resting, anchors }
}

export type ChapterKind = 'gentle' | 'repeat' | 'anchor' | 'new'
export interface Chapter19 { type: string; name: string; minutes: number; stage: 1 | 2 | 3; kind: ChapterKind; why: string }
export interface ChapterAsk { kick: KickId; health: Health19; minutes: number; shape: PlanShape; history: Played[]; done?: number; /** Kinds the person said are not for them, with the chapter count when they said it. */ nos?: { type: string; done: number }[] }

/** Tonight's chapter: brain v6's `chapterFor`, line for line, over the pack's lists. */
export function chapterFor19(p: ChapterAsk): Chapter19 | null {
  const history = p.history, st = flipState19(history, p.shape, p.done), L = learned19(history)
  const minutes = st.heavy ? Math.min(p.minutes, ARC.gentleMinutes) : p.minutes
  const list = kindsFor(p.kick, st.stage, minutes, p.health)
  const no = new Set((p.nos ?? []).filter((n) => st.done - n.done <= ARC.restChapters).map((n) => n.type))
  const open = list.filter((t) => !L.resting.includes(t) && !no.has(t))
  const pool = open.length ? open : list
  if (!pool.length) return null
  const out = (type: string, kind: ChapterKind, why: string): Chapter19 => { const T = P.practices[type]; return { type, name: T.name, minutes: Math.max(T.minutes[0], Math.min(T.minutes[1], minutes)), stage: st.stage, kind, why } }
  const mech = (t: string) => P.practices[t].kind
  const last = history.at(-1)
  let run = 0
  for (let i = history.length - 1; i >= 0 && history[i].type === last!.type; i--) run++
  if (st.heavy) {
    const kind = pool.find((t) => ARC.gentle.includes(mech(t)) && t !== last?.type) ?? pool.find((t) => ARC.gentle.includes(mech(t))) ?? pool[0]
    return out(kind, 'gentle', 'it has been heavy, so this one is short')
  }
  if (last && pool.includes(last.type) && run < ARC.repeat && !(last.mood != null && last.mood <= ARC.hard)) return out(last.type, 'repeat', run === 1 ? 'the same as last time, so you know how it goes' : 'once more, then something new')
  let sinceAnchor = 0
  for (let i = history.length - 1; i >= 0 && !L.anchors.includes(history[i].type); i--) sinceAnchor++
  const anchor = L.anchors.find((t) => pool.includes(t) && t !== last?.type)
  if (anchor && sinceAnchor >= ARC.anchorEvery - 1) return out(anchor, 'anchor', 'this one has left you lighter before')
  const fresh = pool.filter((t) => t !== last?.type).map((t, i) => ({ t, i })).sort((a, b) => (L.by[a.t]?.last ?? -1) - (L.by[b.t]?.last ?? -1) || a.i - b.i)
  return out(fresh[0]?.t ?? pool[0], 'new', ARC.stages[st.stage - 1].why)
}

const say = (l: Line, conds: string[]) => { const c = conds.find((x) => l.alt?.[x]); return { say: c ? l.alt![c] : l.say, s: l.s } }
/** The script as the player wants it, with the lines for this person's notes. */
export function practice19(type: string, health: Health19): Practice | null {
  const T = P.practices[type]
  if (!T) return null
  const conds = (health ?? []).map((n) => P.health[n])
  return { id: type, name: T.name, what: T.what, not: [], ask: false, paced: T.paced, once: T.once, steps: T.steps.map((l) => say(l, conds)), open: (T.moving ? P.openMoving : P.open).map((l) => say(l, conds)), close: P.close.map((l) => say(l, conds)), stop: T.stop }
}
