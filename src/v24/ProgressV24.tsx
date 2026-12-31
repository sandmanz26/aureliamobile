import { ChevronRight, Play } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAudioPlayerIfAny } from '../audio/AudioPlayerContext'
import { useChatSession } from '../chat/ChatSessionContext'
import { readJourney, type Journey } from '../lib/journey'
import { storyData } from '../lib/journeyStory'
import { findGoal, onboardingAnswers } from '../lib/onboarding'
import { COVER_PHOTOS, unsplash } from '../lib/photos'
import { findSession } from '../lib/sessions'
import { readSources } from '../lib/sourceSync'
import { LIGHT_MINUTES } from '../v18/practice'
import { readPlays } from '../v18/store'
import { readKinds } from '../v19/store'
import { thisWeek } from '../v20/care'
import { readNights, readWords } from '../v20/store'
import { LineV23 } from '../v23/LineV23'
import { progressV23, rowsV23, type RowV23 } from '../v23/progress'
import { NightV24 } from './CareV24'
import { ChatRowV24 } from './ChatRowV24'
import { FOCUS_V24, PlanScopeV24 } from './PlanScopeV24'
import { armChapter, nextV24, planStartV24 } from './chapter'
import { allPlans, openPlan, plansWithChats } from './plans'
import { LIST_SHOWS, chatLine, countsV24, listV24, pickerOrder, whenV24 } from './progressV24'

/**
 * Design 24's Progress (J547, scaled in J548). One question first: where am I, and what is next? Then what the person
 * came to find: their chats, each saying which plan it belongs to and where that plan stands.
 *
 * Top to bottom: one control for the plan the page is about (only with more than one plan; a sheet lists them, so
 * six plans or a forty-letter name take the room of one), a short summary of that plan (its sentence, the week in
 * words, a small line of its check-ins, the next chapter as one row with the page's one gold action), the latest
 * five chats with their total and a way to all of them, and a quiet group for the rest. Picking a plan shows it; it
 * becomes the plan the person is on only when they play its chapter. A chat opened from here comes back here.
 *
 * Designed for the counts, not for the demo: nothing here grows with the number of chats or plans.
 */
const ROW = `u-press flex min-h-[52px] w-full items-center gap-8 text-left ${FOCUS_V24}`
const HEAD = 'text-style-title text-text-primary'
const QUIET = `text-style-body-small u-press flex min-h-[44px] items-center gap-4 text-text-secondary ${FOCUS_V24}`

/** The time left in a chapter that was begun, short enough for one line beside "Chapter n". */
const left = (seconds: number) => (seconds < 60 ? 'under a minute left' : `${Math.ceil(seconds / 60)} min left`)

/** The next chapter as one row: what it is, how long, and Play. On a day when something read as risk, nothing. */
function NextRowV24({ plan, onStart }: { plan: Journey; onStart: () => void }) {
  const navigate = useNavigate()
  const audio = useAudioPlayerIfAny()
  const next = useMemo(() => nextV24(plan, onboardingAnswers()?.length ?? 10), [plan])
  const session = findSession(plan.slug)
  if (next.state === 'risk') return null
  const begin = (minutes?: number) => {
    // Playing a plan's chapter is what makes it the plan the person is on.
    onStart()
    armChapter()
    if (session) audio?.playTrack?.({ slug: `${plan.slug}#ch${next.n}`, href: `/play/${plan.slug}`, title: `Chapter ${next.n} · ${plan.name}`, author: 'Aurelia', photo: session.photo, gradient: session.gradient })
    navigate(`/play/${plan.slug}${minutes ? `?min=${minutes}` : ''}`)
  }
  const carry = next.state === 'carry'
  const label = carry ? `Carry on with chapter ${next.n}` : `Play chapter ${next.n}`
  return (
    <>
      <div data-v24-next={next.state} data-v24-clear="" className="mt-12 flex items-center gap-12 rounded-20 bg-espresso-900 p-12 text-text-inverse">
        <img src={unsplash(COVER_PHOTOS[session?.photo ?? 'sleep'] ?? '', 160, 160)} alt="" className="size-52 shrink-0 rounded-12 object-cover" />
        <div className="min-w-0 flex-1">
          <p className="text-style-body line-clamp-2">{next.practice?.name ?? plan.name}</p>
          <p data-v24-why="" className="text-style-body-small text-text-inverse/80">Chapter {next.n} · {carry ? left(next.minutes * 60 - next.at) : `${next.minutes} min`}</p>
        </div>
        <button type="button" data-v24-play="" aria-label={label} onClick={() => begin(carry ? next.minutes : undefined)} className={`v8-cta u-press flex size-52 shrink-0 items-center justify-center rounded-full ${FOCUS_V24} focus-visible:outline-surface-default`}>
          <Play size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
        </button>
      </div>
      {next.shorter && (
        <button type="button" data-v24-shorter="" data-v24-clear="" onClick={() => begin(LIGHT_MINUTES)} className={QUIET}>
          Shorter · {LIGHT_MINUTES} min
        </button>
      )}
    </>
  )
}

