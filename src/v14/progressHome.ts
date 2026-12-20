import type { Noticed } from '../v13/noticed'
import type { CalmOverview } from '../v13/calmOverview'
import type { ProgressDemoState } from '../v13/progressSessions'

/**
 * The words on v14's Progress (U285): one sentence, why tonight is what it is,
 * and what each quiet row holds. Pure.
 */
export interface ProgressHome {
  sentence: string
  /** Tonight, or the first step. */
  title: string
  minutes: string | null
  why: string
  works: string | null
}

const SENTENCE: Record<ProgressDemoState, string> = {
  first_time: 'It starts with one chat.',
  active: 'You’re sleeping more steadily.',
  rough: 'A heavy week. You’re still here.',
}

export function progressHome(calm: CalmOverview, noticed: Noticed | null): ProgressHome {
  const state = calm.demoState
  const [title, minutes] = calm.next.title.split(' · ')
  const what = noticed?.insights.find((i) => i.id === 'what')
  const works = what?.bars.find((b) => b.on)?.label ?? null
  return {
    sentence: SENTENCE[state],
    title: state === 'first_time' ? 'Tell Aurelia how you feel' : title,
    minutes: state === 'first_time' ? null : (minutes ?? null),
    why: state === 'first_time' ? 'Three minutes is enough' : state === 'rough' ? 'Shorter, after a heavy week' : works ? `${works} ${works.endsWith('s') ? 'help' : 'helps'} you most` : 'Your next chapter',
    works,
  }
}

export type ProgressRow = { view: string; label: string; value: string }

/** The quiet rows: what works and the journeys once there is a history, and the data sources. */
export function progressRows(first: boolean, works: string | null, journeys: number, sources: number): ProgressRow[] {
  return [
    ...(first
      ? []
      : [
          { view: 'Noticed', label: 'What works for you', value: works ?? '' },
          { view: 'Analytics', label: 'Your journeys', value: String(journeys) },
        ]),
    { view: 'Connect', label: 'Data sources', value: sources ? `${sources} on` : 'None yet' },
  ]
}
