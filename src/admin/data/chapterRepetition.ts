/**
 * Chapter repetition (A76): the dose of practice a chapter needs for an
 * effect, borrowed from how training works in fitness, martial arts and
 * sport. Research basis and every assumption: docs/research/chapter-repetition-model.md.
 *
 * It adds mechanics, not a second model. The uplift per chapter is still the
 * one model's (`upliftAt` in stateFlipFormulas, the curve `trajectory` walks);
 * the chance it works is still the StateFlip's own (flipModel / flipNumbers),
 * adjusted by costModel's adherence factor. What this file changes is how the
 * chapters are dosed and laid across days:
 *
 *   1. Dose: minutes and reps (listens) per chapter, by skill stage.
 *   2. Frequency: practice days a week (the rest are rest days).
 *   3. Progressive overload: length and difficulty rise as the score rises
 *      inside a stage.
 *   4. Spaced repetition: each practice (lead AKP) is revisited in later
 *      chapters at growing intervals (1, 3, 7, 14, 30 days).
 *   5. Deload: after DELOAD_AFTER build chapters, one lighter chapter that
 *      consolidates earlier practices.
 *   6. Skill stages (learn → practise → automate), like belts, each with a
 *      minimum time in grade.
 *   7. Minimum effective dose and plateau detection.
 *   8. Streak tolerance: a missed day does not reset progress.
 *
 * The "linear" model it is compared with is the current chapter time model
 * (chapters.ts: `timeOfPath` minutes and listens on the same score path),
 * laid out by the same scheduler at the same minutes a day and practice days
 * a week, so the comparison is like for like. Pure and deterministic.
 */
import { adherenceFactor, CHANCE_CAP, CHANCE_FLOOR, clamp, conditionFactor, STAGES, type Stage } from './costModel'
import { chapterMinutes, listensFor, PACING, startForChapters } from './chapters'
import { sleepFlip } from './flipModel'
import { sleepChapterPlan } from './sleepChapterPlan'
import { DROPOUT_SHARE, trajectory, upliftAt } from './stateFlipFormulas'
import { BAD_SCORE, GOOD_SCORE, layerAt, type Layer } from './stateFlipSleep'

/* ============================================================ Constants */

/** Every constant carries a label: research = a direct reading of a cited source; assumption = ours. */
export interface RepConstant {
  id: string
  name: string
  value: string
  label: 'research' | 'assumption'
  basis: string
}

/** Spaced-repetition intervals in days, each later gap longer (assumption; shape from Cepeda et al. 2006, 2008). */
export const INTERVALS = [1, 3, 7, 14, 30] as const
/** Build chapters before a deload chapter (assumption; fitness's 3:1 block is convention, Evans 2019). */
export const DELOAD_AFTER = 6
/** A deload chapter: share of the stage's minutes, and share of the model uplift it adds (assumption). */
export const DELOAD_MINUTES = 0.6
export const DELOAD_UPLIFT = 0.6
/** Overload: up to this many steps inside a stage, one more minute each (assumption). */
export const OVERLOAD_STEPS = 2
export const OVERLOAD_MINUTES = 1
/** Dose-response exponent: twice the minutes buys 2^0.3 ≈ 1.23× the uplift (assumption; MBSR's weak dose-response, Parsons et al. 2017, r ≈ .26). */
export const DOSE_EXPONENT = 0.3
/** A chapter that revisits earlier practices at spaced gaps adds this much more (assumption; spacing effect d ≈ 0.5, taken at a fifth). */
export const SPACING_GAIN = 0.1
/** At most this many revisits fit into one chapter (a short recap each, inside its minutes). */
export const MAX_REVISITS = 2
/** Week 1 ramp-in: the daily minutes at two thirds (assumption; progressive overload). */
export const RAMP_IN = 2 / 3
/** Re-listen gaps inside a chapter's reps: listen 2 the next day, listen 3 three days after that (Cepeda; draft rule R3). */
export const RELISTEN_GAP = [1, 3] as const
/** Minimum days in each stage before the next belt (assumption; British Judo grading intervals, Lally 2010's 18-day floor). */
export const MIN_DAYS_IN_STAGE: Record<Layer, number> = { mood: 3, habit: 10, skill: 18 }
/** Streak tolerance: missed practice days in a row that cost nothing (Lally 2010: one missed day did not matter). */
export const TOLERANCE_DAYS = 2
/** Score lost per missed practice day beyond the tolerance, never below the stage's floor (assumption). */
export const DECAY_PER_DAY = 0.5
/** Share of would-be drop-outs that deloads and streak tolerance keep (assumption; 6 in 10 failures are drop-outs in the one model). */
export const RETAINED = { deload: 0.08, tolerance: 0.07 } as const
/** Plateau: under this many points over the last PLATEAU_WINDOW chapters (assumption). */
export const PLATEAU_WINDOW = 4
export const PLATEAU_GAIN = 2
/** The longest a StateFlip may take and still count as within the dose (assumption: twice MBSR's and CBT-I's 8 weeks). */
export const MAX_DAYS = 112
export const DEFAULT_SESSIONS_PER_WEEK = 6
export const DEFAULT_REP_MINUTES = 15

