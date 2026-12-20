/**
 * The AI brain's plan for a bad state (option B, U296): one call that turns
 * `{ flipId, severity, trigger }` into the numbers a screen, the simulation
 * or a persona needs: chapters in the plan, the chapter of the flip, days at
 * the standard pace, the stage split (mood / habit / skill, from the 45 and 65
 * cut-offs), the deloads (every DELOAD_AFTER build chapters) and the leading
 * practices per layer. Pure and cached per input.
 *
 * With no severity and no trigger, sleep is exactly what it always was
 * (sleepRepetition: 42 chapters, the flip at chapter 40, 71 days); the other
 * StateFlips now move at their own calibrated speed (badStates.ts).
 */
import { akp3ByLegacy } from './akp3/akp3'
import { baseAkpById } from './akps'
import { badStateProfile, flipProfile, startFor, triggerOf, type Difficulty, type Trigger } from './badStates'
import { DEFAULT_REP_MINUTES, DEFAULT_SESSIONS_PER_WEEK, repetitionPlan, sleepLeads, sleepRepetition, type RepPlan } from './chapterRepetition'
import { SLEEP_FLIP_ID } from './chapters'
import { sleepFlip } from './flipModel'
import { flipChapterPlan, type BadStateInput } from './flipPlans'
import { pacingPlan } from './pacing'
import type { PlannedChapter } from './sleepChapterPlan'
import type { Layer, Severity } from './stateFlipSleep'

export interface BadStateRequest extends BadStateInput { flipId: string }

export interface BadStatePlan {
  flipId: string
  severity: Severity | null
  trigger: Trigger | null
  start: number
  speed: number
  difficulty: Difficulty
  /** Chapters in the chapter plan (the one model's path to 85). */
  chapters: number
  /** The chapter of the flip on the repetition schedule (its last skill chapter). */
  flipChapter: number
  /** Days to the flip at the standard pace. */
  days: number
  /** Chapters per layer on the plan: mood until 45, habit until 65, skill until 85. */
  stages: Record<Layer, number>
  deloads: number[]
  /** The practices that lead each layer, in order (a trigger puts its lead first). */
  leads: Record<Layer, { id: string; name: string }[]>
  chance: number
  needsReview: boolean
  plan: PlannedChapter[]
  repetition: RepPlan
}

const LAYERS: Layer[] = ['mood', 'habit', 'skill']
const nameOf = (id: string) => akp3ByLegacy(id)?.name ?? baseAkpById(id)?.name ?? id
const CACHE = new Map<string, BadStatePlan>()

/** The repetition schedule for a StateFlip and a bad state (sleep keeps its own leads and chance). */
export function badStateRepetition(flipId: string, bad: BadStateInput = {}): RepPlan {
  const start = startFor(flipId, bad.severity)
  if (flipId === SLEEP_FLIP_ID) {
    if (!bad.severity) return sleepRepetition()
    return repetitionPlan({ start, minutesPerDay: DEFAULT_REP_MINUTES, sessionsPerWeek: DEFAULT_SESSIONS_PER_WEEK, leadFor: sleepLeads }, sleepFlip(1).chance)
  }
  const p = flipProfile(flipId)
  return pacingPlan({ mode: 'standard', start, speed: p.speed }, p.meanChance ?? 0.5).plan
}

/** The plan for `{ flipId, severity, trigger }`; severity and trigger are optional. */
export function planForBadState(req: BadStateRequest): BadStatePlan {
  const trigger = triggerOf(req.flipId, req.trigger) ?? null
  const severity = req.severity ?? null
  const key = `${req.flipId}|${severity ?? ''}|${trigger?.id ?? ''}`
  const hit = CACHE.get(key)
  if (hit) return hit
  const bad = { severity, trigger: trigger?.id ?? null }
  const plan = flipChapterPlan(req.flipId, bad)
  const rep = badStateRepetition(req.flipId, bad)
  const profile = flipProfile(req.flipId)
  const leadIds = (layer: Layer) => [...new Set(plan.filter((r) => r.layer === layer).map((r) => r.drivers.find((d) => d.role === 'Leads')?.id).filter((x): x is string => !!x))]
  const out: BadStatePlan = {
    flipId: req.flipId,
    severity,
    trigger,
    start: startFor(req.flipId, severity),
    speed: profile.speed,
    difficulty: profile.difficulty,
    chapters: plan.length,
    flipChapter: rep.belts.find((b) => b.belt === 'Blue')?.chapter ?? rep.chapters.length,
    days: rep.outcome.days,
    stages: Object.fromEntries(LAYERS.map((l) => [l, plan.filter((r) => r.layer === l).length])) as Record<Layer, number>,
    deloads: rep.deloads,
    leads: Object.fromEntries(LAYERS.map((l) => [l, leadIds(l).map((id) => ({ id, name: nameOf(id) }))])) as BadStatePlan['leads'],
    chance: rep.outcome.chance,
    needsReview: badStateProfile(req.flipId).needsReview || profile.source !== 'Sleep plan and its persona cohort (the reference)',
    plan,
    repetition: rep,
  }
  CACHE.set(key, out)
  return out
}
