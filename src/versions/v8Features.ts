// Design v8 (U222, J311): each feature wired to the MVP metric it targets.
//
// The business owner's "red line" (7 Dec 2026): "Everything that goes into a
// new version needs a model around: assumptions on uplifts via metric targets
// connected to features." Each v8 feature names one Product metric and one
// Wellness effect from the AI brain's MVP targets (admin/data/aiBrain.ts →
// brainMetrics()), and an uplift that is an ASSUMPTION, in percentage points,
// until real usage exists. `target` repeats the brain's target so the "what
// changes" dialog can show it without loading the brain; v8Features.test.ts
// fails if the two drift.
//
// Two metrics the owner named have no MVP target in the brain yet: check-in
// rate and share rate. Check-in rate is measured against its nearest target
// (Back after a week, f-d7) and says so; share rate is shown with no target,
// as a proposal, rather than inventing one.

export type V8MetricId = 'f-activation' | 'f-d30' | 'f-d7' | 'f-completion' | 'share'

export interface V8Feature {
  id: string
  feature: string
  /** The Product metric it targets, as the owner named it. */
  metricName: string
  metric: V8MetricId
  /** The AI brain's MVP target for that metric (null: none in the brain yet). */
  target: number | null
  /** Assumed uplift, percentage points (0.02 = +2 pts). */
  uplift: number
  /** Why we assume it, one line. */
  why: string
  /** The Wellness effect: chapter completion → StateFlip progress. */
  wellness: string
}

export const V8_FEATURES: V8Feature[] = [
  {
    id: 'deck',
    feature: 'Recommended swipe deck',
    metricName: 'Activation',
    metric: 'f-activation',
    target: 0.7,
    uplift: 0.03,
    why: 'One swipe to play the next chapter replaces a list to read.',
    wellness: 'More chapters started, so the StateFlip moves sooner.',
  },
  {
    id: 'story',
    feature: '“Your journey” story',
    metricName: 'Week-4 retention',
    metric: 'f-d30',
    target: 0.05,
    uplift: 0.01,
    why: 'Seeing the score move gives a reason to come back.',
    wellness: 'Ends on “Next up”, so a finished chapter leads to the next one.',
  },
  {
    id: 'plan',
    feature: 'Simpler Plan and check-in',
    metricName: 'Check-in rate',
    metric: 'f-d7',
    target: 0.15,
    uplift: 0.02,
    why: 'One headline and one button instead of a paragraph per plan.',
    wellness: 'More check-ins, so re-planning follows the person, not the model.',
  },
  {
    id: 'next',
    feature: 'Big Play on “Next up”',
    metricName: 'Chapter completion',
    metric: 'f-completion',
    target: 0.6,
    uplift: 0.02,
    why: 'The next chapter and its minutes on one card, one tap to start.',
    wellness: 'Chapter completion is what lifts the sleep score, chapter by chapter.',
  },
  {
    id: 'share',
    feature: 'Share this story',
    metricName: 'Share rate',
    metric: 'share',
    target: null,
    uplift: 0.05,
    why: 'A card made to share, with nothing private on it.',
    wellness: 'None directly; brings people who start their own first chapter.',
  },
]

/** "+3 pts (assumed) → Activation, target 70%" */
export function featureLine(f: V8Feature): string {
  const pts = `+${Math.round(f.uplift * 100)} pts (assumed)`
  const target = f.target == null ? 'no MVP target yet' : `target ${Math.round(f.target * 1000) / 10}%`
  return `${f.feature} → ${f.metricName}: ${pts}, ${target}.`
}
