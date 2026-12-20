/**
 * Chapters (U170, J226): the one unit the business owner wants everything
 * counted in. A chapter is a short audio sitting (3–8 minutes) and it is, at
 * the same time:
 *   1. a step of progress towards a StateFlip (score before → after),
 *   2. a learning event: a check-in after it tells the AI which AKPs worked,
 *   3. a unit of cost (cost per chapter → cost per StateFlip → per 1,000 flips),
 *   4. a habit: one short thing to do, most days.
 *
 * This file is the data contract the admin, the app and the backend share
 * (docs/FOR-BACKEND.md, "Chapter (contract draft)"). Pure, no React. It adds
 * no model of its own: the score path is `sleepChapterPlan()` (the one model's
 * trajectory, 42 chapters from 25), the price of each media is `chapterCost()`
 * from costModel with the same Balanced preset the model uses, and chance and
 * chapters played come from `sleepFlip()` (flipModel).
 *
 * Assumptions (labelled on the page):
 *   - Minutes: chapter 1 is 3 minutes (a first taste), mood chapters 4, habit
 *     chapters 6, skill chapters 8. Mood moves in hours, so short and easy;
 *     a habit needs a practised routine; a skill needs the longest practice.
 *   - The one model prices a chapter at 10 minutes. Here each chapter is priced
 *     at its own length; `costPerFlipAt()` turns either price into a cost per
 *     StateFlip with the model's own formula, so at 10 minutes it gives the
 *     model's figure exactly (harmony.test.ts).
 *   - Video is 0: audio-first, no video in the MVP (the Change Plan).
 *   - The Coach Planner's pacing and re-planning rules (below) are ours, until
 *     real check-ins exist.
 */
import { baseAkpById } from './akps'
import { chapterCost, MEDIA, PRESETS, presetInputs, STAGES, total, type Media, type MediaCost, type Stage } from './costModel'
import { sleepFlip } from './flipModel'
import { sleepChapterPlan, type ChapterDriver } from './sleepChapterPlan'
import { trajectory } from './stateFlipFormulas'
import { stateFlips } from './stateFlips'
import { BAD_SCORE, GOOD_SCORE, layerAt, MARKERS, milestoneOf, type Layer, type MilestoneId } from './stateFlipSleep'

export const SLEEP_FLIP_ID = 'SF-PHY-01'
/** The seven hand-curated chapter plans: sleep (sleepChapterPlan.ts) plus the six curated templates in flipPlans.ts. */
export const CURATED_FLIP_IDS: readonly string[] = [SLEEP_FLIP_ID, 'SF-EMO-11', 'SF-EMO-02', 'SF-EMO-01', 'SF-REL-01', 'SF-PHY-09', 'SF-PHY-07']
/** Every StateFlip with a chapter plan naming its AKPs: all 125 StateFlips (7 hand-curated + 118 model-composed drafts awaiting wellness review in flipPlans.ts). */
export const PLANNED_FLIP_IDS: readonly string[] = stateFlips().map((f) => f.id)
const BALANCED = PRESETS.find((p) => p.id === 'balanced')!
/** The chapter length the one model prices (flipModel, stateFlipFormulas). */
export const MODEL_MINUTES = 10

/** Causal layer → the step its stretch leads to. */
export const STEP_OF: Record<Layer, MilestoneId> = { mood: 'X', habit: 'Y', skill: 'Z' }

/** Minutes of a chapter (assumption, see the header). */
export function chapterMinutes(layer: Layer, number: number): number {
  if (number === 1) return 3
  return layer === 'mood' ? 4 : layer === 'habit' ? 6 : 8
}

export const MINUTES_RULE = 'Chapter 1: 3 min (a first taste). Mood chapters 4 min (mood moves in hours: short and easy), habit chapters 6 min (a routine to practise), skill chapters 8 min (the longest practice). Assumption until real listening data.'

