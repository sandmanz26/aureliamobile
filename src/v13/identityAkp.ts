import { readDaily, type DailyEntry } from '../lib/dailyCheckIn'
import { readJourney, type Journey } from '../lib/journey'
import { onboardingAnswers, type Onboarding, type Sound } from '../lib/onboarding'
import { CURRENT_USER } from '../lib/people'

/**
 * Design v13 Identity AKP personalization hints (lightweight, zero brain imports).
 *
 * Reads the signed-in member's live signals across four Identity AKP dimensions:
 *   - ID-G01 Wellness Outcomes (primary goal from journey / onboarding)
 *   - ID-G02 Emotional State Profile (latest daily check-in mood)
 *   - ID-G04 Regulatory Strategies (preferred sound modality)
 *   - ID-G07 Preference Profiles (chronotype / time of day + session length)
 *
 * Keeps raw AKP codes semantic/internal (`akpCodes`) and surfaces only warm,
 * restrained human copy ("Not too much, just a hint- detail").
 */
export type V13DayPart = 'morning' | 'afternoon' | 'evening' | 'late-night'

export interface IdentityAkpInput {
  userName?: string
  now?: Date
  onboarding?: Onboarding | null
  journey?: Journey | null
  daily?: DailyEntry[]
}

export interface IdentityAkpHints {
  firstName: string
  dayPart: V13DayPart
  /** Quiet one-line whisper above the Create hero headline. */
  heroHint: string
  /** Small personalized heading for the suggestions shelf (e.g. "Adam, your evening suggestions"). */
  suggestionsTitle: string
  /** Restrained one-line Identity AKP detail beneath the heading. */
  suggestionsCue: string
  /** Internal Identity AKP dimension codes active for this hint (never rendered in copy). */
  akpCodes: readonly string[]
}

const GOAL_PHRASE: Record<string, { noun: string; tuned: string }> = {
  sleep: { noun: 'wind-down', tuned: 'better sleep' },
  calm: { noun: 'calm', tuned: 'steady calm' },
  clarity: { noun: 'clarity', tuned: 'a clearer mind' },
  focus: { noun: 'focus', tuned: 'deep focus' },
  regulate: { noun: 'grounding', tuned: 'nervous system balance' },
  energy: { noun: 'lift', tuned: 'gentle energy' },
}

const SOUND_PHRASE: Record<Sound, string> = {
  nature: 'nature sounds',
  music: 'soft music',
  frequencies: 'gentle frequencies',
  silence: 'quiet space',
}

export function v13DayPart(now = new Date()): V13DayPart {
  const h = now.getHours()
  if (h >= 5 && h < 12) return 'morning'
  if (h >= 12 && h < 17) return 'afternoon'
  if (h >= 17 && h < 22) return 'evening'
  return 'late-night'
}

export function resolveIdentityAkpHints(input: IdentityAkpInput = {}): IdentityAkpHints {
  const fullName = input.userName ?? CURRENT_USER
  const firstName = fullName.trim().split(/\s+/)[0] ?? ''
  const part = v13DayPart(input.now)
  const onboarding = input.onboarding !== undefined ? input.onboarding : onboardingAnswers()
  const journey = input.journey !== undefined ? input.journey : readJourney()
  const daily = input.daily !== undefined ? input.daily : readDaily()

  const goal = journey?.goal ?? onboarding?.goal ?? null
  const latestMood = daily.length ? daily[daily.length - 1]?.mood ?? null : null
  const preferredSound = onboarding?.sounds?.[0] ?? null
  const preferredLength = onboarding?.length ?? null

  const akpCodes: string[] = ['ID-G07']
  if (goal) akpCodes.push('ID-G01')
  if (latestMood !== null) akpCodes.push('ID-G02')
  if (preferredSound) akpCodes.push('ID-G04')

  const dayLabel =
    part === 'morning'
      ? 'morning'
      : part === 'afternoon'
        ? 'afternoon'
        : part === 'evening'
          ? 'evening'
          : 'late-night'

  const suggestionsTitle = firstName
    ? `${firstName}, your ${dayLabel} suggestions`
    : `Your ${dayLabel} suggestions`

  const goalMeta = goal ? GOAL_PHRASE[goal] : null

  let heroHint: string
  if (latestMood !== null && latestMood <= 2) {
    const windowWord = part === 'morning' ? 'this morning' : part === 'afternoon' ? 'this afternoon' : 'tonight'
    heroHint = firstName ? `${firstName} · keeping ${windowWord} gentle` : `Keeping ${windowWord} gentle`
  } else if (goalMeta) {
    const span = part === 'late-night' ? 'late-night' : dayLabel
    heroHint = firstName ? `${firstName} · your ${span} ${goalMeta.noun}` : `Your ${span} ${goalMeta.noun}`
  } else {
    const fallbackTail =
      part === 'morning'
        ? 'your morning space'
        : part === 'afternoon'
          ? 'your afternoon pause'
          : part === 'evening'
            ? 'your evening wind-down'
            : 'quiet notes for tonight'
    heroHint = firstName ? `${firstName} · ${fallbackTail}` : fallbackTail.charAt(0).toUpperCase() + fallbackTail.slice(1)
  }

  let suggestionsCue: string
  if (latestMood !== null && latestMood <= 2) {
    suggestionsCue = 'Kept gentle for how today has felt'
  } else if (goalMeta && preferredSound) {
    suggestionsCue = `Tuned for ${goalMeta.tuned} · ${SOUND_PHRASE[preferredSound]}`
  } else if (goalMeta && preferredLength) {
    suggestionsCue = `Tuned for ${goalMeta.tuned} · ${preferredLength}-min sessions`
  } else if (goalMeta) {
    suggestionsCue = `Tuned for ${goalMeta.tuned}`
  } else if (preferredSound) {
    suggestionsCue = `Shaped for your ${dayLabel} · ${SOUND_PHRASE[preferredSound]}`
  } else {
    suggestionsCue =
      part === 'morning'
        ? 'Light starts shaped for your morning'
        : part === 'afternoon'
          ? 'Short resets shaped for your afternoon'
          : part === 'evening'
            ? 'Calm wind-downs shaped for your evening'
            : 'Soft settles shaped for late tonight'
  }

  return {
    firstName,
    dayPart: part,
    heroHint,
    suggestionsTitle,
    suggestionsCue,
    akpCodes,
  }
}