export default function ProgressV24({ onOpen }: { onOpen: (view: RowV23['view'] | 'Others') => void }) {
  const navigate = useNavigate()
  const { search } = useLocation()
  const { allChats, openChatId, openChat } = useChatSession()
  const [journey, setJourney] = useState(readJourney)
  const [now] = useState(() => Date.now())
  const found = plansWithChats(allPlans(), allChats.map((c) => c.goal), (goal) => planStartV24(goal, findGoal(goal)?.label ?? goal))
  // One rule for the order, kept as the page opened: going to a plan must not move the words under the finger.
  const [order] = useState(() => pickerOrder(found, allChats, journey?.goal ?? null).map((x) => x.goal))
  const place = (goal: string | null) => (order.indexOf(goal) < 0 ? order.length : order.indexOf(goal))
  const plans = [...found].sort((a, b) => place(a.goal) - place(b.goal))
  const [picked, setPicked] = useState<string | null>(() => {
    const asked = new URLSearchParams(search).get('plan')
    return found.some((x) => x.goal === asked) ? asked : null
  })
  // The plan the summary is about: the picked one, else the one the person is on.
  const shown = (picked ? plans.find((x) => x.goal === picked) : undefined) ?? journey
  const mine = !!shown && shown.goal === journey?.goal
  const p = progressV23(shown ?? null, storyData(shown?.checkIns ?? []))
  const mineStory = useMemo(() => storyData(journey?.checkIns ?? []), [journey])
  const week = useMemo(
    () => (journey ? thisWeek({ now, checkIns: journey.checkIns, unanswered: readPlays().map((x) => x.at), words: readWords(), nights: readNights(), kinds: readKinds() }) : null),
    [journey, now],
  )
  const sources = useMemo(() => Object.values(readSources(onboardingAnswers()?.wearable)).filter((v) => v !== null).length, [])
  const list = listV24(allChats, picked)
  const visible = list.slice(0, LIST_SHOWS)
  const counts = countsV24(allChats)

  const pick = (goal: string | null) => {
    setPicked(goal)
    window.scrollTo(0, 0)
  }
  const open = (id: number) => {
    if (id !== openChatId) openChat(id)
    navigate('/chat?from=progress')
  }
  const help = (
    <Link to="/help-now" data-v24-help="progress" data-v24-clear="" className={ROW}>
      <span className="text-style-body min-w-0 flex-1 text-text-primary">Need someone now?</span>
      <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-icon-secondary" />
    </Link>
  )
  const risk = !!shown && nextV24(shown, 10, now).state === 'risk'

  return (
    <div data-v23-progress={p.first ? 'new' : 'plan'} data-v24-progress-page="" className="mx-auto w-full max-w-[560px] pb-24">
      <PlanScopeV24 plans={plans} count={counts.of} total={counts.all} current={journey?.goal ?? null} picked={picked} onPick={pick} />

      <div data-v24-summary="" role="region" aria-label={shown ? `Plan, ${shown.name}` : 'Your plan'} className={plans.length > 1 ? 'mt-12' : 'mt-4'}>
        {shown && (
          <p data-v24-summary-label="" className="text-style-body-small line-clamp-2 text-text-secondary">
            {mine ? (picked ? 'The plan you are on' : `The plan you are on · ${shown.name}`) : 'Not your plan now · play its chapter to switch'}
          </p>
        )}
        <p data-v23-sentence="" className="text-style-title mt-2 text-balance text-text-primary">{shown && p.first ? 'It begins with chapter 1.' : p.sentence}</p>
        {mine && week && week.chapters > 0 && week.lines[0] && <p data-v24-week="" className="text-style-body-small mt-2 text-text-secondary">This week: {week.lines[0].charAt(0).toLowerCase() + week.lines[0].slice(1)}</p>}
        {/* A line needs two check-ins; with one, the sentence says it and a flat line would only read as loading. */}
        {p.curve.length >= 2 && <LineV23 p={p} height={64} caption="sr-only" ink />}
        {shown && mine && <NightV24 key={`night-${shown.goal}`} journey={shown} />}
        {shown ? (
          <NextRowV24 key={`next-${shown.goal}`} plan={shown} onStart={() => { if (!mine) setJourney(openPlan(shown)) }} />
        ) : (
          <Link to="/chat" data-v24-start="" className="v8-cta text-style-body u-press mt-16 flex min-h-[52px] w-full items-center justify-center rounded-full font-medium">
            Start a chat
          </Link>
        )}
        {risk && <div className="mt-8 rounded-16 border border-border-subtle bg-surface-default px-16">{help}</div>}
      </div>

      {(shown || allChats.length > 0) && (
        <div data-v24-chatlist="" role="region" aria-labelledby="v24p-chats" className="mt-32">
          <div className="flex items-center justify-between gap-12">
            <h2 id="v24p-chats" data-v24-chats-head="" className={HEAD}>
              {picked ? 'Chats in this plan' : 'Your chats'}
              {list.length > 0 && <span className="font-normal text-text-secondary"> · {list.length}</span>}
            </h2>
            {/* Every chat is one page away, with the plan that is picked here; a list of five or fewer is already all of them. */}
            {list.length > LIST_SHOWS && (
              <Link to={picked ? `/chats?plan=${encodeURIComponent(picked)}` : '/chats'} data-v24-see-all="" data-v24-clear="" aria-label={`See all ${list.length} chats`} className={`text-style-body-small u-press flex min-h-[44px] shrink-0 items-center text-text-primary underline underline-offset-4 ${FOCUS_V24}`}>
                See all
              </Link>
            )}
          </div>
          {list.length === 0 ? (
            <p data-v24-chats-empty="" className="text-style-body-small mt-8 text-text-secondary">{picked ? 'No chats in this plan yet.' : 'No chats yet. A chat is kept here once Aurelia has answered in it.'}</p>
          ) : (
            <div role="list" className="mt-12 flex flex-col gap-8">
              {visible.map((c) => (
                <div role="listitem" key={c.id}>
                  <ChatRowV24 id={c.id} title={c.title} when={c.id === openChatId ? 'Open now' : whenV24(c.at, now)} line={chatLine(c, plans, !!picked)} goal={c.goal} yours={!!c.goal && c.goal === journey?.goal} onOpen={() => open(c.id)} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div data-v24-more="" role="region" aria-labelledby="v24p-more" className="mt-32">
        <h2 id="v24p-more" className={HEAD}>
          More
        </h2>
        <div role="list" className="mt-4">
          {rowsV23(mineStory.chaptersDone, !journey || journey.checkIns.length === 0, sources)
            // The journey means nothing before there is a plan.
            .filter((r) => r.view !== 'Analytics' || !!journey)
            .map((r) => (
              <div role="listitem" key={r.view} className="border-b border-border-subtle">
                <button type="button" data-v23-row={r.view} data-v24-clear="" onClick={() => onOpen(r.view)} className={ROW}>
                  <span className="text-style-body min-w-0 flex-1 text-text-primary">{r.label}</span>
                  <span className="text-style-body-small text-text-secondary">{r.value}</span>
                  <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-icon-secondary" />
                </button>
              </div>
            ))}
          {journey && (
            <div role="listitem" className="border-b border-border-subtle">
              <button type="button" data-v24-row-others="" data-v24-clear="" onClick={() => onOpen('Others')} className={ROW}>
                <span className="text-style-body min-w-0 flex-1 text-text-primary">Others</span>
                <span className="text-style-body-small text-text-secondary">Sessions you shared</span>
                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-icon-secondary" />
              </button>
            </div>
          )}
          {!risk && <div role="listitem">{help}</div>}
        </div>
      </div>
    </div>
  )
}
