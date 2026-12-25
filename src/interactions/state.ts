import { z } from 'zod'
import { readJourney, setReminder, type CheckIn } from '../lib/journey'
import { readJson, readString, removeKey, writeJson, writeString } from '../lib/storage'
import { flipName, kickFlip, type KickFlip, type KickId } from '../v15/kickstart'
import { readRecentChats } from '../v13/recentChats'
import { dayIndex } from '../v15/milestones'
import { readV15, readV15Journey, writeV15 } from '../v15/store'
import { practiceFor, twoHard, type Health, type PracticeId } from '../v18/practice'
import { markRisk, readHealth, readPlays, riskToday, writeHealth } from '../v18/store'
import { tonight19 } from '../v19/tonight'
import { lineOn } from '../versions/inherits'
import { readVersion } from '../versions/versions'

/**
 * J502: what the chat's interactions know and keep. Everything is in this browser; nothing here sends anything.
 * Cards read `Ctx` and write through `Keep`, so the admin page can run the same cards on example data without
 * touching what a real person saved (`previewWorld`).
 */
export interface Worry { id: string; text: string; step: string; day: number; seen: boolean }
export interface Kept { at: number; text: string }
export interface Things { night: { lines: string[]; inBed: boolean } | null; worries: Worry[]; kept: Kept[]; reminder: string | null }

const KEY = 'aurelia.chat.things'
const EMPTY: Things = { night: null, worries: [], kept: [], reminder: null }
const schema = z.object({
  night: z.object({ lines: z.array(z.string().max(200)).max(6), inBed: z.boolean() }).nullable(),
  worries: z.array(z.object({ id: z.string(), text: z.string().max(200), step: z.string().max(200), day: z.number(), seen: z.boolean() })),
  kept: z.array(z.object({ at: z.number(), text: z.string().max(300) })),
  reminder: z.string().nullable(),
})
export const readThings = (): Things => readJson(KEY, schema, EMPTY)

export interface Plan { kick: KickId; name: string; flip: KickFlip; minutes: number; done: number; practice: PracticeId; startedAt: number; /** v20: the chapter the brain picks for tonight, so the chat names what Today plays. */ tonight?: { name: string; what: string; minutes: number } }
export interface Ctx {
  now: number
  plan: Plan | null
  /** The check-ins are a review sample or the admin page's: every document made from them says so on the page. */
  example: boolean
  checkIns: CheckIn[]
  health: Health
  things: Things
  risk: boolean
  /** How much else is kept, for "what do you know about me". */
  other: { chats: number; daily: boolean; first: boolean }
}

export interface Keep {
  things: (next: Things) => void
  reminder: (time: string) => void
  minutes: (m: number) => void
  health: (h: Health) => void
  risk: () => void
  /** Forget one thing; returns how to bring it back. */
  forget: (what: Forget) => () => void
}
export type Forget = 'chats' | 'daily' | 'first' | 'plan' | 'health' | 'night' | 'worries' | 'kept' | 'reminder' | 'all'
export interface World { ctx: Ctx; keep: Keep; preview: boolean }

/** Where each thing lives. The onboarding answers are the app's first questions; "all" includes them. */
const KEYS: Partial<Record<Forget, string[]>> = {
  plan: ['aurelia.v15.flip', 'aurelia.journey', 'aurelia.v18.plays', 'aurelia.v18.open'],
  health: ['aurelia.v18.health', 'aurelia.v16.health', 'aurelia.v10.conditions'],
  chats: ['aurelia.v13.recentChats'],
  daily: ['aurelia.daily', 'aurelia.v10.checkins'],
  first: ['aurelia.onboarding', 'aurelia.v10.flip', 'aurelia.v10.pacing', 'aurelia.planner'],
}
KEYS.all = [...Object.values(KEYS).flat(), KEY, 'aurelia.v18.risk']

/** After "forget my chats" the open one must not be written back a second later. Until the app is opened again. */
let chatsOff = false
export const keepsChats = () => !chatsOff

/** On v20 the plan's chapters come from the brain; older versions keep v18's eight. */
function tonightOf(flip: KickFlip, checkIns: CheckIn[], done: number, minutes: number): Plan['tonight'] {
  if (!lineOn(readVersion(), 20)) return undefined
  const t = tonight19(flip, checkIns, done, minutes)
  return t ? { name: t.practice.name, what: t.practice.what, minutes: t.chapter.minutes } : undefined
}