export const REP_CONSTANTS: RepConstant[] = [
  { id: 'reps', name: 'Reps per chapter', value: 'learn 1, practise 2, automate 2 (3 from 75)', label: 'assumption', basis: 'The chapter time model’s listens, kept: mood moves in hours, a habit is practised the next night, a skill is consolidated before good.' },
  { id: 'frequency', name: 'Practice days a week', value: `${DEFAULT_SESSIONS_PER_WEEK} by default, 1–7`, label: 'research', basis: 'MBSR asks for 6 days a week of practice (Parsons et al. 2017).' },
  { id: 'adherence', name: 'Frequency → chance it works', value: '(days a week ÷ 3)^0.4, at most 1.1', label: 'assumption', basis: 'costModel’s adherence factor, reused unchanged; both models get it.' },
  { id: 'overload', name: 'Progressive overload', value: `+${OVERLOAD_MINUTES} min and +1 difficulty per third of a stage, up to ${OVERLOAD_STEPS} steps`, label: 'assumption', basis: 'Load rises from what the person can do now (progressive overload in strength training).' },
  { id: 'dose', name: 'Dose-response', value: `uplift × (minutes ÷ linear minutes)^${DOSE_EXPONENT}`, label: 'assumption', basis: 'More home practice goes with slightly better outcomes, r ≈ .26 (Parsons et al. 2017); no robust dose-response for distress (Strohmaier 2020). Hence a small exponent.' },
  { id: 'spacing', name: 'Spaced revisits', value: `${INTERVALS.join(', ')} days; up to ${MAX_REVISITS} per chapter; +${SPACING_GAIN * 100}% uplift`, label: 'assumption', basis: 'Spread practice beats massed practice (Cepeda et al. 2006, 400+ papers); longer gaps for longer retention (Cepeda et al. 2008). The gain is a fifth of the classroom effect size.' },
  { id: 'interleave', name: 'Revisits between other chapters', value: 'never inside the chapter the practice leads', label: 'research', basis: 'Mixed practice is retained better than blocked practice (Shea & Morgan 1979).' },
  { id: 'deload', name: 'Deload', value: `after ${DELOAD_AFTER} build chapters: ${DELOAD_MINUTES * 100}% minutes, 1 rep, ${DELOAD_UPLIFT * 100}% uplift`, label: 'assumption', basis: 'Planned lighter blocks limit fatigue (Evans 2019; NSCA 2025); no trial tests one ratio against another.' },
  { id: 'stages', name: 'Skill stages', value: `learn ≥ ${MIN_DAYS_IN_STAGE.mood} days, practise ≥ ${MIN_DAYS_IN_STAGE.habit}, automate ≥ ${MIN_DAYS_IN_STAGE.skill}`, label: 'assumption', basis: 'Grades take weeks, not days (British Judo kyu intervals); automaticity takes 18–254 days, 66 on average (Lally et al. 2010).' },
  { id: 'ramp', name: 'Ramp-in', value: 'week 1 at two thirds of the minutes a day', label: 'assumption', basis: 'Do not start a beginner at the target (progressive overload).' },
  { id: 'tolerance', name: 'Streak tolerance', value: `${TOLERANCE_DAYS} missed days in a row cost nothing; then −${DECAY_PER_DAY} a day, never below the stage`, label: 'research', basis: 'Missing one day did not affect habit formation (Lally et al. 2010). The decay after it is ours.' },
  { id: 'retention', name: 'Drop-outs kept', value: `deloads ${Math.round(RETAINED.deload * 100)}%, tolerance ${Math.round(RETAINED.tolerance * 100)}% of would-be drop-outs`, label: 'assumption', basis: 'Most failures are people stopping (the one model: 60%). A lighter week and a forgiving streak target exactly that; the size is ours until real data.' },
  { id: 'med', name: 'Minimum effective dose', value: `the fewest minutes a week that still flip within ${MAX_DAYS} days`, label: 'assumption', basis: 'Keeping a gain needs far less than building it (Spiering et al. 2021); CBT-I and MBSR both land near 8 weeks.' },
  { id: 'plateau', name: 'Plateau', value: `under ${PLATEAU_GAIN} points over ${PLATEAU_WINDOW} chapters → vary the practice`, label: 'assumption', basis: 'Long loading without variation stagnates (Evans 2019).' },
]

