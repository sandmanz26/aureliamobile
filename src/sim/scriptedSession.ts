import type { ChatSessionValue } from '../chat/ChatSessionContext'
import { DEFAULT_DRAFT, RECOMMENDATIONS, type Message } from '../chat/thread'

const noop = () => {}

/**
 * The real chat session context, fed from a script (U294). It holds the simulated thread's messages
 * and nothing else: every setter is a no-op, so the replay owns the thread, and nothing here reads
 * or writes storage, calls the network or navigates.
 */
export function scriptedSession(messages: Message[]): ChatSessionValue {
  return {
    messages,
    setMessages: noop,
    applied: [],
    setApplied: noop,
    deck: RECOMMENDATIONS,
    replaceDeck: noop,
    sessionState: 'idle',
    setSessionState: noop,
    progress: 0,
    setProgress: noop,
    deckOpen: false,
    setDeckOpen: noop,
    sessionSlug: null,
    draft: DEFAULT_DRAFT,
    setDraft: noop,
    versions: [],
    currentVersionId: null,
    addVersion: () => ({ versionId: 'sim', label: 'sim', slug: DEFAULT_DRAFT.slug }),
    publishedVersionId: null,
    markPublished: noop,
    markUnpublished: noop,
    revertTo: noop,
    pointAt: noop,
    renameSession: noop,
    openSession: noop,
    nextMessageId: () => 0,
    reset: noop,
    chats: [],
    openChat: noop,
    removeChat: noop,
    allChats: [],
    openChatId: 1,
  }
}
