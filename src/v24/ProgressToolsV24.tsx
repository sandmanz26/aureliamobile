import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useChatSession } from '../chat/ChatSessionContext'
import { readJourney } from '../lib/journey'

/**
 * Design 24 (J547): "New chat", the same outline pill beside the title on Progress and on the Chats page. Not gold:
 * the gold action of Progress is the next chapter. A person with no plan and no chat has one thing to do, and the
 * page says it once, in gold, so the pill is not shown then.
 */
export function NewChatV24({ back }: { back?: 'progress' }) {
  const navigate = useNavigate()
  const { reset, allChats } = useChatSession()
  const [started] = useState(() => readJourney() !== null)
  if (!started && allChats.length === 0) return null
  return (
    <button
      type="button"
      data-v24-chat-new=""
      onClick={() => {
        reset([])
        navigate(`/chat?state=empty${back ? `&from=${back}` : ''}`)
      }}
      className="u-press text-style-body-small flex min-h-[44px] shrink-0 items-center gap-6 rounded-full border border-border-default bg-surface-default px-16 text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interactive-primary"
    >
      <Plus size={16} aria-hidden="true" />
      New chat
    </button>
  )
}

/** The tools beside Progress's title. */
export const ProgressToolsV24 = () => <NewChatV24 back="progress" />
