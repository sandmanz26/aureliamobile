import { ArrowLeft, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { useChatSession } from '../chat/ChatSessionContext'
import { findGoal } from '../lib/onboarding'
import { ChatRowV24 } from './ChatRowV24'
import { NewChatV24 } from './ProgressToolsV24'
import { planStartV24 } from './chapter'
import { allPlans, plansWithChats } from './plans'
import { chatLine, listV24, whenV24 } from './progressV24'

/**
 * Design 24 (J537): every chat the person has had, in one place they can find: from Me, from Create and from
 * Progress, not only from inside a chat. Each row says what it was about, which plan it belongs to and when; a tap
 * opens it as it was left. Kept on the device. The row and the New chat pill are the ones Progress uses (J547).
 */
export default function ChatsPageV24() {
  const navigate = useNavigate()
  const { allChats, openChatId, openChat, removeChat, reset } = useChatSession()
  const list = listV24(allChats, null)
  const [now] = useState(() => Date.now())
  const plans = plansWithChats(allPlans(), allChats.map((c) => c.goal), (goal) => planStartV24(goal, findGoal(goal)?.label ?? goal))
  return (
    <div data-v24-chats-page="" className="mx-auto w-full max-w-[560px] px-20 pb-48 pt-16">
      <PageMeta title="Chats" />
      <div className="flex items-center gap-12">
        <button type="button" aria-label="Back" onClick={() => navigate(-1)} className="u-press flex size-44 shrink-0 items-center justify-center rounded-full border border-border-subtle text-text-primary"><ArrowLeft size={18} aria-hidden="true" /></button>
        <h1 className="text-style-title-large min-w-0 flex-1 text-text-primary">Chats</h1>
        <NewChatV24 />
      </div>
      <p className="text-style-body-small mt-8 text-text-secondary">{list.length === 0 ? 'Nothing here yet. A chat is kept once Aurelia has answered in it.' : 'Kept on this phone. Only you see them.'}</p>
      {list.length === 0 && (
        <button type="button" data-v24-chat-first="" onClick={() => { reset([]); navigate('/chat?state=empty') }} className="v8-cta text-style-body u-press mt-16 flex min-h-[52px] w-full items-center justify-center rounded-full font-medium">
          Start a chat
        </button>
      )}
      {list.length > 0 && (
        <div role="list" className="mt-16 flex flex-col gap-8">
          {list.map((c) => (
            <div role="listitem" key={c.id} className="flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <ChatRowV24 id={c.id} title={c.title} when={c.id === openChatId ? 'Open now' : whenV24(c.at, now)} line={chatLine(c, plans, false)} onOpen={() => { if (c.id !== openChatId) openChat(c.id); navigate('/chat') }} />
              </div>
              {c.id !== openChatId && <button type="button" aria-label={`Delete the chat “${c.title}”`} data-v24-chat-delete="" onClick={() => removeChat(c.id)} className="u-press flex size-44 shrink-0 items-center justify-center rounded-full text-text-secondary"><Trash2 size={16} aria-hidden="true" /></button>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