/** Price of one chapter of a given length, by media (Balanced preset × the stage's cost factor). */
export function mediaCostAt(minutes: number, stage: Stage = 1): MediaCost {
  const c = chapterCost(presetInputs(BALANCED, minutes))
  const f = STAGES[stage].costFactor
  const out = {} as MediaCost
  for (const m of MEDIA) out[m] = c[m] * f
  return out
}

/** The model's formula: cost per chapter × chapters played per starter ÷ chance it works. */
export function costPerFlipAt(costPerChapter: number, stage: Stage = 1): number {
  const s = sleepFlip(stage)
  return (costPerChapter * s.chaptersPlayed) / s.chance
}

export type ChapterStatus = 'draft' | 'generated' | 'played' | 'checked-in'

export interface ChapterAkp {
  id: string
  name: string
  role: string
}

export interface ChapterLayerPart {
  media: Media
  akps: ChapterAkp[]
  /** US dollars for one person, this chapter (estimate). */
  cost: number
  note?: string
}

export interface CheckInQuestion {
  id: string
  question: string
  unit: string
}

export interface Chapter {
  /** e.g. CH-SF-PHY-01-007 */
  id: string
  stateFlipId: string
  number: number
  step: MilestoneId
  causalLayer: Layer
  minutes: number
  scoreBefore: number
  scoreAfter: number
  uplift: number
  /** Share of the way from 25 to 85, 0–1. */
  progressToTarget: number
  /** The step this chapter crosses into, if any. */
  reaches: MilestoneId | null
  layers: Record<Media, ChapterLayerPart>
  totalCost: number
  /** The draft prompt the backend would send; not sent anywhere today. */
  prompt: string
  checkIn: { when: string; questions: CheckInQuestion[]; signal: string }
  status: ChapterStatus
}

const pad = (n: number) => String(n).padStart(3, '0')
export const chapterId = (flip: string, n: number) => `CH-${flip}-${pad(n)}`

const akp = (d: ChapterDriver): ChapterAkp => ({ id: d.id, name: d.name, role: d.role })

const LAYER_AIM: Record<Layer, string> = {
  mood: 'calm the evening and lower arousal before bed',
  habit: 'practise a wind-down routine and a regular bedtime',
  skill: 'build the skill of settling back to sleep without effort',
}

/** The assembled prompt (deterministic, readable). */
export function assemblePrompt(c: Pick<Chapter, 'number' | 'step' | 'causalLayer' | 'minutes' | 'scoreBefore' | 'layers'>): string {
  const names = (m: Media) => c.layers[m].akps.map((a) => `${a.name} [${a.id}]`).join('; ') || 'none'
  return [
    `DRAFT PROMPT, NOT SENT. Sleep StateFlip (${SLEEP_FLIP_ID}), chapter ${c.number}.`,
    `Goal: ${LAYER_AIM[c.causalLayer]}. Heading for step ${c.step}. The listener's sleep score is ${c.scoreBefore.toFixed(1)} of 100.`,
    `Length: ${c.minutes} minutes, spoken slowly (about 105 words a minute).`,
    `1. Script: write it around ${names('script')}.`,
    `2. Voice: read it as ${names('voice')}.`,
    `3. Music: underscore with ${names('music')}.`,
    `4. Image: one cover in the style of ${names('image')}.`,
    `5. Video: none (audio-first MVP).`,
    `Close by inviting tomorrow morning's check-in.`,
  ].join('\n')
}

const CHECK_IN_QUESTIONS: CheckInQuestion[] = MARKERS.map((m) => ({ id: m.id, question: m.question, unit: m.unit }))

let SLEEP: Chapter[] | undefined

