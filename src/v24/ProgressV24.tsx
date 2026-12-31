import { ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useChatSession } from '../chat/ChatSessionContext'
import { readJourney } from '../lib/journey'
import { storyData } from '../lib/journeyStory'
import { findGoal, onboardingAnswers } from '../lib/onboarding'
import { readSources } from '../lib/sourceSync'
import { riskToday } from '../v18/store'
import { LineV23 } from '../v23/LineV23'
import { progressV23, rowsV23, type RowV23 } from '../v23/progress'
import { HelpRowV24, NightV24, WeekV24 } from './CareV24'
import { NextChapterV24 } from './NextChapterV24'
import { planStartV24 } from './chapter'
import { allPlans, openPlan, plansWithChats } from './plans'
import { GROUP_SHOWS, chatMeta, groupsV24 } from './progressV24'

/**
 * Design 24's Progress (J547). One question first: where am I, and what is next? Then the thing the person came to
 * find: their chats, each under the plan it belongs to, with that plan's chapters said once.
 *
 * Top to bottom: the plan picker (only with more than one plan), the plan the person is on (its sentence, its line,
 * the next chapter with the page's one gold action), the chats under their plans, the week in words, and a quiet
 * group for the rest (the journey, the data sources, others, help). Every card is one tap; a chat opened from here
 * comes back here.
 */
const TAB = 'text-style-body u-press flex min-h-[44px] shrink-0 items-center whitespace-nowrap border-b-2'
const ROW = 'u-press flex min-h-[52px] w-full items-center gap-8 text-left'
const HEAD = 'text-style-title text-text-primary'