/* ============================================================ Stages (belts) */

export type StageId = 'learn' | 'practise' | 'automate'
export const STAGE_OF: Record<Layer, StageId> = { mood: 'learn', habit: 'practise', skill: 'automate' }
export const STAGE_NAME: Record<StageId, string> = { learn: 'Learn', practise: 'Practise', automate: 'Automate' }
const STAGE_BAND: Record<Layer, [number, number]> = { mood: [0, 45], habit: [45, 65], skill: [65, GOOD_SCORE] }
const STAGE_INDEX: Record<Layer, number> = { mood: 0, habit: 1, skill: 2 }

export interface Belt {
  belt: string
  stage: StageId | 'start' | 'flip'
  /** What earning it means. */
  means: string
}

export const BELTS: Belt[] = [
  { belt: 'White', stage: 'start', means: 'Starts: the first chapter heard.' },
  { belt: 'Yellow', stage: 'learn', means: 'Learnt: winds down before bed (step X, 45).' },
  { belt: 'Green', stage: 'practise', means: 'Practised: a regular routine most nights (step Y, 65).' },
  { belt: 'Blue', stage: 'automate', means: 'Automatic: settles back to sleep without effort (step Z, 85, the StateFlip).' },
  { belt: 'Black', stage: 'flip', means: 'Kept: still good four weeks later on a maintenance dose.' },
]

/* ============================================================ Types */

export interface RepInput {
  start: number
  minutesPerDay: number
  sessionsPerWeek: number
  stage?: Stage
  /** How fast this StateFlip moves against sleep's curve (badStates.ts); 1 = the one model unchanged. */
  speed?: number
  /** The practice (lead AKP) that leads a chapter, by stage and its position in the stage (0–1). */
  leadFor?: (layer: Layer, position: number) => { id: string; name: string }
}

export type ChapterKind = 'build' | 'deload'

export interface RepChapter {
  chapter: number
  layer: Layer
  stage: StageId
  kind: ChapterKind
  lead: { id: string; name: string }
  /** Practices revisited in this chapter (earlier leads, at spaced gaps). */
  revisits: string[]
  minutes: number
  /** Minutes the linear model gives this layer. */
  linearMinutes: number
  reps: number
  /** 0 in the first third of a stage, up to OVERLOAD_STEPS. */
  overload: number
  /** 1–9: stage × 3 + overload step + 1; a deload is one lower. */
  difficulty: number
  scoreBefore: number
  scoreAfter: number
  uplift: number
  /** uplift ÷ the one model's uplift at this score. */
  multiplier: number
  /** Day of the first listen. */
  day: number
  plateau: boolean
}

export interface RepSitting {
  chapter: number
  listen: number
  minutes: number
  kind: ChapterKind | 'hold'
}

export interface RepDay {
  day: number
  weekday: number
  rest: boolean
  cap: number
  sittings: RepSitting[]
  minutes: number
}

export interface Revisit {
  akp: string
  name: string
  /** Chapter that introduced it, then each chapter that revisits it. */
  chapters: number[]
  days: number[]
  /** Gaps in days between consecutive appearances. */
  gaps: number[]
}

export interface BeltReached {
  belt: string
  stage: StageId | 'start'
  chapter: number
  day: number
  /** Days spent in the stage this belt closes. */
  daysInStage: number
}

export interface Outcome {
  chapters: number
  aiMinutes: number
  listenMinutes: number
  days: number
  practiceDays: number
  chance: number
}

export interface RepPlan {
  input: Required<Omit<RepInput, 'leadFor'>>
  chapters: RepChapter[]
  days: RepDay[]
  revisits: Revisit[]
  deloads: number[]
  belts: BeltReached[]
  plateaus: number[]
  outcome: Outcome
}