function sleepChapters(): Chapter[] {
  if (SLEEP) return SLEEP
  SLEEP = sleepChapterPlan().map((r) => {
    const minutes = chapterMinutes(r.layer, r.chapter)
    const cost = mediaCostAt(minutes)
    const by = (role: string) => r.drivers.filter((d) => d.role === role).map(akp)
    const layers: Record<Media, ChapterLayerPart> = {
      script: { media: 'script', akps: [...by('Leads'), ...by('Supports')], cost: cost.script },
      voice: { media: 'voice', akps: by('Voice'), cost: cost.voice },
      music: { media: 'music', akps: by('Music'), cost: cost.music },
      image: { media: 'image', akps: by('Image'), cost: cost.image },
      video: { media: 'video', akps: [], cost: cost.video, note: 'Audio-first: no video in the MVP.' },
    }
    const base = { number: r.chapter, step: STEP_OF[r.layer], causalLayer: r.layer, minutes, scoreBefore: r.before, layers }
    return {
      id: chapterId(SLEEP_FLIP_ID, r.chapter),
      stateFlipId: SLEEP_FLIP_ID,
      ...base,
      scoreAfter: r.after,
      uplift: r.uplift,
      progressToTarget: r.progress,
      reaches: r.reaches,
      totalCost: total(cost),
      prompt: assemblePrompt(base),
      checkIn: { when: 'The morning after the chapter, before the next one (about 20 seconds).', questions: CHECK_IN_QUESTIONS, signal: 'Sleep score = the four answers, each out of 25. Worse, same or better than before tells the Coach Planner how to re-plan.' },
      status: 'draft' as const,
    }
  })
  return SLEEP
}

/**
 * The chapters of a StateFlip. Sleep (SF-PHY-01) in full; the other 124
 * StateFlips have a chapter count in the one model but no AKP plan per chapter
 * yet, so they return [] (the page says so).
 */
export function chaptersFor(stateFlipId: string): Chapter[] {
  return stateFlipId === SLEEP_FLIP_ID ? sleepChapters() : []
}

export interface ChapterTotals {
  chapters: number
  minutes: number
  /** One person's chapters from 25 to 85, at their own lengths. */
  oneJourney: number
  meanCostPerChapter: number
  minCost: number
  maxCost: number
  byMedia: MediaCost
  /** The one model: 10-minute chapters. */
  model: { costPerChapter: number; costPerFlip: number; chance: number; chaptersPlayed: number; medianChapters: number }
  /** The model's formula with this page's (shorter) chapters. */
  costPerFlip: number
  per1000Starters: number
  per1000Flips: number
}

export function chapterTotals(list: Chapter[] = sleepChapters(), stage: Stage = 1): ChapterTotals {
  const s = sleepFlip(stage)
  const costs = list.map((c) => c.totalCost)
  const oneJourney = costs.reduce((a, b) => a + b, 0)
  const mean = oneJourney / list.length
  const byMedia = {} as MediaCost
  for (const m of MEDIA) byMedia[m] = list.reduce((t, c) => t + c.layers[m].cost, 0)
  const costPerFlip = costPerFlipAt(mean, stage)
  return {
    chapters: list.length,
    minutes: list.reduce((t, c) => t + c.minutes, 0),
    oneJourney,
    meanCostPerChapter: mean,
    minCost: Math.min(...costs),
    maxCost: Math.max(...costs),
    byMedia,
    model: { costPerChapter: s.costPerChapter, costPerFlip: s.costPerFlip, chance: s.chance, chaptersPlayed: s.chaptersPlayed, medianChapters: s.chapters },
    costPerFlip,
    per1000Starters: mean * s.chaptersPlayed * 1000,
    per1000Flips: costPerFlip * 1000,
  }
}

/* ================================================== The Coach Planner */

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

export interface PlanInput {
  startScore: number
  minutesPerDay: number
  daysPerWeek: number
  /** Weekday indices, 0 = Monday. */
  busyDays?: number[]
  stage?: Stage
}

export type SlotKind = 'planned' | 'repeat' | 'swapped'

export interface PlanSlot {
  /** Stable key: the chapter number, or e.g. "12r" for a repeat of 12. */
  key: string
  chapter: number
  layer: Layer
  minutes: number
  kind: SlotKind
  /** Lead script AKP. */
  lead: string
}