export default function ProgressV24({ onOpen }: { onOpen: (view: RowV23['view'] | 'Others') => void }) {
  const navigate = useNavigate()
  const { allChats, openChatId, openChat } = useChatSession()
  const [journey, setJourney] = useState(readJourney)
  const [picked, setPicked] = useState<string | null>(null)
  const [now] = useState(() => Date.now())
  const [risk] = useState(() => riskToday())
  const found = plansWithChats(allPlans(), allChats.map((c) => c.goal), (goal) => planStartV24(goal, findGoal(goal)?.label ?? goal))
  // The picker keeps the order it opened with: going to a plan must not move the words under the finger.
  const [order] = useState(() => found.map((x) => x.goal))
  const place = (goal: string | null) => (order.indexOf(goal) < 0 ? order.length : order.indexOf(goal))
  const plans = [...found].sort((a, b) => place(a.goal) - place(b.goal))
  const story = useMemo(() => storyData(journey?.checkIns ?? []), [journey])
  const p = useMemo(() => progressV23(journey, story), [journey, story])
  const sources = useMemo(() => Object.values(readSources(onboardingAnswers()?.wearable)).filter((v) => v !== null).length, [])
  const groups = groupsV24(allChats, plans, picked)

  // Picking a plan goes to it: it becomes the plan the person is on, so the summary and the next chapter are its own.
  const pick = (goal: string | null) => {
    const plan = goal ? plans.find((x) => x.goal === goal) : undefined
    if (plan) setJourney(openPlan(plan))
    setPicked(plan ? goal : null)
    window.scrollTo(0, 0)
  }
  const open = (id: number) => {
    if (id !== openChatId) openChat(id)
    navigate('/chat?from=progress')
  }

  return (
    <div data-v23-progress={p.first ? 'new' : 'plan'} data-v24-progress-page="" className="mx-auto w-full max-w-[560px]">
      {plans.length > 1 && (
        <div role="group" aria-label="Plan" data-v24-plan-picker="" className="-mx-20 flex gap-24 overflow-x-auto border-b border-border-subtle px-20 lg:mx-0 lg:px-0">
          {[{ goal: null as string | null, name: 'All' }, ...plans.map((x) => ({ goal: x.goal, name: x.name }))].map((t) => (
            <button
              key={t.goal ?? 'all'}
              type="button"
              aria-pressed={picked === t.goal}
              data-v24-plan-tab={t.goal ?? 'all'}
              onClick={() => pick(t.goal)}
              className={`${TAB} ${picked === t.goal ? 'border-interactive-primary text-text-primary' : 'border-transparent text-text-secondary'}`}
            >
              {t.name}
            </button>
          ))}
        </div>
      )}

      <section data-v24-summary="" aria-label={journey ? `Your plan, ${journey.name}` : 'Your plan'} className={plans.length > 1 ? 'mt-24' : 'mt-8'}>
        <p className="text-style-body-small text-text-secondary">{journey ? `Your plan · ${journey.name}` : 'Your plan'}</p>
        <p data-v23-sentence="" className="text-style-headline mt-4 text-balance text-text-primary">{journey && p.first ? 'Your path starts here.' : p.sentence}</p>
        {/* With no check-in there is no line to draw; an empty one would only be empty space. */}
        {!p.first && <LineV23 p={p} height={84} caption="text-style-body-small" />}
        {journey && <NightV24 key={`night-${journey.goal}`} journey={journey} />}
        {journey ? (
          <div className={p.first ? '-mt-8' : '-mt-4'}>
            <NextChapterV24 key={`next-${journey.goal}`} journey={journey} at="progress" />
          </div>
        ) : (
          <Link to="/chat" data-v24-start="" className="v8-cta text-style-body u-press mt-16 flex min-h-[52px] w-full items-center justify-center rounded-full font-medium">
            Start a chat
          </Link>
        )}
        {risk && (
          <div className="mt-16">
            <HelpRowV24 at="progress" />
          </div>
        )}
      </section>

      <section data-v24-chatlist="" aria-labelledby="v24p-chats" className="mt-40">
        <h2 id="v24p-chats" className={HEAD}>
          {picked ? 'Chats in this plan' : 'Your chats'}
        </h2>
        {allChats.length === 0 && !picked && <p className="text-style-body-small mt-12 text-text-secondary">No chats yet. A chat is kept here once Aurelia has answered in it.</p>}
        {groups.map((g, i) => {
          const shown = picked ? g.chats : g.chats.slice(0, GROUP_SHOWS)
          return (
            <div key={g.goal ?? 'none'} data-v24-group={g.goal ?? 'none'} className={i ? 'mt-24' : 'mt-12'}>
              {picked ? (
                <p className="text-style-body-small text-text-secondary">{g.chapters}</p>
              ) : g.goal ? (
                <button type="button" data-v24-group-open="" onClick={() => pick(g.goal)} className="text-style-body-small u-press flex min-h-[44px] w-full items-center text-left text-text-secondary">
                  <span className="min-w-0 flex-1 truncate">
                    <span className="text-text-primary">{g.name}</span> · {g.chapters}
                  </span>
                  <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-icon-secondary" />
                </button>
              ) : (
                <p className="text-style-body-small flex min-h-[44px] items-center text-text-primary">{g.name}</p>
              )}
              {g.chats.length === 0 && <p className="text-style-body-small mt-8 text-text-secondary">No chats in this plan yet.</p>}
              <ul className="mt-4 flex flex-col gap-8">
                {shown.map((c) => (
                  <li key={c.id}>
                    <button type="button" data-v24-chat-card={c.id} data-v24-clear="" onClick={() => open(c.id)} className="u-press flex min-h-[64px] w-full items-center gap-12 rounded-16 border border-border-subtle bg-surface-default px-16 py-10 text-left">
                      <span className="min-w-0 flex-1">
                        <span className="text-style-body block truncate text-text-primary">{c.title}</span>
                        <span className="text-style-body-small block truncate text-text-secondary">{chatMeta(c, c.id === openChatId, now)}</span>
                      </span>
                      <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-icon-secondary" />
                    </button>
                  </li>
                ))}
              </ul>
              {!picked && g.goal && g.chats.length > GROUP_SHOWS && (
                <button type="button" data-v24-group-all="" onClick={() => pick(g.goal)} className="text-style-body-small u-press flex min-h-[44px] items-center gap-4 text-text-primary">
                  All {g.chats.length} chats in this plan
                  <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-icon-secondary" />
                </button>
              )}
            </div>
          )
        })}
      </section>

      {journey && <WeekV24 key={`week-${journey.goal}`} journey={journey} />}

      <section data-v24-more="" aria-labelledby="v24p-more" className="mt-40">
        <h2 id="v24p-more" className={HEAD}>
          More
        </h2>
        <ul className="mt-4">
          {rowsV23(story.chaptersDone, p.first, sources).map((r, i) => (
            <li key={r.view} className={i ? 'border-t border-border-subtle' : ''}>
              <button type="button" data-v23-row={r.view} onClick={() => onOpen(r.view)} className={ROW}>
                <span className="text-style-body min-w-0 flex-1 text-text-primary">{r.label}</span>
                <span className="text-style-body-small text-text-secondary">{r.value}</span>
                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-icon-secondary" />
              </button>
            </li>
          ))}
          <li className="border-t border-border-subtle">
            <button type="button" data-v24-row-others="" onClick={() => onOpen('Others')} className={ROW}>
              <span className="text-style-body min-w-0 flex-1 text-text-primary">Others</span>
              <span className="text-style-body-small text-text-secondary">What your sessions did for people</span>
              <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-icon-secondary" />
            </button>
          </li>
        </ul>
        {!risk && (
          <div className="mt-12">
            <HelpRowV24 at="progress" />
          </div>
        )}
      </section>
    </div>
  )
}