/* ============================================================ Helpers */

/** Weekday indices (0 = Monday) that are practice days: spread across the week. */
export function practiceDays(sessionsPerWeek: number): Set<number> {
  const n = Math.max(1, Math.min(7, Math.round(sessionsPerWeek)))
  const out = new Set<number>()
  for (let k = 0; k < n; k++) out.add(Math.floor((k * 7) / n))
  return out
}

/** The StateFlip's chance at a given frequency: its own chance × the adherence factor relative to 3 a week. */
export function chanceAt(base: number, sessionsPerWeek: number): number {
  return clamp((base * adherenceFactor(sessionsPerWeek)) / adherenceFactor(3), CHANCE_FLOOR, CHANCE_CAP)
}

/** Repetition's chance: the same, plus the share of would-be drop-outs that deloads and tolerance keep, who then flip at the same rate. */
export function chanceWithRetention(chance: number, hasDeloads: boolean): number {
  const kept = (hasDeloads ? RETAINED.deload : 0) + RETAINED.tolerance
  return clamp(chance + (1 - chance) * DROPOUT_SHARE * kept * chance, CHANCE_FLOOR, CHANCE_CAP)
}

/** Chapters (indexes into scores) where the gain over the last PLATEAU_WINDOW chapters is under PLATEAU_GAIN. */
export function detectPlateaus(scores: number[], window = PLATEAU_WINDOW, minGain = PLATEAU_GAIN): number[] {
  const out: number[] = []
  for (let i = window; i < scores.length; i++) if (scores[i] - scores[i - window] < minGain && scores[i] < GOOD_SCORE) out.push(i)
  return out
}

const SLEEP_LEADS: Record<Layer, { id: string; name: string }[]> = (() => {
  const out: Record<Layer, { id: string; name: string }[]> = { mood: [], habit: [], skill: [] }
  for (const r of sleepChapterPlan()) {
    const d = r.drivers.find((x) => x.role === 'Leads')
    if (d && !out[r.layer].some((x) => x.id === d.id)) out[r.layer].push({ id: d.id, name: d.name })
  }
  return out
})()

/** Sleep's practices, in the order its chapter plan teaches them. */
export const sleepLeads = (layer: Layer, position: number) => {
  const list = SLEEP_LEADS[layer]
  return list[Math.min(list.length - 1, Math.floor(position * list.length))]
}

/** Any other StateFlip: practice slots per stage (it has no per-chapter AKP plan yet). */
export const slotLeads = (layer: Layer, position: number) => {
  const k = Math.min(2, Math.floor(position * 3)) + 1
  return { id: `${STAGE_NAME[STAGE_OF[layer]]} ${k}`, name: `${STAGE_NAME[STAGE_OF[layer]]} practice ${k}` }
}

/* ============================================================ The scheduler */

interface Due {
  s: RepSitting
  from: number
}

/**
 * One forward simulation, day by day. On each practice day: re-listens that
 * are due go first, then new chapters while they fit the day's minutes (at
 * most PACING.maxPerDay sittings). A new chapter's dose is set by the score it
 * starts from, so the score and the schedule move together.
 *
 * `linear` runs the current chapter time model through the same scheduler:
 * its minutes and listens, re-listens on consecutive days, no overload, no
 * deload, no revisits, no ramp-in, no time in grade.
 */
