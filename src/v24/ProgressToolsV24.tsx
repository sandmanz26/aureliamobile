import { MessagesSquare, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useChatSession } from '../chat/ChatSessionContext'
import { readJourney } from '../lib/journey'

/**
 * Design 24's Progress (J547): the page's tools, beside its title. Two things a person does from here: start another
 * chat, and open the page where chats are managed (opened, deleted). Both 44px.
 */
export function ProgressToolsV24() {
  const navigate = useNavigate()
  const { reset, allChats } = useChatSession()
  // A person with no plan and no chat has one thing to do, and the page says it once, in gold.
  const [started] = useState(() => readJourney() !== null)
  const some = started || allChats.length > 0
  return (
    <div data-v24-progress-tools="" className="flex shrink-0 items-center gap-8">
      <Link to="/chats" aria-label="All chats" className="u-press flex size-44 items-center justify-center rounded-full border border-border-subtle bg-surface-default text-text-primary">
        <MessagesSquare size={18} aria-hidden="true" />
      </Link>
      {some && <button
        type="button"
        data-v24-progress-new=""
        onClick={() => {
          reset([])
          navigate('/chat?state=empty&from=progress')
        }}
        className="u-press text-style-body-small flex min-h-[44px] items-center gap-6 rounded-full border border-border-default bg-surface-default px-16 text-text-primary"
      >
        <Plus size={16} aria-hidden="true" />
        New chat
      </button>}
    </div>
  )
}