export function readCtx(now = Date.now()): Ctx {
  const j = readV15Journey()
  const checkIns = j?.checkIns ?? []
  const health = readHealth()
  const done = checkIns.length + readPlays().length
  return {
    now,
    example: !!j?.record.example,
    checkIns,
    health,
    things: { ...readThings(), reminder: readThings().reminder ?? readJourney()?.reminder ?? null },
    risk: riskToday(now),
    other: { chats: readRecentChats().length, daily: readString('aurelia.daily') !== null, first: readString('aurelia.onboarding') !== null },
    plan: j ? { kick: j.flip.id, name: flipName(j.flip), flip: j.flip, minutes: j.record.minutes, done, practice: practiceFor(j.flip.id, done, health, twoHard(checkIns)).id, startedAt: j.record.startedAt, tonight: tonightOf(j.flip, checkIns, done, j.record.minutes) } : null,
  }
}

const realKeep: Keep = {
  things: (next) => void writeJson(KEY, next),
  reminder: (time) => {
    writeJson(KEY, { ...readThings(), reminder: time })
    setReminder(time)
  },
  minutes: (m) => {
    const r = readV15()
    if (r) writeV15({ ...r, minutes: m })
  },
  health: (h) => void writeHealth(h),
  risk: () => void markRisk(),
  forget: (what) => {
    const keys = KEYS[what] ?? [KEY]
    const before = keys.map((k) => [k, readString(k)] as const)
    const off = chatsOff
    if (what === 'chats' || what === 'all') chatsOff = true
    if (KEYS[what]) keys.forEach((k) => removeKey(k))
    else {
      const t = readThings()
      writeJson(KEY, { ...t, [what]: what === 'worries' || what === 'kept' ? [] : null })
    }
    return () => {
      chatsOff = off
      before.forEach(([k, v]) => (v === null ? removeKey(k) : writeString(k, v)))
    }
  },
}
/** Read afresh each time: another card may have changed the minutes since. */
export const realWorld: World = { get ctx() { return readCtx() }, keep: realKeep, preview: false }

/** The worry that comes back today: put down on an earlier day, not yet shown again. Once, then never by itself. */
export const returning = (t: Things, now: number): Worry | null => t.worries.find((w) => !w.seen && dayIndex(now) > w.day) ?? null

/* --------------------------------------------------------------- the admin page's example person */
const DAY = 86_400_000
export function previewWorld(over: Partial<Ctx> = {}, now = Date.now()): World {
  const flip = kickFlip('sleep')!
  const moods = [2, 3, 2, 3, 4, 4]
  const notes: Record<number, string> = { 0: 'Awake at three again.', 4: 'Fell asleep before the end.' }
  const checkIns: CheckIn[] = moods.map((mood, i) => ({ at: now - (moods.length - i) * DAY, mood, ...(notes[i] ? { note: notes[i] } : {}) }))
  const ctx: Ctx = {
    now, example: true, checkIns, health: [], risk: false, other: { chats: 1, daily: false, first: true },
    things: { night: null, worries: [], kept: [{ at: now - 2 * DAY, text: 'The room was cold and that helped.' }], reminder: '21:30' },
    plan: { kick: 'sleep', name: flipName(flip), flip, minutes: 10, done: moods.length, practice: practiceFor('sleep', moods.length, []).id, startedAt: now - 7 * DAY },
    ...over,
  }
  const world: World = {
    ctx, preview: true,
    keep: {
      things: (n) => void (world.ctx = { ...world.ctx, things: n }),
      reminder: (time) => void (world.ctx = { ...world.ctx, things: { ...world.ctx.things, reminder: time } }),
      minutes: (m) => void (world.ctx = { ...world.ctx, plan: world.ctx.plan && { ...world.ctx.plan, minutes: m } }),
      health: (h) => void (world.ctx = { ...world.ctx, health: h }),
      risk: () => {},
      forget: () => {
        const before = world.ctx
        return () => void (world.ctx = before)
      },
    },
  }
  return world
}
