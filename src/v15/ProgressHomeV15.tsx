import { useEffect, useMemo, type ReactNode } from 'react'
import { LineV14, NextCardV14, RowsV14, StoryV14 } from '../v14/ProgressHomeV14'
import { progressRows } from '../v14/progressHome'
import { CoachOrb } from './CoachCardV15'
import { JourneyMomentV15 } from './JourneyV15'
import { NextMilestoneLine } from './MilestonePathV15'
import { lastLabel, progressHomeV15 } from './progressHome'
import { logEvent } from './store'
import { useCoachAction } from './useCoachAction'
import { useJourneyV15 } from './useJourneyV15'

export type ProgressViewV15 = 'Analytics' | 'Noticed' | 'Connect' | 'Path'

/**
 * Design v15's Progress (U336, the business owner: "What happened to this nice
 * view? It's v14."). v14's view, built from v14's own parts: one sentence over
 * a line, the dark next-chapter card, the quiet rows; filled from the person's
 * plan. v15 keeps its additions in that language: the milestones as one line
 * under the card (the full path one tap behind it), at most one coach moment
 * as a quiet line, the milestone moment when one is reached, and Others (how
 * your sessions helped other people) below.
 */
export function ProgressHomeV15({
  photoOf,
  works,
  first,
  journeys,
  sources,
  onOpen,
  others,
}: {
  /** The cover for a plan: `sleep`, `stress`, `worry`, `mood`. */
  photoOf: (kick: string) => string
  works: string | null
  /** v14's first-time state (`?demo=new`): no history rows yet. */
  first: boolean
  journeys: number
  sources: number
  onOpen: (view: ProgressViewV15) => void
  others?: ReactNode
}) {
  const j = useJourneyV15()
  const act = useCoachAction(j)
  const home = useMemo(
    () => progressHomeV15({ flip: j.flip, minutes: j.record?.minutes ?? null, checkIns: j.checkIns, milestones: j.milestones, progress: j.progress, coach: j.coach }),
    [j],
  )
  const { coach } = j
  useEffect(() => {
    logEvent('coach.shown', { c: coach.kind, at: 'progress' })
  }, [coach.kind])

  const done = j.progress?.done ?? 0
  const one = j.checkIns.length === 1
  const example = !!j.record?.example
  const own = home.curve.length >= 2
  const caption = own ? { from: 'Chapter 1', to: lastLabel(j.progress?.daysSinceLast ?? 0) } : one && j.flip ? { from: 'Chapter 1', to: `Chapter ${j.flip.shape.chapters}` } : undefined

  function play() {
    logEvent('coach.tap', { c: coach.kind, at: 'progress' })
    // The card always plays the next chapter (or starts a plan); on a night already played, tomorrow's.
    if (home.card.action === 'start') return act(coach)
    act({ ...coach, action: { label: 'Play', to: 'play' } })
  }

  return (
    <div data-v14-progress="v15" data-v15-home={home.state} className="mx-auto w-full max-w-[560px]">
      <StoryV14 sentence={home.sentence}>
        <LineV14
          curve={home.curve}
          rough={false}
          example={example && (own || one)}
          caption={caption}
          start={one}
          label={own ? `Your check-ins, chapter 1 to chapter ${done}` : one ? 'Chapter 1 done, the rest of the plan ahead' : 'Your line begins after your first chapter'}
        />
      </StoryV14>

      <NextCardV14
        title={home.card.title}
        why={home.card.why}
        minutes={home.card.minutes}
        photo={photoOf(j.flip?.id ?? 'sleep')}
        icon={home.card.action === 'start' ? 'arrow' : 'play'}
        onClick={play}
      />

      {home.note && (
        <div data-v15-coach={coach.kind} className="mt-14 flex items-start gap-10 px-4">
          <span className="mt-2 flex shrink-0"><CoachOrb size={18} /></span>
          <p className="text-style-body-small text-[#6B5A49]">
            {home.note.text}{' '}
            <button
              type="button"
              data-v15-coach-action="chat"
              onClick={() => {
                logEvent('coach.tap', { c: coach.kind, at: 'progress' })
                act(coach)
              }}
              className="u-press font-semibold text-[#8A4B08] underline decoration-[#E9C98E] underline-offset-4"
            >
              {home.note.action.label}
            </button>
          </p>
        </div>
      )}

      <PathLine j={j} onOpen={() => onOpen('Path')} />

      <RowsV14 rows={progressRows(first, works, journeys, sources)} onOpen={(view) => onOpen(view as ProgressViewV15)} />

      {others && (
        <section data-v15-part="others" aria-labelledby="progress-part-others" className="mt-40">
          <header data-v15-part-heading="others" className="mb-14">
            <h2 id="progress-part-others" className="text-[22px] font-medium leading-[28px] tracking-[-0.01em] text-text-primary">Others</h2>
            <p className="text-style-body-small mt-2 text-text-secondary">How your sessions helped other people</p>
          </header>
          {others}
        </section>
      )}

      <JourneyMomentV15 j={j} />
    </div>
  )
}

/** The milestones as one line: the next one and what it takes; before a plan, what will light up; at the end, all five. */
function PathLine({ j, onOpen }: { j: ReturnType<typeof useJourneyV15>; onOpen: () => void }) {
  if (j.progress?.next) {
    return (
      <div data-v15-path-line="next">
        <NextMilestoneLine progress={j.progress} onOpen={onOpen} />
      </div>
    )
  }
  const all = !!j.progress
  return (
    <button type="button" data-v15-path-line={all ? 'done' : 'preview'} onClick={onOpen} className="u-press mt-10 flex w-full items-center gap-10 rounded-16 px-4 py-6 text-left">
      <span aria-hidden="true" className="flex gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={`size-8 rounded-full ${all ? 'bg-[#F2B705]' : 'border-2 border-[#EADFCF]'}`} />
        ))}
      </span>
      <span className="min-w-0 flex-1 truncate text-[13px] leading-[18px] text-[#6B5A49]">
        {all ? 'All five milestones reached' : 'Your path: five milestones, lit as you go'}
      </span>
    </button>
  )
}
