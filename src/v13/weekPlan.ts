import { buildChatStateUrl } from './chatParams'
import type { JourneyChatSession, ProgressDemoState } from './progressSessions'

/**
 * v13 Progress → Journey's calendar (U274, U282): the next seven days, and
 * where six weeks of them lead.
 * Built from the SAME journeys the tab lists, so they can never show different
 * names or chapter counts. Pure; `RhythmV13` renders it.
 */

export interface PlanDay {
  /** ISO yyyy-mm-dd */
  date: string
  label: string
  /** null = a rest day. */
  chapter: { journeyId: string; slug: string; journey: string; number: number; title: string | null; minutes: number } | null
}

/** Which journey each of the seven days belongs to (index into primary-first order); null = rest. */
const RHYTHM: readonly (number | null)[] = [0, 1, null, 0, 2, null, 0]
/** A rough week keeps more room: three short chapters. */
const GENTLE_RHYTHM: readonly (number | null)[] = [0, null, 1, null, null, 2, null]
const GENTLE_MINUTES = 8

const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function dayAt(today: Date, offset: number): Date {
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, 12)
}

function iso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function buildWeekPlan(
  journeys: readonly JourneyChatSession[],
  demoState: ProgressDemoState,
  today: Date,
): PlanDay[] {
  if (demoState === 'first_time' || journeys.length === 0) return []
  const rough = demoState === 'rough'
  // The Overview's "next step" is today's chapter here too: same journey, same order.
  const lead = rough
    ? (journeys.find((j) => j.mood === 'dip' && j.nextChapter.minutes <= 10) ?? journeys[0])
    : (journeys.find((j) => j.isPrimary) ?? journeys[0])
  const order = [lead, ...journeys.filter((j) => j !== lead)]
  const used = new Map<string, number>()

  return (rough ? GENTLE_RHYTHM : RHYTHM).map((slot, offset) => {
    const d = dayAt(today, offset)
    const label = offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : WEEKDAY[d.getDay()]
    const journey = slot === null ? undefined : order[slot]
    const step = journey ? (used.get(journey.id) ?? 0) : 0
    const number = journey ? journey.nextChapter.number + step : 0
    if (!journey || number > journey.totalChapters) return { date: iso(d), label, chapter: null }
    used.set(journey.id, step + 1)
    const minutes = rough ? Math.min(journey.nextChapter.minutes, GENTLE_MINUTES) : journey.nextChapter.minutes
    return {
      date: iso(d),
      label,
      chapter: {
        journeyId: journey.id,
        slug: journey.slug,
        journey: journey.title,
        number,
        // Only the very next chapter has a name; later ones are shaped by how that one goes.
        title: step === 0 ? journey.nextChapter.title : null,
        minutes,
      },
    }
  })
}

/** One line that says how to read the row under it. */
export function weekPlanLine(days: readonly PlanDay[]): string {
  const sessions = days.filter((d) => d.chapter).length
  return `${sessions} short chapters, ${days.length - sessions} days to rest.`
}

/** Where the six weeks lead, as what it will feel like rather than what we call the phase. */
export const ROAD: readonly { outcome: string; weeks: string }[] = [
  { outcome: 'Calmer evenings', weeks: 'Weeks 1 and 2' },
  { outcome: 'A routine that holds, even in a busy week', weeks: 'Weeks 3 and 4' },
  { outcome: 'Finding calm on your own', weeks: 'Weeks 5 and 6' },
]

/** The sample person is in their second week. */
export const ROAD_WEEK = 2

export const NEW_JOURNEY_URL = buildChatStateUrl({
  state: 'empty',
  from: 'journey',
  ask: 'I’d like to start something new. Can you help me choose?',
})

export const CHANGE_WEEK_URL = buildChatStateUrl({
  state: 'empty',
  from: 'plan',
  ask: 'Can we change my plan for this week?',
})