export interface PlanDay {
  day: number
  week: number
  weekday: number
  busy: boolean
  rest: boolean
  slots: PlanSlot[]
  minutes: number
}

export interface GamePlan {
  input: Required<PlanInput>
  slots: PlanSlot[]
  days: PlanDay[]
  chapters: number
  totalMinutes: number
  activeDays: number
  calendarDays: number
  weeks: number
  cost: number
  chance: number
  /** Chapters already played (after a re-plan). */
  played: number
}

/** Pacing rules (assumption). */
export const PACING = {
  maxPerDay: 3,
  text: 'Chapters fill each planned day up to the minutes per day, at most 3 a day; a busy day gets one chapter only (the habit stays, the load drops); a rest day gets none. Days are the first N weekdays from Monday. Assumption until real check-ins.',
}

const LEADS = [...new Set(sleepChapterPlan().map((r) => r.drivers[0].id))]

function slotsFor(start: number, stage: Stage): PlanSlot[] {
  const t = trajectory(start, { stage })
  const plan = sleepChapterPlan()
  const out: PlanSlot[] = []
  for (let k = 1; k < t.length; k++) {
    const layer = layerAt(t[k - 1])
    const same = plan.find((r) => r.layer === layer && r.chapter >= k) ?? plan.filter((r) => r.layer === layer).at(-1) ?? plan[0]
    out.push({ key: String(k), chapter: k, layer, minutes: chapterMinutes(layer, k), kind: 'planned', lead: same.drivers[0].id })
  }
  return out
}

function schedule(slots: PlanSlot[], input: Required<PlanInput>): PlanDay[] {
  const days: PlanDay[] = []
  let i = 0
  const active = new Set(Array.from({ length: Math.max(1, Math.min(7, input.daysPerWeek)) }, (_, k) => k))
  for (let d = 0; i < slots.length && d < 400; d++) {
    const weekday = d % 7
    const busy = input.busyDays.includes(weekday)
    const rest = !active.has(weekday)
    const day: PlanDay = { day: d + 1, week: Math.floor(d / 7) + 1, weekday, busy, rest, slots: [], minutes: 0 }
    if (!rest) {
      const cap = input.minutesPerDay
      const max = busy ? 1 : PACING.maxPerDay
      while (i < slots.length && day.slots.length < max) {
        const m = slots[i].minutes
        // Every planned day takes at least one chapter, so a short budget (or a busy day) still moves.
        if (day.minutes + m > cap && day.slots.length > 0) break
        day.slots.push(slots[i])
        day.minutes += m
        i++
      }
    }
    days.push(day)
  }
  // Trailing empty days are not part of the plan.
  while (days.length && !days[days.length - 1].slots.length) days.pop()
  return days
}

function build(slots: PlanSlot[], input: Required<PlanInput>, played = 0): GamePlan {
  const days = schedule(slots, input)
  const totalMinutes = slots.reduce((t, s) => t + s.minutes, 0)
  const cost = slots.reduce((t, s) => t + total(mediaCostAt(s.minutes, input.stage)), 0)
  return {
    input, slots, days,
    chapters: slots.length,
    totalMinutes,
    activeDays: days.filter((d) => d.slots.length).length,
    calendarDays: days.length,
    weeks: Math.ceil(days.length / 7),
    cost,
    chance: sleepFlip(input.stage).chance,
    played,
  }
}

export function gamePlan(input: PlanInput): GamePlan {
  const full: Required<PlanInput> = {
    startScore: Math.max(0, Math.min(GOOD_SCORE - 1, input.startScore)),
    minutesPerDay: Math.max(3, input.minutesPerDay),
    daysPerWeek: Math.max(1, Math.min(7, Math.round(input.daysPerWeek))),
    busyDays: [...(input.busyDays ?? [])].sort(),
    stage: input.stage ?? 1,
  }
  return build(slotsFor(full.startScore, full.stage), full)
}

