/**
 * Bad states, option B (U296, J402): how hard a StateFlip is, how bad the
 * person's start is, and what sets it off. Before this, every plan was the
 * sleep plan (42 chapters, the flip at chapter 40, about 71 days), because
 * `trajectory(BAD_SCORE)` was called with no speed for every StateFlip.
 *
 * Two profiles per StateFlip, keyed by its id:
 *   - StateFlipProfile: difficulty and speed. `speed` multiplies the one
 *     model's uplift per chapter. It is calibrated, not typed: for the five
 *     StateFlips below it is the slowest speed at which `trajectory(25, { speed })`
 *     reaches 85 in `medianChapters × (sleep's 42 ÷ sleep's median)` chapters,
 *     where `medianChapters` is the persona cohort's own median (flipNumbers).
 *     Sleep is the reference, so its speed is exactly 1 and its plan is
 *     unchanged. Every other StateFlip keeps speed 1 until it is signed off.
 *   - BadStateProfile: severity bands (where the person starts) and triggers
 *     (which practice leads). Triggers change the lead, never the length.
 *
 * Real repo data: medianChapters, meanChance and the chapter spread come from
 * the 1,000 v4 personas (flipNumbers), sleep's severity cut-offs from
 * severityOf. Everything else outside sleep is an assumption, flagged
 * `needsReview: true` for the business owner's or a clinician's sign-off.
 * See docs/research/bad-state-model.md.
 */
import { repetitionPlan, DEFAULT_REP_MINUTES } from './chapterRepetition'
import { trajectory } from './stateFlipFormulas'
import { flipChapterList, flipNumbers, stateFlipById } from './stateFlips'
import { BAD_SCORE, severityOf, type Layer, type Severity } from './stateFlipSleep'

export const SLEEP_ID = 'SF-PHY-01'
export const STRESS_ID = 'SF-EMO-11'
export const ANXIETY_ID = 'SF-EMO-02'
export const LOW_MOOD_ID = 'SF-EMO-01'
export const FOGGY_HEAD_ID = 'SF-MEN-04'

/** The StateFlips whose speed is calibrated: the four the simulation uses, and foggy head as a reference. */
export const CALIBRATED_IDS = [SLEEP_ID, STRESS_ID, ANXIETY_ID, LOW_MOOD_ID, FOGGY_HEAD_ID] as const

export const ASSUMPTION_SOURCE = 'persona-cohort (assumption)'

export type Difficulty = 'harder' | 'standard' | 'easier'
export const DIFFICULTY_TEXT: Record<Difficulty, string> = { harder: 'Harder', standard: 'Standard', easier: 'Easier' }

export interface StateFlipProfile {
  flip: string
  /** Multiplies the one model's uplift per chapter; 1 = sleep's curve. */
  speed: number
  difficulty: Difficulty
  /** Chapters to flip in the persona cohort: 25th percentile, median, 75th (flipNumbers), or null without a cohort. */
  chaptersRange: { p25: number; median: number; p75: number } | null
  /** The chapters the calibrated plan aims at (median × sleep's ratio), or null when not calibrated. */
  targetChapters: number | null
  /** Days to the flip at the standard pace, mild start to severe start. */
  daysRange: { mild: number; severe: number }
  meanChance: number | null
  source: string
}

export interface SeverityBand {
  id: Severity
  /** The score (0–100) a person in this band starts from. */
  start: number
  label: string
}

export interface Trigger {
  id: string
  label: string
  /** The layer whose lead it changes, and the AKP (from the plan template's lead or alternates) that leads it first. */
  layer: Layer
  lead: string
  why: string
}

export interface BadStateProfile {
  flip: string
  bands: Record<Severity, SeverityBand>
  triggers: Trigger[]
  /** Text only: how a published scale could map to the bands. */
  scale?: string
  /** True while the bands, triggers or scale are our assumption and not signed off. */
  needsReview: boolean
  source: string
}

/* ---------------------------------------------------------------- Calibration */

/** Chapters in the plan the one model builds (trajectory's steps, as buildPlan counts them). */
const flipsTo = (start: number, speed: number) => trajectory(start, { speed }).length - 1

/** Sleep's plan length and its cohort median: the ratio every other StateFlip is scaled by. */
export function sleepRatio(): { planChapters: number; median: number; ratio: number } {
  const planChapters = flipsTo(BAD_SCORE, 1)
  const median = flipNumbers(stateFlipById(SLEEP_ID)!).medianChapters
  return { planChapters, median, ratio: planChapters / median }
}

/**
 * The slowest speed (to 3 decimals) at which `trajectory(start, { speed })`
 * reaches 85 in at most `target` chapters. Chapters fall as speed rises, so a
 * bisection finds it; the result is checked to land exactly on `target`
 * where any speed can (badStates.test.ts).
 */
