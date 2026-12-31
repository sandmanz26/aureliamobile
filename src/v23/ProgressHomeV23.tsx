import { ArrowRight, ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { readJourney } from '../lib/journey'
import { storyData } from '../lib/journeyStory'
import { findGoal, onboardingAnswers } from '../lib/onboarding'
import { COVER_PHOTOS, unsplash } from '../lib/photos'
import { CURRENT_USER } from '../lib/people'
import { SESSIONS, findSession, isPublished } from '../lib/sessions'
import { readSources } from '../lib/sourceSync'
import { impactFor } from '../v15/impact'
import { ImpactCardV23 } from './ImpactV23'
import { useChatSession } from '../chat/ChatSessionContext'
import { OverviewV24 } from '../v24/OverviewV24'
import { planStartV24 } from '../v24/chapter'
import { allPlans, openPlan, plansWithChats } from '../v24/plans'
import { useV24 } from '../v24/useV24'
import { LookSwitchV24 } from '../v24/LookSwitchV24'
import { NextChapterV24 } from '../v24/NextChapterV24'
import { HelpRowV24, NightV24, WeekV24 } from '../v24/CareV24'
import { progressV23, rowsV23, type ProgressV23, type RowV23 } from './progress'

/**
 * Design v23: Progress as one calm page (the view of v14 the business owner asked to keep, J381 and J441), drawn
 * with design 8's tokens and text styles. One sentence over the person's own line, the next chapter on a dark card,
 * two quiet rows, then Others: what the sessions they shared did for other people (J426). Journey and Plan are not
 * two tabs with the same content any more (J370): the journey is one row, and the plan is one tap inside it.
 */
export default function ProgressHomeV23({ onOpen }: { onOpen: (view: RowV23['view'] | 'Others') => void }) {
  const navigate = useNavigate()
  const v24 = useV24()
  // v24 (J533): Progress can go to another of the person's plans, so the plan read here can change.
  const [journey, setJourney] = useState(readJourney)
  // v24 (J537): with more than one plan, Progress opens on all of them; one plan's page is a tap inside.
  const { allChats: chats } = useChatSession()
  const plans = v24 ? plansWithChats(allPlans(), chats.map((c) => c.goal), (goal) => planStartV24(goal, findGoal(goal)?.label ?? goal)) : []
  const [one, setOne] = useState(false)
  const all = v24 && plans.length > 1 && !one
  const story = useMemo(() => storyData(journey?.checkIns ?? []), [journey])
  const p = useMemo(() => progressV23(journey, story), [journey, story])
  const sources = useMemo(() => Object.values(readSources(onboardingAnswers()?.wearable)).filter((v) => v !== null).length, [])
  const impact = useMemo(
    () => impactFor(SESSIONS, { author: CURRENT_USER, isPublished: (slug) => { const s = findSession(slug); return !!s && isPublished(s) }, firstTime: v24 || p.first }),
    [p.first, v24],
  )
  const photo = unsplash(COVER_PHOTOS[findSession(journey?.slug)?.photo ?? 'sleep'] ?? '', 160, 160)
  return (
    <div data-v23-progress={p.first ? 'new' : 'plan'} className="mx-auto mt-24 w-full max-w-[560px]">
      {v24 && <LookSwitchV24 control="progress" />}
      {all && <OverviewV24 plans={plans} chats={chats} onOpen={(plan) => { setJourney(openPlan(plan)); setOne(true); window.scrollTo(0, 0) }} />}
      {v24 && plans.length > 1 && one && (
        <button type="button" data-v24-all-plans="" onClick={() => { setOne(false); window.scrollTo(0, 0) }} className="text-style-body-small u-press -ml-8 mb-8 flex min-h-[44px] items-center gap-4 px-8 text-text-secondary">
          <ChevronLeft size={16} aria-hidden="true" />
          All plans
        </button>
      )}
      {!all && <>
      <section aria-labelledby="v23-you" data-v24-you="">
        <h2 id="v23-you" className="text-style-label text-text-secondary">{v24 && journey ? `You · ${journey.name}` : 'You'}</h2>
        <p data-v23-sentence="" className="text-style-headline mt-8 text-balance text-text-primary">{v24 && journey && p.first ? 'Your path starts here.' : p.sentence}</p>
        <LineV23 p={p} />
      </section>
      {v24 && journey && <NightV24 journey={journey} />}
      {v24 && journey ? <NextChapterV24 journey={journey} at="progress" /> : <button
        type="button"
        data-v23-next=""
        aria-label={`${p.title}${p.minutes ? `, ${p.minutes}` : ''}. ${p.why}`}
        onClick={() => navigate(journey ? journey.href : '/chat')}
        className="u-press mt-24 flex w-full items-center gap-12 rounded-24 bg-espresso-900 p-12 pr-16 text-left text-text-inverse"
      >
        <img src={photo} alt="" className="size-64 shrink-0 rounded-16 object-cover" />
        <span className="min-w-0 flex-1">
          <span className="text-style-body block">{p.title}</span>
          <span className="text-style-label-regular mt-2 block text-gold-100">{p.why}</span>
        </span>
        <span aria-hidden="true" className="flex shrink-0 flex-col items-center gap-4">
          <span className="v8-cta flex size-44 items-center justify-center rounded-full">
            {journey ? <Play size={16} fill="currentColor" strokeWidth={0} /> : <ArrowRight size={18} strokeWidth={2.2} />}
          </span>
          {p.minutes && <span className="text-style-label-regular text-gold-100">{p.minutes}</span>}
        </span>
      </button>}
      {v24 && journey && <WeekV24 journey={journey} />}
      <ul data-v23-rows="" className="mt-16">
        {rowsV23(story.chaptersDone, p.first, sources).map((r, i) => (
          <li key={r.view} className={i ? 'border-t border-border-subtle' : ''}>
            <button type="button" data-v23-row={r.view} onClick={() => onOpen(r.view)} className="u-press flex min-h-[52px] w-full items-center gap-8 text-left">
              <span className="text-style-body min-w-0 flex-1 text-text-primary">{r.label}</span>
              <span className="text-style-body-small text-text-secondary">{r.value}</span>
              <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-gold-600" />
            </button>
          </li>
        ))}
        {v24 && journey && (
          <li className="border-t border-border-subtle">
            <button type="button" data-v24-row-chats="" data-v24-clear="" onClick={() => navigate('/chats')} className="u-press flex min-h-[52px] w-full items-center gap-8 text-left">
              <span className="text-style-body min-w-0 flex-1 text-text-primary">Chats in this plan</span>
              <span className="text-style-body-small text-text-secondary">{chats.filter((c) => c.goal === journey.goal).length || 'None yet'}</span>
              <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-gold-600" />
            </button>
          </li>
        )}
      </ul>
      </>}
      <section aria-labelledby="v23-others" className="mt-32">
        <h2 id="v23-others" className="text-style-label text-text-secondary">Others</h2>
        <div className="mt-8">
          <ImpactCardV23 impact={impact} onOpen={() => onOpen('Others')} onPublish={() => navigate('/sessions')} />
        </div>
      </section>
      {v24 && <div className="mt-24"><HelpRowV24 at="progress" /></div>}
    </div>
  )
}

/** The person's own check-ins as one line that draws itself and ends in a glowing dot. Colours are design-system tokens. */
function LineV23({ p }: { p: ProgressV23 }) {
  const W = 362
  const H = 120
  const empty = p.curve.length < 2
  const values = empty ? [50, 50.5, 50, 50.5, 50] : p.curve
  const lo = Math.min(...values)
  const span = Math.max(...values) - lo || 1
  const pts = values.map((v, i) => [4 + (i * (W - 20)) / (values.length - 1), empty ? H / 2 : H - 18 - ((v - lo) / span) * (H - 36)] as const)
  const d = pts.slice(1).reduce((acc, [x, y], i) => {
    const [px, py] = pts[i]
    const mx = (px + x) / 2
    return `${acc} C ${mx} ${py}, ${mx} ${y}, ${x} ${y}`
  }, `M ${pts[0][0]} ${pts[0][1]}`)
  const [ex, ey] = empty && p.start ? [pts[0][0] + 8, pts[0][1]] : pts[pts.length - 1]
  const end = p.dip ? 'var(--color-amber-700)' : 'var(--color-amber-500)'
  const glow = !empty || p.start
  return (
    <figure data-v23-line={empty ? (p.start ? 'start' : 'empty') : p.dip ? 'dip' : 'up'} className="mt-12">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={p.label} className="block h-auto w-full overflow-visible">
        <defs>
          <linearGradient id="v23-line" gradientUnits="userSpaceOnUse" x1="0" x2={W} y1="0" y2="0">
            <stop offset="0%" style={{ stopColor: 'var(--color-gold-100)' }} />
            <stop offset="100%" style={{ stopColor: end }} />
          </linearGradient>
        </defs>
        {!empty && <path data-v24-area="" d={`${d} L ${pts[pts.length - 1][0]} ${H} L ${pts[0][0]} ${H} Z`} className="hidden" opacity="0.16" style={{ fill: end }} />}
        <path d={d} pathLength={empty ? undefined : 1} className={empty ? undefined : 'u-v14-draw'} fill="none" stroke="url(#v23-line)" strokeWidth="5" strokeLinecap="round" strokeDasharray={empty ? '1 12' : undefined} />
        {glow && (
          <g className="u-v14-now">
            <circle className="u-v14-glow" cx={ex} cy={ey} r="16" opacity="0.2" style={{ fill: end }} />
            <circle cx={ex} cy={ey} r="7" strokeWidth="3" style={{ fill: end, stroke: 'var(--color-white)' }} />
          </g>
        )}
      </svg>
      <figcaption className="text-style-label-regular mt-4 flex items-center justify-between text-text-secondary">
        {p.caption ? (
          <>
            <span>{p.caption.from}</span>
            <span>{p.caption.to}</span>
          </>
        ) : (
          <span>Your line begins here</span>
        )}
      </figcaption>
    </figure>
  )
}