export type CheckInResult = 'worse' | 'same' | 'better'

export const REPLAN_RULES: Record<CheckInResult, string> = {
  better: 'Better → compress: skip every 5th chapter still to come (it repeated what is already working).',
  same: 'Same → swap: the next 3 chapters change their lead script AKP to the next one in the same layer; the count stays.',
  worse: 'Worse → extend: a repeat of the next chapter is added after every 4 chapters still to come.',
}

export interface Replan {
  plan: GamePlan
  rule: string
  added: string[]
  skipped: string[]
  swapped: string[]
}

/** Re-plan after the check-in that follows chapter `atChapter` (rules are an assumption). */
export function replan(plan: GamePlan, checkIn: CheckInResult, atChapter: number): Replan {
  const idx = plan.slots.findIndex((s) => s.chapter === atChapter && s.kind !== 'repeat')
  const cut = idx < 0 ? plan.slots.length : idx + 1
  const done = plan.slots.slice(0, cut)
  const rest = plan.slots.slice(cut).map((s) => ({ ...s }))
  const added: string[] = []
  const skipped: string[] = []
  const swapped: string[] = []
  let next: PlanSlot[] = rest
  if (checkIn === 'better') {
    next = rest.filter((s, i) => {
      const skip = (i + 1) % 5 === 0
      if (skip) skipped.push(s.key)
      return !skip
    })
  } else if (checkIn === 'same') {
    next = rest.map((s, i) => {
      if (i >= 3) return s
      swapped.push(s.key)
      const k = LEADS.indexOf(s.lead)
      return { ...s, kind: 'swapped' as const, lead: LEADS[(k + 1) % LEADS.length] }
    })
  } else {
    next = []
    rest.forEach((s, i) => {
      next.push(s)
      if (i % 4 === 0) {
        const r: PlanSlot = { ...s, key: `${s.chapter}r`, kind: 'repeat' }
        added.push(r.key)
        next.push(r)
      }
    })
  }
  return { plan: build([...done, ...next], plan.input, done.length), rule: REPLAN_RULES[checkIn], added, skipped, swapped }
}

/* ================================================== Time (U182) */

/**
 * Listens per chapter (assumption, labelled on the page). The business owner
 * asked how many times to listen to each chapter. Ours, by causal layer, the
 * same layers that set the minutes:
 *   - mood 1: mood moves in hours, one listen lands it; a repeat adds little.
 *   - habit 2: the second listen is the next night, when the routine is
 *     practised again rather than heard for the first time.
 *   - skill 2, and 3 from a score of 75: a skill is learnt by repetition, and
 *     the last stretch before good is where a slipped skill costs most, so it
 *     gets one more consolidation listen.
 * Re-listens make no new content: they cost listening time, not AI time.
 */
export const CONSOLIDATE_FROM = 75
export const LISTENS_RULE = `Mood chapters: 1 listen (mood moves in hours). Habit chapters: 2, the second the next night (a routine is practised, not heard once). Skill chapters: 2, and 3 from a score of ${CONSOLIDATE_FROM} (consolidation before good). A re-listen makes no new content. Assumption until real listening data.`

export function listensFor(layer: Layer, scoreBefore: number): number {
  if (layer === 'mood') return 1
  if (layer === 'habit') return 2
  return scoreBefore >= CONSOLIDATE_FROM ? 3 : 2
}

/** Listening minutes a day the plan assumes unless the person says otherwise (the business owner's mock-up: 150 min over 10 days). */
export const DEFAULT_MINUTES_PER_DAY = 15
export const PACE_RULE = `Days: each day takes listens up to the minutes a day (default ${DEFAULT_MINUTES_PER_DAY}), at most ${PACING.maxPerDay} sittings, always at least one; re-listens that are due go first, and a re-listen is always on a later day than the listen before it (habit: the next night). Days = the days that schedule needs.`

