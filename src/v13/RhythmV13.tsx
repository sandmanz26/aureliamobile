import { ChevronDown, MessageCircle, Play } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { isoDay } from '../lib/coachPlanner'
import type { JourneyChatSession, ProgressDemoState } from './progressSessions'
import { ExampleChip } from './SectionHeaderV13'
import { CHANGE_WEEK_URL, ROAD, ROAD_WEEK, buildWeekPlan, weekPlanLine } from './weekPlan'

/**
 * Journey's week (U282, redrawn in U283). The first version was a calendar of
 * numbers with dots; the product owner, reading it as a user, could not tell
 * what it said. Now every day says it itself: how many minutes, or rest. The
 * roadmap opens underneath as three plain steps, not forty-two more numbers.
 */
export function RhythmV13({ journeys, demoState }: { journeys: JourneyChatSession[]; demoState: ProgressDemoState }) {
  const navigate = useNavigate()
  const today = isoDay()
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState(0)
  const days = useMemo(() => buildWeekPlan(journeys, demoState, new Date(`${today}T12:00:00`)), [journeys, demoState, today])
  const day = days[picked]
  if (!day) return null

  return (
    <section
      aria-labelledby="v13-rhythm"
      data-v13-rhythm={open ? 'road' : 'week'}
      data-v13-plan-gentle={demoState === 'rough' ? '' : undefined}
      className="rounded-[28px] bg-white px-20 pb-12 pt-20 shadow-[0_18px_40px_-28px_rgba(44,27,10,0.35)]"
    >
      <div className="flex items-center justify-between gap-8">
        <h2 id="v13-rhythm" className="text-style-title text-text-primary">
          {demoState === 'rough' ? 'A gentler week' : 'Your next seven days'}
        </h2>
        <ExampleChip />
      </div>
      <p className="text-style-label-regular mt-4 text-text-secondary">{weekPlanLine(days)}</p>

      <div className="-mx-6 mt-16 grid grid-cols-7">
        {days.map((d, i) => {
          const on = i === picked
          return (
            <button
              key={d.date}
              type="button"
              data-v13-day={d.chapter ? 'session' : 'rest'}
              aria-pressed={on}
              aria-label={`${d.label}: ${d.chapter ? `${d.chapter.minutes} minutes` : 'rest'}`}
              onClick={() => setPicked(i)}
              className="u-press flex min-w-0 flex-col items-center gap-6 py-4 text-[12px] leading-[16px]"
            >
              <span className={i === 0 ? 'font-medium text-text-primary' : 'text-text-secondary'}>{i === 0 ? 'Today' : new Date(`${d.date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short' })}</span>
              <span
                className={`flex size-38 items-center justify-center rounded-full text-[15px] tabular-nums ${
                  on ? 'bg-[#331B04] text-white' : d.chapter ? 'bg-[#FFE9B0] text-text-primary' : 'border border-dashed border-[#D9CEBE]'
                }`}
              >
                {d.chapter ? d.chapter.minutes : ''}
              </span>
              <span className="text-text-secondary">{d.chapter ? 'min' : 'rest'}</span>
            </button>
          )
        })}
      </div>

      <div aria-live="polite" data-v13-day-detail="" className="mt-12 flex min-h-[64px] items-center gap-12 rounded-16 bg-[#FAF5EC] px-16 py-10">
        {day.chapter ? (
          <>
            <span className="min-w-0 flex-1">
              <span className="text-style-label-regular block text-text-secondary">
                {day.label}, {day.chapter.journey}
              </span>
              <span className="text-style-body block text-text-primary">{day.chapter.title ?? `Chapter ${day.chapter.number}`}</span>
            </span>
            {picked === 0 && (
              <button
                type="button"
                data-v13-plan-begin=""
                aria-label={`Begin ${day.chapter.title ?? day.chapter.journey}`}
                onClick={() => navigate(`/chat/${day.chapter!.slug}`)}
                className="u-press -mr-4 flex size-44 shrink-0 items-center justify-center rounded-full bg-[#331B04] text-white"
              >
                <Play size={14} fill="currentColor" strokeWidth={0} aria-hidden="true" />
              </button>
            )}
          </>
        ) : (
          <span className="text-style-body text-text-primary">
            <span className="text-style-label-regular block text-text-secondary">{day.label}</span>
            Nothing to do. Let the last one settle.
          </span>
        )}
      </div>

      {open && (
        <ol data-v13-road="" className="u-fade mt-20">
          {ROAD.map((step, i) => {
            const here = i === Math.ceil(ROAD_WEEK / 2) - 1
            const last = i === ROAD.length - 1
            return (
              <li key={step.weeks} aria-current={here ? 'step' : undefined} className="relative flex gap-14 pb-20 last:pb-8">
                {!last && <span aria-hidden="true" className="absolute bottom-0 left-[8px] top-20 w-2 rounded-full bg-[#F2E6D0]" />}
                <span aria-hidden="true" className={`relative mt-3 size-18 shrink-0 rounded-full ${here ? 'bg-[#F2B705] ring-4 ring-[#FFF2D6]' : 'border-2 border-[#E6D9C3] bg-white'}`} />
                <span className="min-w-0">
                  <span className="text-style-body block text-text-primary">{step.outcome}</span>
                  <span className={`text-style-label-regular mt-2 block ${here ? 'text-[#8A4B08]' : 'text-text-secondary'}`}>{here ? `You are here, week ${ROAD_WEEK}` : step.weeks}</span>
                </span>
              </li>
            )
          })}
        </ol>
      )}

      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          data-v13-road-toggle=""
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="u-press text-style-body-small inline-flex h-44 items-center gap-6 text-[#8A4B08]"
        >
          {open ? 'Close' : 'Where is this going?'}
          <ChevronDown size={15} aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        <button type="button" onClick={() => navigate(CHANGE_WEEK_URL)} className="u-press text-style-body-small inline-flex h-44 items-center gap-6 text-[#8A4B08]">
          <MessageCircle size={15} aria-hidden="true" />
          Change it
        </button>
      </div>
    </section>
  )
}