function simulate(input: Required<Omit<RepInput, 'leadFor'>>, leadFor: NonNullable<RepInput['leadFor']>, linear: boolean): { chapters: RepChapter[]; days: RepDay[] } {
  const { start, minutesPerDay, sessionsPerWeek, stage, speed } = input
  const active = practiceDays(sessionsPerWeek)
  const cond = conditionFactor(start)
  const u0 = STAGES[stage].uplift
  const chapters: RepChapter[] = []
  const days: RepDay[] = []
  const due: Due[] = []
  // Spaced revisits: practice id → { next day it is due, day last seen, revisits so far }.
  const lastSeen = new Map<string, { dueDay: number; lastDay: number; step: number }>()
  const stageStartDay: Record<Layer, number> = { mood: 1, habit: 0, skill: 0 }
  // The linear path has a fixed length (the one model's trajectory), so positions inside a stage are known.
  let score = start
  let buildRun = 0
  const stageCount: Record<Layer, number> = { mood: 0, habit: 0, skill: 0 }
  const stageTotal: Record<Layer, number> = { mood: 0, habit: 0, skill: 0 }
  for (const s of trajectory(start, { stage, speed }).slice(0, -1)) stageTotal[layerAt(s)] += 1

  for (let d = 1; (score < GOOD_SCORE || due.length) && d < 1500; d++) {
    const weekday = (d - 1) % 7
    const rest = !active.has(weekday)
    const cap = Math.max(3, Math.round(linear || d > 7 ? minutesPerDay : minutesPerDay * RAMP_IN))
    const day: RepDay = { day: d, weekday, rest, cap, sittings: [], minutes: 0 }
    days.push(day)
    if (rest) continue
    const fits = (m: number) => day.sittings.length < PACING.maxPerDay && day.minutes + m <= cap
    const later: Due[] = []
    for (let i = 0; i < due.length; ) {
      const q = due[i]
      if (q.from <= d && fits(q.s.minutes)) {
        day.sittings.push(q.s)
        day.minutes += q.s.minutes
        due.splice(i, 1)
        const c = chapters[q.s.chapter - 1]
        if (q.s.listen < c.reps) later.push({ s: { ...q.s, listen: q.s.listen + 1 }, from: d + (linear ? 1 : RELISTEN_GAP[Math.min(q.s.listen, RELISTEN_GAP.length - 1)]) })
      } else i++
    }
    while (score < GOOD_SCORE) {
      const layer = layerAt(score)
      const [lo, hi] = STAGE_BAND[layer]
      const lastLayer = chapters.length ? chapters[chapters.length - 1].layer : 'mood'
      if (layer !== lastLayer && !stageStartDay[layer]) stageStartDay[layer] = d
      const n = chapters.length + 1
      const linMin = Math.min(chapterMinutes(layer, n), cap)
      let kind: ChapterKind = 'build'
      let overload = 0
      let minutes = linMin
      let reps = listensFor(layer, score)
      if (!linear) {
        overload = Math.min(OVERLOAD_STEPS, Math.floor(((score - Math.max(lo, start)) / Math.max(1, hi - Math.max(lo, start))) * (OVERLOAD_STEPS + 1)))
        if (buildRun >= DELOAD_AFTER) kind = 'deload'
        minutes = n === 1 ? linMin : kind === 'deload' ? Math.max(3, Math.round(chapterMinutes(layer, n) * DELOAD_MINUTES)) : chapterMinutes(layer, n) + overload * OVERLOAD_MINUTES
        minutes = Math.min(minutes, cap)
        if (kind === 'deload') reps = 1
      }
      if (!fits(minutes)) {
        // Every practice day takes at least one sitting.
        if (day.sittings.length) break
      }
      // Time in grade: crossing into the next stage waits until the stage's minimum days are done.
      const position = stageTotal[layer] ? Math.min(0.999, stageCount[layer] / stageTotal[layer]) : 0
      const lead = kind === 'deload' && chapters.length ? chapters[chapters.length - 1 - (buildRun % Math.max(1, chapters.length))].lead : leadFor(layer, position)
      const model = upliftAt(score, u0, cond, 1) * speed
      let mult = 1
      const revisits: string[] = []
      if (!linear) {
        for (const [id, v] of [...lastSeen.entries()].sort((a, b) => a[1].dueDay - b[1].dueDay)) {
          if (revisits.length >= (kind === 'deload' ? MAX_REVISITS + 1 : MAX_REVISITS)) break
          if (id === lead.id || v.dueDay > d || v.step >= INTERVALS.length) continue
          revisits.push(id)
        }
        const dose = Math.pow(minutes / chapterMinutes(layer, n), DOSE_EXPONENT)
        mult = (kind === 'deload' ? DELOAD_UPLIFT : dose) * (1 + SPACING_GAIN * Math.min(1, revisits.length / MAX_REVISITS))
      }
      let after = Math.round(Math.min(100, score + model * mult) * 100) / 100
      const nextLayer = layerAt(after)
      if (!linear && nextLayer !== layer && d - stageStartDay[layer] + 1 < MIN_DAYS_IN_STAGE[layer]) {
        // Held at the top of the stage: the rest of the day is a consolidation re-listen, no new chapter.
        const prev = chapters[chapters.length - 1]
        if (prev && fits(prev.minutes) && !day.sittings.some((s) => s.chapter === prev.chapter)) {
          day.sittings.push({ chapter: prev.chapter, listen: 0, minutes: prev.minutes, kind: 'hold' })
          day.minutes += prev.minutes
        }
        break
      }
      after = Math.min(after, 100)
      for (const id of revisits) {
        // The next gap is the next interval, and never shorter than the gap just taken.
        const v = lastSeen.get(id)!
        const taken = d - v.lastDay
        lastSeen.set(id, { dueDay: d + Math.max(INTERVALS[Math.min(v.step + 1, INTERVALS.length - 1)], taken), lastDay: d, step: v.step + 1 })
      }
      if (!linear && !lastSeen.has(lead.id)) lastSeen.set(lead.id, { dueDay: d + INTERVALS[0], lastDay: d, step: 0 })
      const c: RepChapter = {
        chapter: n, layer, stage: STAGE_OF[layer], kind, lead, revisits, minutes, linearMinutes: linMin, reps, overload,
        difficulty: Math.max(1, STAGE_INDEX[layer] * 3 + overload + 1 - (kind === 'deload' ? 1 : 0)),
        scoreBefore: score, scoreAfter: after, uplift: Math.round((after - score) * 100) / 100, multiplier: Math.round(mult * 1000) / 1000, day: d, plateau: false,
      }
      chapters.push(c)
      stageCount[layer] += 1
      buildRun = kind === 'deload' ? 0 : buildRun + 1
      day.sittings.push({ chapter: n, listen: 1, minutes, kind })
      day.minutes += minutes
      if (reps > 1) later.push({ s: { chapter: n, listen: 2, minutes, kind }, from: d + (linear ? 1 : RELISTEN_GAP[0]) })
      score = after
      if (day.sittings.length >= PACING.maxPerDay) break
    }
    due.push(...later)
  }
  while (days.length && !days[days.length - 1].sittings.length) days.pop()
  return { chapters, days }
}

