import { useMemo, type ReactNode } from 'react'
import { ChatSessionContext } from '../chat/ChatSessionContext'
import type { Message } from '../chat/thread'
import { scriptedSession } from './scriptedSession'

/** The real ChatSessionContext, with the scripted read-only value (see scriptedSession). */
export function SimChatSessionProvider({ messages, children }: { messages: Message[]; children: ReactNode }) {
  const value = useMemo(() => scriptedSession(messages), [messages])
  return <ChatSessionContext.Provider value={value}>{children}</ChatSessionContext.Provider>
}
