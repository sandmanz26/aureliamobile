import afternoon from '../assets/v12/afternoon.webp'
import breathe from '../assets/v12/breathe.webp'
import calm from '../assets/v12/calm.webp'
import discover from '../assets/v12/discover.webp'
import evening from '../assets/v12/evening.webp'
import morning from '../assets/v12/morning.webp'
import night from '../assets/v12/night.webp'
import progress from '../assets/v12/progress.webp'
import sanctuary from '../assets/v12/sanctuary.webp'
import sleep from '../assets/v12/sleep.webp'
import type { DayPart } from './store'

/**
 * Aurelia's bespoke editorial photographs for design v12: architectural spaces,
 * tactile natural materials, and quiet light across every hour of the day,
 * tuned to the brand's travertine cream, deep espresso, and muted gold.
 *
 * Rule (product owner, 2026-12-12): no person on a personal surface. A face
 * under "Still up, Adam?" says "this is you", and assumes the person's
 * gender, age and state. These pictures sit where the screen speaks to the
 * user (Today, Chat, Check-in, Progress, Me, Discover, Upgrade), so they show
 * only places, light, and still life. People appear only where they are
 * plainly someone else, with their name (Stories). Imported only by lazy v12
 * screens.
 */
export const HOUR_PHOTO: Record<DayPart, string> = { morning, afternoon, evening, night, 'after-shift': night }

/** Architectural sanctuary courtyard at twilight: Me & Membership surfaces (never a person). */
export const SANCTUARY_PHOTO = sanctuary

/** Warm fluted smoked glass & travertine still life: Discover feature surface. */
export const DISCOVER_PHOTO = discover

/** Sunlit lime-wash meditation alcove: Progress & reflection surface. */
export const PROGRESS_PHOTO = progress

/** Three ways in: each bespoke photograph embodies the state it leads to. */
export const WAYS: { label: string; line: string; src: string; ask: string }[] = [
  { label: 'Sleep', line: 'Let the day go', src: sleep, ask: 'Help me sleep better tonight' },
  { label: 'Breathe', line: 'Three slow minutes', src: breathe, ask: 'Three minutes to breathe' },
  { label: 'Calm', line: 'Let your shoulders drop', src: calm, ask: 'Something to calm me down' },
]

/** Catalogue covers that show a person: never used where the screen addresses the user. */
export const PEOPLE_COVERS: readonly string[] = ['affirmations', 'breathwork', 'underwater', 'calm', 'avatar']