function revisitsOf(chapters: RepChapter[]): Revisit[] {
  const map = new Map<string, Revisit>()
  for (const c of chapters) {
    if (!map.has(c.lead.id)) map.set(c.lead.id, { akp: c.lead.id, name: c.lead.name, chapters: [c.chapter], days: [c.day], gaps: [] })
    for (const id of c.revisits) {
      const r = map.get(id)
      if (!r) continue
      r.gaps.push(c.day - r.days[r.days.length - 1])
      r.chapters.push(c.chapter)
      r.days.push(c.day)
    }
  }
  return [...map.values()]
}

function beltsOf(chapters: RepChapter[]): BeltReached[] {
  const out: BeltReached[] = [{ belt: 'White', stage: 'start', chapter: 1, day: 1, daysInStage: 0 }]
  let from = 1
  for (const [belt, layer] of [['Yellow', 'mood'], ['Green', 'habit'], ['Blue', 'skill']] as const) {
    const last = chapters.filter((c) => c.layer === layer).at(-1)
    if (!last) continue
    out.push({ belt, stage: STAGE_OF[layer], chapter: last.chapter, day: last.day, daysInStage: last.day - from + 1 })
    from = last.day + 1
  }
  return out
}

function outcomeOf(chapters: RepChapter[], days: RepDay[], chance: number): Outcome {
  return {
    chapters: chapters.length,
    aiMinutes: chapters.reduce((t, c) => t + c.minutes, 0),
    listenMinutes: days.reduce((t, d) => t + d.minutes, 0),
    days: days.length,
    practiceDays: days.filter((d) => d.sittings.length).length,
    chance,
  }
}

function full(input: RepInput): Required<Omit<RepInput, 'leadFor'>> {
  return {
    start: clamp(input.start, 0, GOOD_SCORE - 1),
    minutesPerDay: clamp(Math.round(input.minutesPerDay), 5, 60),
    sessionsPerWeek: clamp(Math.round(input.sessionsPerWeek), 1, 7),
    stage: input.stage ?? 1,
    speed: input.speed ?? 1,
  }
}

/** The repetition schedule for one StateFlip. `baseChance` is the StateFlip's own chance (flipModel / flipNumbers). */
export function repetitionPlan(input: RepInput, baseChance: number): RepPlan {
  const inp = full(input)
  const { chapters, days } = simulate(inp, input.leadFor ?? slotLeads, false)
  const plateaus = detectPlateaus([inp.start, ...chapters.map((c) => c.scoreAfter)])
  for (const i of plateaus) if (chapters[i - 1]) chapters[i - 1].plateau = true
  const deloads = chapters.filter((c) => c.kind === 'deload').map((c) => c.chapter)
  const chance = chanceWithRetention(chanceAt(baseChance, inp.sessionsPerWeek), deloads.length > 0)
  return { input: inp, chapters, days, revisits: revisitsOf(chapters), deloads, belts: beltsOf(chapters), plateaus, outcome: outcomeOf(chapters, days, chance) }
}