export interface TimeChapter {
  chapter: number
  layer: Layer
  scoreBefore: number
  scoreAfter: number
  minutes: number
  listens: number
  /** minutes × listens */
  listenMinutes: number
}

export interface Sitting {
  chapter: number
  /** 1 = first listen. */
  listen: number
  layer: Layer
  minutes: number
}

export interface TimeDay {
  day: number
  sittings: Sitting[]
  minutes: number
}

type LayerTime = { chapters: number; aiMinutes: number; listens: number; totalMinutes: number }

export interface FlipTime {
  chapters: number
  /** Σ minutes: content the AI makes, once per chapter. */
  aiMinutes: number
  /** Σ listens. */
  listens: number
  /** Σ minutes × listens: listening time for one person. */
  totalMinutes: number
  minutesPerDay: number
  days: number
  start: number
  rows: TimeChapter[]
  schedule: TimeDay[]
  byLayer: Record<Layer, LayerTime>
}

/** Lay listens across days (see PACE_RULE). Pure. */
export function scheduleListens(rows: TimeChapter[], minutesPerDay: number = DEFAULT_MINUTES_PER_DAY): TimeDay[] {
  const cap = Math.max(3, minutesPerDay)
  const listensOf = new Map(rows.map((r) => [r.chapter, r.listens]))
  const due: { s: Sitting; from: number }[] = []
  const days: TimeDay[] = []
  let next = 0
  for (let d = 1; (next < rows.length || due.length) && d < 2000; d++) {
    const day: TimeDay = { day: d, sittings: [], minutes: 0 }
    const fits = (m: number) => day.sittings.length < PACING.maxPerDay && (day.minutes + m <= cap || day.sittings.length === 0)
    const later: { s: Sitting; from: number }[] = []
    // Re-listens that are due first (they keep the habit), then the next new chapter.
    for (let i = 0; i < due.length; ) {
      const q = due[i]
      if (q.from <= d && fits(q.s.minutes)) {
        day.sittings.push(q.s)
        day.minutes += q.s.minutes
        due.splice(i, 1)
        if (q.s.listen < (listensOf.get(q.s.chapter) ?? 1)) later.push({ s: { ...q.s, listen: q.s.listen + 1 }, from: d + 1 })
      } else i++
    }
    while (next < rows.length && fits(rows[next].minutes)) {
      const r = rows[next]
      const s: Sitting = { chapter: r.chapter, listen: 1, layer: r.layer, minutes: r.minutes }
      day.sittings.push(s)
      day.minutes += s.minutes
      if (r.listens > 1) later.push({ s: { ...s, listen: 2 }, from: d + 1 })
      next++
    }
    due.push(...later)
    days.push(day)
  }
  return days
}

function summed(rows: TimeChapter[], start: number, minutesPerDay: number): FlipTime {
  const z = (): LayerTime => ({ chapters: 0, aiMinutes: 0, listens: 0, totalMinutes: 0 })
  const byLayer: Record<Layer, LayerTime> = { mood: z(), habit: z(), skill: z() }
  for (const r of rows) {
    const b = byLayer[r.layer]
    b.chapters += 1
    b.aiMinutes += r.minutes
    b.listens += r.listens
    b.totalMinutes += r.listenMinutes
  }
  const schedule = rows.length ? scheduleListens(rows, minutesPerDay) : []
  return {
    chapters: rows.length,
    aiMinutes: rows.reduce((t, r) => t + r.minutes, 0),
    listens: rows.reduce((t, r) => t + r.listens, 0),
    totalMinutes: rows.reduce((t, r) => t + r.listenMinutes, 0),
    minutesPerDay,
    days: schedule.length,
    start,
    rows,
    schedule,
    byLayer,
  }
}

