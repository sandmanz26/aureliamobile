/**
 * Design v15: the first StateFlip, in plain words (docs/research/v15-design-notes.md).
 *
 * The four choices are the four StateFlips with a chapter plan and a
 * stand-in recording. Everything here that comes from the AI brain (the
 * StateFlip's names, the plan's length and steps, the lead practices and
 * their alternates) is copied as data so the consumer bundle does not load
 * the AKP catalogue; `kickstart.test.ts` checks every value against the
 * brain (`flipChapterPlan`, `planLead`, `stateFlipById`), so a changed plan
 * fails the build instead of drifting. Pure: no React, no storage.
 */

export type KickId = 'sleep' | 'stress' | 'worry' | 'mood'

export interface KickFlip {
  id: KickId
  /** The StateFlip in the AI brain. */
  flip: string
  /** The choice, as the person would say it. */
  choice: string
  /** The StateFlip's two ends, lower case, as the brain names them. */
  bad: string
  good: string
  /** Why this one, in one line, from their answer. */
  why: string
  /** The catalogue recording that stands in for chapter 1 (src/v10/store.ts STAND_IN). */
  slug: string
  /** The plan's own shape (U296: each StateFlip moves at its own speed): chapters, step X and step Y. */
  shape: PlanShape
  /** The lead practice and the plan's first alternate, per layer (layerOf with the flip's shape). */
  leads: Record<'mood' | 'habit' | 'skill', { lead: string; alternate: string }>
}

export interface PlanShape { chapters: number; x: number; y: number }
/**
 * Sleep's plan: 42 chapters, step X at 9, step Y at 22, the flip at 42. Until
 * U296 every plan had this shape; now each StateFlip carries its own
 * (`KickFlip.shape`), and this stays as the fallback and sleep's value.
 */
export const PLAN_SHAPE: PlanShape = { chapters: 42, x: 9, y: 22 }
/** Practice days a week at the standard pace (pacing.ts, PACING_MODES standard). */
export const DAYS_A_WEEK = 6
export const MINUTE_CHOICES = [5, 10, 15] as const

export const KICK_FLIPS: KickFlip[] = [
  {
    id: 'sleep', shape: PLAN_SHAPE, flip: 'SF-PHY-01', choice: 'Sleep better', bad: 'bad sleep', good: 'good sleep',
    why: 'You chose sleep. This plan starts with slowing your breath before bed and ends with sleeping through.',
    slug: 'night-rain-sleep',
    leads: {
      mood: { lead: 'Respiratory Awareness', alternate: 'Breath Synchronization' },
      habit: { lead: 'Sleep Hygiene', alternate: 'Respiratory Awareness' },
      skill: { lead: 'Sleep Quality', alternate: 'Respiratory Awareness' },
    },
  },
  {
    id: 'stress', shape: { chapters: 23, x: 5, y: 13 }, flip: 'SF-EMO-11', choice: 'Feel less stressed', bad: 'persistent stress', good: 'tranquility',
    why: 'You chose stress. This plan starts with your breath and builds to staying steady on a hard day.',
    slug: 'ocean-breath',
    leads: {
      mood: { lead: 'Breathing techniques', alternate: 'Progressive relaxation' },
      habit: { lead: 'Stress recovery', alternate: 'Breathing techniques' },
      skill: { lead: 'Emotional stability states', alternate: 'Breathing techniques' },
    },
  },
  {
    id: 'worry', shape: { chapters: 21, x: 5, y: 12 }, flip: 'SF-EMO-02', choice: 'Worry less', bad: 'feeling anxious or on edge', good: 'security',
    why: 'You chose worry. This plan starts by grounding you in your body and builds to feeling safe on your own.',
    slug: 'deep-grounding',
    leads: {
      mood: { lead: 'Physical grounding ritual', alternate: 'Breathing techniques' },
      habit: { lead: 'Calmness', alternate: 'Physical grounding ritual' },
      skill: { lead: 'Emotional regulation', alternate: 'Physical grounding ritual' },
    },
  },
  {
    id: 'mood', shape: { chapters: 25, x: 6, y: 14 }, flip: 'SF-EMO-01', choice: 'Lift a low mood', bad: 'low mood', good: 'emotional vitality',
    why: 'You chose a low mood. This plan starts with three good things a day and builds to steadier energy.',
    slug: 'golden-hour',
    leads: {
      mood: { lead: 'Three good things', alternate: 'Joyful vitality' },
      habit: { lead: 'Self-Compassion', alternate: 'Three good things' },
      skill: { lead: 'Emotional regulation', alternate: 'Three good things' },
    },
  },
]

export const kickFlip = (id: string | null | undefined): KickFlip | null => KICK_FLIPS.find((k) => k.id === id) ?? null

/** "From bad sleep to good sleep." */
export const flipName = (k: Pick<KickFlip, 'bad' | 'good'>) => `From ${k.bad} to ${k.good}`

/** The layer a chapter sits in on the plan. */
export const layerOf = (chapter: number, shape: PlanShape = PLAN_SHAPE): 'mood' | 'habit' | 'skill' => (chapter <= shape.x ? 'mood' : chapter <= shape.y ? 'habit' : 'skill')

/** What it takes, in their minutes: "About 10 min a night, about 7 weeks". */
export function whatItTakes(minutes: number, shape: PlanShape = PLAN_SHAPE): { minutes: number; weeks: number; line: string } {
  const weeks = Math.ceil(shape.chapters / DAYS_A_WEEK)
  return { minutes, weeks, line: `About ${minutes} min a night, about ${weeks} weeks` }
}