/** The current linear chapter time model, on the same scheduler, minutes a day and practice days a week. */
export function linearPlan(input: RepInput, baseChance: number): { chapters: RepChapter[]; days: RepDay[]; outcome: Outcome } {
  const inp = full(input)
  const { chapters, days } = simulate(inp, input.leadFor ?? slotLeads, true)
  return { chapters, days, outcome: outcomeOf(chapters, days, chanceAt(baseChance, inp.sessionsPerWeek)) }
}

export interface Comparison {
  linear: Outcome
  repetition: Outcome
  daysDelta: number
  chanceDelta: number
}

export function compare(input: RepInput, baseChance: number): Comparison {
  const linear = linearPlan(input, baseChance).outcome
  const repetition = repetitionPlan(input, baseChance).outcome
  return { linear, repetition, daysDelta: repetition.days - linear.days, chanceDelta: repetition.chance - linear.chance }
}

/* ============================================================ Sleep and the others */

export function sleepRepetition(minutesPerDay = DEFAULT_REP_MINUTES, sessionsPerWeek = DEFAULT_SESSIONS_PER_WEEK, stage: Stage = 1): RepPlan {
  return repetitionPlan({ start: BAD_SCORE, minutesPerDay, sessionsPerWeek, stage, leadFor: sleepLeads }, sleepFlip(stage).chance)
}

export function sleepComparison(minutesPerDay = DEFAULT_REP_MINUTES, sessionsPerWeek = DEFAULT_SESSIONS_PER_WEEK, stage: Stage = 1): Comparison {
  return compare({ start: BAD_SCORE, minutesPerDay, sessionsPerWeek, stage, leadFor: sleepLeads }, sleepFlip(stage).chance)
}

/** Default for a StateFlip without a chapter plan: its chapters to flip set the start (chapters.startForChapters), practice slots per stage. */
export function flipComparison(chapters: number, baseChance: number, minutesPerDay = DEFAULT_REP_MINUTES, sessionsPerWeek = DEFAULT_SESSIONS_PER_WEEK, stage: Stage = 1): Comparison {
  return compare({ start: startForChapters(chapters, stage), minutesPerDay, sessionsPerWeek, stage }, baseChance)
}

/* ============================================================ Minimum effective dose */

export interface Dose {
  minutesPerDay: number
  sessionsPerWeek: number
  minutesPerWeek: number
  days: number
}

/** The fewest minutes a week (then the fewest days) that still flip within MAX_DAYS. */
export function minimumEffectiveDose(start = BAD_SCORE, stage: Stage = 1, leadFor: RepInput['leadFor'] = sleepLeads): Dose | null {
  let best: Dose | null = null
  for (let s = 1; s <= 7; s++) {
    for (let m = 5; m <= 45; m += 5) {
      const p = repetitionPlan({ start, minutesPerDay: m, sessionsPerWeek: s, stage, leadFor }, 0.5)
      if (p.outcome.days > MAX_DAYS) continue
      const w = m * s
      if (!best || w < best.minutesPerWeek || (w === best.minutesPerWeek && p.outcome.days < best.days)) best = { minutesPerDay: m, sessionsPerWeek: s, minutesPerWeek: w, days: p.outcome.days }
      break
    }
  }
  return best
}

/* ============================================================ Streak tolerance */

export interface MissedResult {
  /** Score at the end of the plan after the missed days. */
  score: number
  /** The same plan without a miss. */
  planned: number
  /** Extra calendar days. */
  extraDays: number
  /** What a streak that resets to the start would leave. */
  resetScore: number
}

/**
 * What missed practice days cost. A missed day moves its sittings to the next
 * practice day (the plan shifts by one day). Up to TOLERANCE_DAYS misses in a
 * row cost no score; each one beyond costs DECAY_PER_DAY, never below the
 * floor of the stage already earned (a belt is kept).
 */
