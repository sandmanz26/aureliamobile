import { ArrowLeft, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { useChatSession } from '../chat/ChatSessionContext'
import { readJourney } from '../lib/journey'
import { findGoal } from '../lib/onboarding'
import { AuraV24 } from './AuraV24'
import { ChatRowV24 } from './ChatRowV24'
import { DeleteChatV24 } from './DeleteChatV24'
import { FOCUS_V24, PlanScopeV24 } from './PlanScopeV24'
import { NewChatV24 } from './ProgressToolsV24'
import { planStartV24 } from './chapter'
import { allPlans, plansWithChats } from './plans'
import { NO_PLAN_SCOPE, PAGE_SHOWS, chatLine, countsV24, groupsByTime, listV24, pickerOrder, searchV24, whenV24 } from './progressV24'

/**
 * Design 24 (J537; made to hold a hundred in J548): every chat the person has had. Found by typing (a plain filter
 * over each chat's first words, on the device), by plan (the same control as Progress), and by when (quiet headers:
 * Today, This week, Earlier this month, then the month). Twenty at a time, with the count said. Deleting is here and
 * asks first. Each row is the one Progress uses. `?plan=` opens it on one plan, which is how Progress's "See all"
 * keeps its scope.
 */
export default function ChatsPageV24() {
  const navigate = useNavigate()
  const { search } = useLocation()
  const { allChats, openChatId, openChat, removeChat, reset } = useChatSession()
  const [now] = useState(() => Date.now())
  const [current] = useState(() => readJourney()?.goal ?? null)
  const found = plansWithChats(allPlans(), allChats.map((c) => c.goal), (goal) => planStartV24(goal, findGoal(goal)?.label ?? goal))
  const [order] = useState(() => pickerOrder(found, allChats, current).map((x) => x.goal))
  const place = (goal: string | null) => (order.indexOf(goal) < 0 ? order.length : order.indexOf(goal))
  const plans = [...found].sort((a, b) => place(a.goal) - place(b.goal))
  const [picked, setPicked] = useState<string | null>(() => {
    const asked = new URLSearchParams(search).get('plan')
    return found.some((x) => x.goal === asked) ? asked : null
  })
  const [typed, setTyped] = useState('')
  const [shows, setShows] = useState(PAGE_SHOWS)
  const [asking, setAsking] = useState<number | null>(null)
  const counts = countsV24(allChats)
  const scope = listV24(allChats, picked)
  const list = searchV24(scope, typed)
  const visible = list.slice(0, shows)
  const groups = groupsByTime(visible, now)
  const doomed = allChats.find((c) => c.id === asking)
  const filtered = typed.trim() !== '' || picked !== null
  return (
    <div data-v24-chats-page="" className="relative isolate mx-auto w-full max-w-[560px] px-20 pb-48 pt-16">
      <AuraV24 />
      <PageMeta title="Chats" />
      <div className="flex items-center gap-12">
        <button type="button" aria-label="Back" onClick={() => navigate(-1)} className={`u-press flex size-44 shrink-0 items-center justify-center rounded-full border border-border-subtle text-text-primary ${FOCUS_V24}`}><ArrowLeft size={18} aria-hidden="true" /></button>
        <h1 className="text-style-title-large min-w-0 flex-1 text-text-primary">Chats</h1>
        <NewChatV24 />
      </div>
      {allChats.length === 0 ? (
        <>
          <p className="text-style-body-small mt-8 text-text-secondary">Nothing here yet. A chat is kept once Aurelia has answered in it.</p>
          <button type="button" data-v24-chat-first="" onClick={() => { reset([]); navigate('/chat?state=empty') }} className={`v8-cta text-style-body u-press mt-16 flex min-h-[52px] w-full items-center justify-center rounded-full font-medium ${FOCUS_V24}`}>
            Start a chat
          </button>
        </>
      ) : (
        <>
          <label className="relative mt-12 block">
            <span className="sr-only">Search your chats</span>
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-16 top-1/2 -translate-y-1/2 text-icon-secondary" />
            <input
              type="search"
              data-v24-chat-search=""
              value={typed}
              onChange={(e) => { setTyped(e.target.value); setShows(PAGE_SHOWS) }}
              placeholder="Search your chats"
              className={`text-style-body min-h-[48px] w-full rounded-full border border-border-default bg-surface-default pl-40 pr-16 text-text-primary placeholder:text-text-secondary ${FOCUS_V24}`}
            />
          </label>
          <div className="mt-12 flex items-center justify-between gap-12">
            <PlanScopeV24 plans={plans} count={counts.of} total={counts.all} none={counts.none} withNone current={current} picked={picked} onPick={(goal) => { setPicked(goal); setShows(PAGE_SHOWS) }} title="Show chats of" />
            <p data-v24-chat-count="" aria-live="polite" className="text-style-body-small shrink-0 text-text-secondary">
              {list.length === 0 ? 'None' : visible.length < list.length ? `${visible.length} of ${list.length}` : list.length === 1 ? '1 chat' : `${list.length} chats`}
            </p>
          </div>
          {list.length === 0 && (
            <div data-v24-chats-none="" className="mt-16">
              <p className="text-style-body text-text-primary">{typed.trim() ? `No chat found for “${typed.trim()}”.` : picked === NO_PLAN_SCOPE ? 'Every chat has a plan.' : 'No chats in this plan yet.'}</p>
              <p className="text-style-body-small mt-4 text-text-secondary">{typed.trim() ? 'The search reads the first thing you wrote in each chat.' : 'A chat joins a plan when it is about that need.'}</p>
              {filtered && (
                <button type="button" data-v24-chat-clear="" onClick={() => { setTyped(''); setPicked(null); setShows(PAGE_SHOWS) }} className={`u-press text-style-body-small flex min-h-[44px] items-center text-text-primary underline underline-offset-4 ${FOCUS_V24}`}>
                  Show every chat
                </button>
              )}
            </div>
          )}
          {groups.map((g) => (
            <div key={g.label} data-v24-chat-group={g.label} role="group" aria-label={g.label}>
              <p aria-hidden="true" className="text-style-body-small mt-20 text-text-secondary">{g.label}</p>
              <div role="list" className="mt-8 flex flex-col gap-8">
                {g.chats.map((c) => (
                  <div role="listitem" key={c.id} className="flex items-center gap-4">
                    <div className="min-w-0 flex-1">
                      <ChatRowV24 id={c.id} title={c.title} when={c.id === openChatId ? 'Open now' : whenV24(c.at, now)} line={chatLine(c, plans, picked !== null)} goal={c.goal} yours={!!c.goal && c.goal === current} onOpen={() => { if (c.id !== openChatId) openChat(c.id); navigate('/chat') }} />
                    </div>
                    {c.id !== openChatId && <button type="button" aria-label={`Delete the chat “${c.title}”`} data-v24-chat-delete="" onClick={() => setAsking(c.id)} className={`u-press flex size-44 shrink-0 items-center justify-center rounded-full text-text-secondary ${FOCUS_V24}`}><Trash2 size={16} aria-hidden="true" /></button>}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {visible.length < list.length && (
            <button type="button" data-v24-chat-more="" onClick={() => setShows((n) => n + PAGE_SHOWS)} className={`u-press text-style-body-small mt-16 flex min-h-[48px] w-full items-center justify-center rounded-full border border-border-default bg-surface-default text-text-primary ${FOCUS_V24}`}>
              Show {Math.min(PAGE_SHOWS, list.length - visible.length)} more
            </button>
          )}
          <p className="text-style-body-small mt-20 text-text-secondary">Kept on this phone. Only you see them.</p>
        </>
      )}
      {doomed && <DeleteChatV24 title={doomed.title} onKeep={() => setAsking(null)} onDelete={() => { removeChat(doomed.id); setAsking(null) }} />}
    </div>
  )
}
