import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useChatSession } from '../chat/ChatSessionContext'
import { findGoal } from '../lib/onboarding'
import { allPlans } from './plans'
import { planState } from './progressV24'

/**
 * Design 24 (J547): inside a chat, which plan it belongs to and where that plan stands, one quiet line under the
 * header that goes to that plan on Progress. A chat that named no need shows nothing.
 */
export function ChatPlanLineV24() {
  const { allChats, openChatId } = useChatSession()
  const goal = allChats.find((c) => c.id === openChatId)?.goal
  const name = goal ? findGoal(goal)?.label : undefined
  if (!goal || !name) return null
  const plan = allPlans().find((p) => p.goal === goal)
  return (
    <Link to={`/wellness?plan=${goal}`} data-v24-chat-plan={goal} className="text-style-body-small u-press mx-20 flex min-h-[44px] items-center gap-4 text-text-secondary">
      <span className="min-w-0 truncate">
        <span className="text-text-primary">{plan?.name ?? name}</span> · {plan ? planState(plan) : 'not started'}
      </span>
      <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-icon-secondary" />
    </Link>
  )
}