export function calibrateSpeed(target: number, start = BAD_SCORE): number {
  let lo = 0.2
  let hi = 5
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (flipsTo(start, mid) <= target) hi = mid
    else lo = mid
  }
  let s = Math.ceil(hi * 1000) / 1000
  while (flipsTo(start, s) > target) s = Math.round((s + 0.001) * 1000) / 1000
  return s
}

const quantile = (xs: number[], q: number) => {
  const a = xs.filter(Number.isFinite).sort((x, y) => x - y)
  if (!a.length) return NaN
  const i = (a.length - 1) * q
  const lo = Math.floor(i)
  return a[lo] + (a[Math.ceil(i)] - a[lo]) * (i - lo)
}

/** Read from the chapters the plan aims at (assumption): 35 or more harder, under 24 easier, standard between and when not calibrated. */
export const difficultyOf = (target: number | null): Difficulty => (target === null ? 'standard' : target >= 35 ? 'harder' : target < 24 ? 'easier' : 'standard')
const round1 = (n: number) => Math.round(n * 10) / 10

const PROFILE_CACHE = new Map<string, StateFlipProfile>()

/** Difficulty and speed of any StateFlip. Uncalibrated StateFlips keep speed 1 (today's behaviour). */
export function flipProfile(flip: string): StateFlipProfile {
  const hit = PROFILE_CACHE.get(flip)
  if (hit) return hit
  const sf = stateFlipById(flip)
  const calibrated = (CALIBRATED_IDS as readonly string[]).includes(flip)
  let speed = 1
  let target: number | null = null
  let chaptersRange: StateFlipProfile['chaptersRange'] = null
  let meanChance: number | null = null
  if (sf && calibrated) {
    const n = flipNumbers(sf)
    const list = flipChapterList(sf)
    chaptersRange = { p25: round1(quantile(list, 0.25)), median: n.medianChapters, p75: round1(quantile(list, 0.75)) }
    meanChance = n.meanChance
    const { planChapters, ratio } = sleepRatio()
    target = flip === SLEEP_ID ? planChapters : Math.round(n.medianChapters * ratio)
    speed = flip === SLEEP_ID ? 1 : calibrateSpeed(target)
  }
  const bands = badStateProfile(flip).bands
  const days = (start: number) => repetitionPlan({ start, minutesPerDay: DEFAULT_REP_MINUTES, sessionsPerWeek: 6, speed }, meanChance ?? 0.5).outcome.days
  const out: StateFlipProfile = {
    flip,
    speed,
    difficulty: difficultyOf(target),
    chaptersRange,
    targetChapters: target,
    daysRange: { mild: days(bands.mild.start), severe: days(bands.severe.start) },
    meanChance,
    source: calibrated ? (flip === SLEEP_ID ? 'Sleep plan and its persona cohort (the reference)' : ASSUMPTION_SOURCE) : 'Not calibrated: speed 1 until signed off',
  }
  PROFILE_CACHE.set(flip, out)
  return out
}

/* ---------------------------------------------------------------- Severity and triggers */

/**
 * Sleep's bands follow severityOf exactly: severe is under 40, moderate
 * 40–64, mild 65–84. Each band starts at a score inside its own range so a
 * person put in a band would be read back into the same band by severityOf:
 * severe at BAD_SCORE (25, the calibration person), moderate at 40 and mild at
 * 65, the first score of each range. That is why sleep's moderate start is 40
 * and not the 37 the other StateFlips use (37 would read as severe sleep).
 */
const SLEEP_BANDS: Record<Severity, SeverityBand> = {
  severe: { id: 'severe', start: BAD_SCORE, label: 'Severe: under 40 (ISI/PSQI-style cut-offs in severityOf)' },
  moderate: { id: 'moderate', start: 40, label: 'Moderate: 40–64' },
  mild: { id: 'mild', start: 65, label: 'Mild: 65–84' },
}

/** Every other StateFlip (assumption): severe 25, moderate 37, mild 55. */
const GENERIC_BANDS: Record<Severity, SeverityBand> = {
  severe: { id: 'severe', start: BAD_SCORE, label: 'Severe (assumption)' },
  moderate: { id: 'moderate', start: 37, label: 'Moderate (assumption)' },
  mild: { id: 'mild', start: 55, label: 'Mild (assumption)' },
}

const t = (id: string, label: string, layer: Layer, lead: string, why: string): Trigger => ({ id, label, layer, lead, why })