/** Time for a score path (index 0 = the start), chapters numbered from `first`. */
export function timeOfPath(path: number[], minutesPerDay: number = DEFAULT_MINUTES_PER_DAY, first = 1): FlipTime {
  const rows: TimeChapter[] = path.slice(1).map((after, i) => {
    const before = path[i]
    const layer = layerAt(before)
    const chapter = first + i
    const minutes = chapterMinutes(layer, chapter)
    const listens = listensFor(layer, before)
    return { chapter, layer, scoreBefore: before, scoreAfter: after, minutes, listens, listenMinutes: minutes * listens }
  })
  return summed(rows, path[0], minutesPerDay)
}

/** Sleep in full: the 42-chapter plan from the worst start (25). */
export function sleepTime(minutesPerDay: number = DEFAULT_MINUTES_PER_DAY): FlipTime {
  return timeOfPath([BAD_SCORE, ...sleepChapterPlan().map((r) => r.after)], minutesPerDay)
}

const START_CACHE = new Map<string, number>()

/**
 * The start score whose model path takes `chapters` chapters to good (the
 * closest, searched in half points; the higher start on a tie). This is how a
 * StateFlip with only a chapter count in the model gets a score path, and so
 * a causal layer per chapter.
 */
export function startForChapters(chapters: number, stage: Stage = 1): number {
  const n = Math.max(1, Math.round(chapters))
  const key = `${n}:${stage}`
  const hit = START_CACHE.get(key)
  if (hit !== undefined) return hit
  let best = BAD_SCORE
  let gap = Infinity
  for (let s = 0; s < GOOD_SCORE; s += 0.5) {
    const g = Math.abs(trajectory(s, { stage }).length - 1 - n)
    if (g <= gap) {
      gap = g
      best = s
    }
  }
  START_CACHE.set(key, best)
  return best
}

/**
 * Model estimate for any StateFlip from its chapters to flip (the middle
 * person's, stateFlips.flipNumbers): the model's path of that length, then the
 * same per-layer minutes, listens and pace as sleep.
 */
export function flipTime(chapters: number, minutesPerDay: number = DEFAULT_MINUTES_PER_DAY, stage: Stage = 1): FlipTime {
  return timeOfPath(trajectory(startForChapters(chapters, stage), { stage }), minutesPerDay)
}

/* ------------------------------------------- Predictions vs actuals (U182) */

/** How a daily check-in moves the score, relative to the model's uplift (assumption). Faces 1–5, worst first. */
export const FEELING_FACTOR = [0.3, 0.65, 1, 1.2, 1.4] as const
export const NOT_HELPED_FACTOR = 0.5
/** Chapters of evidence at which the measured pace counts half (assumption). */
export const PACE_SHRINK = 6
export const ACTUALS_RULE = `Actual uplift of a chapter = the model’s uplift × the face (${FEELING_FACTOR.join(', ')}, worst to best) × ${NOT_HELPED_FACTOR} if the session did not help. Your pace = actual progress ÷ predicted progress so far, shrunk towards 1 while there are few chapters (× done ÷ (done + 6)) and kept within 0.6–1.5. Behind (under 0.9): the rest is re-planned with the model at your pace and the next chapter gets one more listen. Ahead (over 1.1): re-planned at your pace, so it is shorter. In between: the plan holds. Assumption until real check-ins.`

export interface PlanCheckIn {
  feeling: number
  helped: boolean
}

export interface PlanPoint {
  chapter: number
  /** The first prediction's score after this chapter (85 once it is reached). */
  predicted: number
  actual?: number
}

export interface LivePlan {
  /** The plan as first predicted. */
  original: FlipTime
  /** The plan now: chapters done + the re-planned rest. */
  now: FlipTime
  chaptersDone: number
  predicted: number
  actual: number
  /** actual progress ÷ predicted progress; 1 before any check-in. */
  pace: number
  status: CheckInResult | 'new'
  rule: string
  points: PlanPoint[]
  daysLeft: number
  chaptersLeft: number
  extraListens: number
}