export function applyMissedDays(plan: RepPlan, missed: number[]): MissedResult {
  const planned = plan.chapters.at(-1)?.scoreAfter ?? plan.input.start
  const sorted = [...new Set(missed)].sort((a, b) => a - b)
  let decay = 0
  let run = 0
  let prev = -10
  for (const d of sorted) {
    run = d === prev + 1 ? run + 1 : 1
    prev = d
    if (run > TOLERANCE_DAYS) decay += DECAY_PER_DAY
  }
  const floor = STAGE_BAND[layerAt(Math.min(planned, GOOD_SCORE - 0.01))][0]
  return { score: Math.max(floor, planned - decay), planned, extraDays: sorted.length, resetScore: plan.input.start }
}

/* ============================================================ Coach Planner forecast */

export interface RepForecast {
  linearDays: number
  days: number
  linearChance: number
  chance: number
  deloads: number
  revisits: number
}

const FORECAST = new Map<string, RepForecast>()

/** The Coach Planner's forecast with repetition: days to flip and chance, beside the linear model, for a StateFlip's chapters to flip. */
export function repetitionForecast(chapters: number, baseChance: number, minutesPerDay = DEFAULT_REP_MINUTES, sleep = false, sessionsPerWeek = DEFAULT_SESSIONS_PER_WEEK): RepForecast {
  const key = `${chapters}:${baseChance}:${minutesPerDay}:${sleep}:${sessionsPerWeek}`
  const hit = FORECAST.get(key)
  if (hit) return hit
  const input: RepInput = sleep ? { start: BAD_SCORE, minutesPerDay, sessionsPerWeek, leadFor: sleepLeads } : { start: startForChapters(chapters), minutesPerDay, sessionsPerWeek }
  const lin = linearPlan(input, baseChance).outcome
  const rep = repetitionPlan(input, baseChance)
  const out = { linearDays: lin.days, days: rep.outcome.days, linearChance: lin.chance, chance: rep.outcome.chance, deloads: rep.deloads.length, revisits: rep.chapters.reduce((t, c) => t + c.revisits.length, 0) }
  FORECAST.set(key, out)
  return out
}

/** Revisits per practice under the default schedule, for a list of chapters with layers and leads (the Wellness simulator's plan). */
export function repeatsByLead(rows: { layer: Layer; scoreBefore: number; lead: { id: string; name: string } }[], start: number, minutesPerDay: number): Map<string, number> {
  const byLayer: Record<Layer, { id: string; name: string }[]> = { mood: [], habit: [], skill: [] }
  for (const r of rows) if (!byLayer[r.layer].some((x) => x.id === r.lead.id)) byLayer[r.layer].push(r.lead)
  const leadFor = (layer: Layer, position: number) => {
    const list = byLayer[layer].length ? byLayer[layer] : (rows[0] ? [rows[0].lead] : [slotLeads(layer, position)])
    return list[Math.min(list.length - 1, Math.floor(position * list.length))]
  }
  const plan = repetitionPlan({ start, minutesPerDay, sessionsPerWeek: DEFAULT_SESSIONS_PER_WEEK, leadFor }, 0.5)
  return new Map(plan.revisits.map((r) => [r.akp, r.gaps.length]))
}

/* ============================================================ Goals it moves */

export interface GoalNumbers {
  /** Reaches their StateFlip: the chance it works, linear (baseline) vs repetition (expected). */
  stateflip: { baseline: number; expected: number }
  /** Still in the journey on day 30, of the people who start (a model proxy for "still using after a month"). */
  d30: { baseline: number; expected: number }
}

/** Share of starters still practising on a day: drop-outs spread evenly over the journey's days (assumption). */
export function stillOnDay(day: number, chance: number, journeyDays: number, kept = 0): number {
  const dropouts = DROPOUT_SHARE * (1 - chance) * (1 - kept)
  return 1 - dropouts * Math.min(1, day / Math.max(1, journeyDays))
}

/** productGoals' CHAPTER_REPETITION_GOAL in numbers: sleep at a dose (default 15 min, 6 days a week). */
export function repetitionGoalNumbers(minutesPerDay = DEFAULT_REP_MINUTES, sessionsPerWeek = DEFAULT_SESSIONS_PER_WEEK): GoalNumbers {
  const c = sleepComparison(minutesPerDay, sessionsPerWeek)
  const kept = RETAINED.deload + RETAINED.tolerance
  return {
    stateflip: { baseline: c.linear.chance, expected: c.repetition.chance },
    d30: { baseline: stillOnDay(30, c.linear.chance, c.linear.days), expected: stillOnDay(30, c.linear.chance, c.repetition.days, kept) },
  }
}