const PROFILES: Record<string, Omit<BadStateProfile, 'flip'>> = {
  [SLEEP_ID]: {
    bands: SLEEP_BANDS,
    triggers: [
      t('racing-mind', 'Racing mind at bedtime', 'habit', 'WS-TQ030', 'Paradoxical intention takes the effort out of trying to sleep, the usual CBT-I step for a busy mind.'),
      t('body-tension', 'Body tension', 'mood', 'WS-BL-02', 'Relaxation routines release the body first.'),
      t('body-clock', 'Schedule or body clock', 'skill', 'WS-HT-09', 'Sleep optimization works on regular times and light.'),
      t('environment', 'Bedroom environment', 'habit', 'WS-HT-03', 'Sleep hygiene covers light, noise and temperature.'),
    ],
    needsReview: true,
    source: 'Bands: severityOf (stateFlipSleep.ts). Triggers: assumption, from the sleep template’s leads.',
  },
  [STRESS_ID]: {
    bands: GENERIC_BANDS,
    triggers: [
      t('workload', 'Workload and deadlines', 'mood', 'WS-F11', 'A slow out-breath lowers arousal within minutes.'),
      t('body-tension', 'Tension held in the body', 'mood', 'WS-H5', 'Progressive relaxation works on the body directly.'),
      t('rumination', 'Going over things', 'habit', 'WS-LI-12', 'Letting go practice for a loop of thoughts.'),
      t('always-on', 'Never switching off', 'habit', 'WS-M2', 'Calmness practice as a daily off-switch.'),
    ],
    scale: 'PSS-10 (Perceived Stress Scale): 27–40 high → severe, 14–26 moderate, 0–13 low → mild. Assumption, needs clinical review.',
    needsReview: true,
    source: ASSUMPTION_SOURCE,
  },
  [ANXIETY_ID]: {
    bands: GENERIC_BANDS,
    triggers: [
      t('worry-spiral', 'Worry that spirals', 'mood', 'WS-H1', 'Grounding through the senses brings attention back to now.'),
      t('physical-panic', 'Racing heart, tight chest', 'mood', 'WS-F11', 'Breathing settles the body’s alarm first.'),
      t('social', 'Around other people', 'habit', 'WS-SK1', 'Grounding and centering before and after people.'),
      t('uncertainty', 'Not knowing what comes next', 'skill', 'WS-S2', 'Calm alertness: staying steady while things are open.'),
    ],
    scale: 'GAD-7: 15–21 → severe, 10–14 moderate, 5–9 mild. Assumption, needs clinical review.',
    needsReview: true,
    source: ASSUMPTION_SOURCE,
  },
  [LOW_MOOD_ID]: {
    bands: GENERIC_BANDS,
    triggers: [
      t('low-energy', 'No energy to start', 'mood', 'WS-TQ016', 'Three good things asks for almost no energy.'),
      t('self-criticism', 'Being hard on yourself', 'habit', 'WS-F27', 'Self-compassion answers the inner critic.'),
      t('withdrawal', 'Pulling away from things', 'mood', 'WS-C3-03', 'Joyful vitality brings small pleasures back.'),
      t('setback', 'After a loss or setback', 'skill', 'WS-SK3', 'Resilience building for getting back up.'),
    ],
    scale: 'PHQ-9: 20–27 severe (15–19 moderately severe) → severe, 10–14 moderate, 5–9 mild. Assumption, needs clinical review.',
    needsReview: true,
    source: ASSUMPTION_SOURCE,
  },
}

/** Severity bands and triggers of any StateFlip; without its own entry, the generic bands and no triggers. */
export function badStateProfile(flip: string): BadStateProfile {
  const p = PROFILES[flip]
  if (p) return { flip, ...p }
  return { flip, bands: GENERIC_BANDS, triggers: [], needsReview: true, source: ASSUMPTION_SOURCE }
}

export const triggerOf = (flip: string, trigger?: string | null): Trigger | undefined => (trigger ? badStateProfile(flip).triggers.find((x) => x.id === trigger) : undefined)

/**
 * Where a person starts. With no severity, BAD_SCORE (25), the calibration
 * person every plan was built for until now, so a caller that passes nothing
 * gets today's numbers (sleep: 42 chapters, the flip at 40, 71 days).
 */
export function startFor(flip: string, severity?: Severity | null): number {
  return severity ? badStateProfile(flip).bands[severity].start : BAD_SCORE
}

/** Sleep's bands read back through severityOf (pinned in the test). */
export const sleepBandsAgree = () => (Object.values(SLEEP_BANDS) as SeverityBand[]).every((b) => severityOf(b.start) === b.id)

/** Puts the trigger's lead first in its layer, keeping the rest in order. */
export function leadsWithTrigger(leads: string[], layer: Layer, trigger?: Trigger): string[] {
  if (!trigger || trigger.layer !== layer) return leads
  return [trigger.lead, ...leads.filter((id) => id !== trigger.lead)]
}