/**
 * The plan after a run of daily check-ins: check-in i follows day i of the
 * plan and covers the chapters that day started. The re-planned rest is the
 * model's own trajectory from the actual score with its `speed` option set to
 * the person's pace, so there is still one model.
 */
export function livePlan(chapters: number, checkIns: PlanCheckIn[], opts: { minutesPerDay?: number; stage?: Stage; sleep?: boolean } = {}): LivePlan {
  const minutesPerDay = opts.minutesPerDay ?? DEFAULT_MINUTES_PER_DAY
  const stage = opts.stage ?? 1
  const original = opts.sleep ? sleepTime(minutesPerDay) : flipTime(chapters, minutesPerDay, stage)
  const path = [original.start, ...original.rows.map((r) => r.scoreAfter)]
  let done = 0
  let actual = original.start
  const actuals: number[] = [original.start]
  for (let i = 0; i < checkIns.length && done < original.chapters; i++) {
    const firsts = Math.max(1, original.schedule[i]?.sittings.filter((s) => s.listen === 1).length ?? 1)
    const c = checkIns[i]
    const f = FEELING_FACTOR[Math.max(1, Math.min(5, Math.round(c.feeling))) - 1] * (c.helped ? 1 : NOT_HELPED_FACTOR)
    for (let k = 0; k < firsts && done < original.chapters; k++) {
      actual = Math.min(100, actual + (path[done + 1] - path[done]) * f)
      done++
      actuals.push(Math.round(actual * 10) / 10)
    }
  }
  const predicted = path[done]
  // Few chapters say little: the measured pace is shrunk towards 1 by done ÷ (done + 6), then kept within 0.6–1.5 (assumption).
  const raw = done ? (actual - original.start) / Math.max(0.01, predicted - original.start) : 1
  const pace = Math.max(0.6, Math.min(1.5, 1 + (raw - 1) * (done / (done + PACE_SHRINK))))
  const status: LivePlan['status'] = !checkIns.length ? 'new' : pace < 0.9 ? 'worse' : pace > 1.1 ? 'better' : 'same'
  let now = original
  let extraListens = 0
  if ((status === 'worse' || status === 'better') && done < original.chapters) {
    const rest = actual >= GOOD_SCORE ? [actual] : trajectory(actual, { stage, speed: pace })
    const restRows = timeOfPath(rest, minutesPerDay, done + 1).rows
    if (status === 'worse' && restRows.length) {
      const r = restRows[0]
      restRows[0] = { ...r, listens: r.listens + 1, listenMinutes: r.minutes * (r.listens + 1) }
      extraListens = 1
    }
    now = summed([...original.rows.slice(0, done), ...restRows], original.start, minutesPerDay)
  }
  const len = Math.max(original.chapters, now.chapters)
  const points: PlanPoint[] = Array.from({ length: len + 1 }, (_, i) => ({ chapter: i, predicted: path[Math.min(i, path.length - 1)], actual: actuals[i] }))
  const left = now.rows.slice(done)
  const rule =
    status === 'new'
      ? 'Predicted by Aurelia’s model; updates with your check-ins.'
      : status === 'worse'
        ? `Behind the prediction (pace ×${pace.toFixed(2)}): the rest is re-planned at your pace and chapter ${done + 1} gets one more listen.`
        : status === 'better'
          ? `Ahead of the prediction (pace ×${pace.toFixed(2)}): the rest is re-planned at your pace, so it is shorter.`
          : `On track (pace ×${pace.toFixed(2)}): the plan holds.`
  return { original, now, chaptersDone: done, predicted, actual: Math.round(actual * 10) / 10, pace, status, rule, points, daysLeft: left.length ? scheduleListens(left, minutesPerDay).length : 0, chaptersLeft: left.length, extraListens }
}

/** Plain label for an AKP id (for the planner's swap list). */
export const akpName = (id: string) => baseAkpById(id)?.name ?? id

/** Milestone of a score, re-exported for the page. */
export { milestoneOf, BAD_SCORE, GOOD_SCORE }
