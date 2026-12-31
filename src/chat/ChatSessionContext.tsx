import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { z } from 'zod'
import { readJson, writeJson } from '../lib/storage'
import { goalOfWords } from '../v24/plans'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import type { SessionRecord } from '../lib/sessions'
import { isPublished } from '../lib/sessions'
import { useAudioPlayer } from '../audio/AudioPlayerContext'

/** Delivery state, as a messaging app shows it: one tick sent, two ticks read. */
import type { Recommendation } from '../components/chat/RecommendationCard'
import { DEFAULT_DRAFT, OPENING_MESSAGES, RECOMMENDATIONS, messagesForSession, nextVersionLabel, sessionNameOf } from './thread'
import type { Draft, DraftVersion, Message, SessionState } from './thread'

const BACKDATED = 9 * 60_000

export interface ChatSessionValue {
  messages: Message[]
  setMessages: Dispatch<SetStateAction<Message[]>>
  applied: string[]
  setApplied: Dispatch<SetStateAction<string[]>>
  /**
   * The changes Aurelia proposes in this thread. The demo deck everywhere,
   * except a v4 first session, which proposes changes for the person's own
   * goal (U050). Swapping it re-selects all of it, as a new deck arrives.
   */
  deck: Recommendation[]
  replaceDeck: (deck: Recommendation[]) => void
  sessionState: SessionState
  setSessionState: Dispatch<SetStateAction<SessionState>>
  progress: number
  setProgress: Dispatch<SetStateAction<number>>
  deckOpen: boolean
  setDeckOpen: Dispatch<SetStateAction<boolean>>
  /** Which session the thread is about. Null is a new one. */
  sessionSlug: string | null
  /** What it is building, and where that goes when it is built. */
  draft: Draft
  setDraft: Dispatch<SetStateAction<Draft>>
  /** Every cut this thread has made, oldest first. */
  versions: DraftVersion[]
  /** Which of them the card, the transport and Publish are pointed at. Not
   *  always the newest — reverting moves it back without deleting anything. */
  currentVersionId: string | null
  /** Start a new cut. Called when a build starts rather than when it finishes,
   *  so the history can show the one being made. */
  addVersion: (change: string) => { versionId: string; label: string; slug: string }
  /**
   * The cut that is live, or null if this thread has never published.
   *
   * Compared against `currentVersionId` it answers the only question the
   * Publish control needs: nothing published yet, published and unchanged, or
   * published and moved on since.
   */
  publishedVersionId: string | null
  /** Called when the publish sheet finishes: what is live is what is current. */
  markPublished: () => void
  /** Taken down. Nothing is live, so the thread offers Publish again. */
  markUnpublished: () => void
  /** Point the draft back at an earlier cut of this thread's own making. */
  revertTo: (id: string) => void
  /**
   * Point the draft at a named cut from anywhere — the Chapters tab lists the
   * catalogue's versions, which are not this thread's `versions` and carry
   * their own ids, so it cannot go through `revertTo`.
   */
  pointAt: (cut: { id: string; label: string; slug: string }) => void
  /** Rename the session: every cut keeps its own version, under the new name. */
  renameSession: (name: string) => void
  /** Open an existing session's conversation, already made. */
  openSession: (session: SessionRecord) => void
  /** Next message id. A function rather than the ref itself: handing out a
   *  ref invites callers to mutate a hook's return value. */
  nextMessageId: () => number
  /** Back to a starting thread — the demo conversation unless given one. */
  reset: (opening?: Message[]) => void
  /**
   * J535: the conversations kept beside the one that is open. Starting a new conversation (any door that calls
   * `reset`) keeps the one that was open, if the person said something in it and got an answer; `openChat` goes back
   * to one, with its thread, its session and its versions. In memory, like the thread itself: a reload starts clean.
   */
  chats: ChatKept[]
  openChat: (id: number) => void
  /** J537: take one conversation off the list. */
  removeChat: (id: number) => void
  /** J537: every conversation, the open one first (if it is one yet). Lists and counts read this, not `chats`. */
  allChats: ChatKept[]
  /** The number of the conversation that is open. */
  openChatId: number
}

/** A kept conversation, as the list shows it. */
export interface ChatKept {
  id: number
  /** The person's first words in it. */
  title: string
  /** When its last message was written. */
  at: number
  /** J537: the need it is about (a goal id), read from the person's words, so Progress can show it with its plan. */
  goal: string | null
  snap: ChatSnap
}
interface ChatSnap {
  messages: Message[]
  publishedVersionId: string | null
  applied: string[]
  deck: Recommendation[]
  sessionSlug: string | null
  draft: Draft
  versions: DraftVersion[]
  currentVersionId: string | null
  nextId: number
  nextVersionNo: number
}

/** A conversation is kept if it is one: the person wrote in it and it answered. The demo thread is not theirs. */
function asKept(id: number, snap: ChatSnap): ChatKept | null {
  if (snap.messages === OPENING_MESSAGES) return null
  const first = snap.messages.find((m) => m.from === 'user' && m.text.trim())
  if (!first || !snap.messages.some((m) => m.from === 'aurelia' && m.id > first.id)) return null
  const said = snap.messages.filter((m) => m.from === 'user').map((m) => m.text)
  return { id, title: first.text.trim().slice(0, 60), at: snap.messages[snap.messages.length - 1].at, goal: goalOfWords(said, null), snap }
}

const CHATS_KEY = 'aurelia.v24.chats'
interface StoredChats { next: number; chats: ChatKept[]; open: ChatKept | null }
const keptSchema = z.object({ id: z.number(), title: z.string(), at: z.number(), goal: z.string().nullable(), snap: z.object({ messages: z.array(z.object({ id: z.number(), from: z.enum(['aurelia', 'user']), text: z.string(), at: z.number() }).passthrough()) }).passthrough() })
const chatsSchema = z.object({ next: z.number().int().min(1), chats: z.array(keptSchema).max(200), open: keptSchema.nullable() })
const readChats = (): StoredChats => readJson<StoredChats>(CHATS_KEY, chatsSchema as unknown as z.ZodType<StoredChats>, { next: 1, chats: [], open: null })
const writeChats = (v: StoredChats) => writeJson(CHATS_KEY, v)

/** Exported for the admin Simulation Board's read-only scripted provider (U294); the app uses ChatSessionProvider. */
export const ChatSessionContext = createContext<ChatSessionValue | null>(null)

/**
 * The version the demo thread opens with.
 *
 * [OPENING_MESSAGES] say "the sleep meditation we created", so one already
 * exists — history that started empty would contradict the first line of the
 * conversation. [DEFAULT_DRAFT] names it, and these two have to agree.
 */
function demoBaseline(): DraftVersion {
  return {
    id: 'v0',
    label: DEFAULT_DRAFT.title,
    change: 'The cut you have been listening to',
    at: Date.now() - BACKDATED,
    slug: DEFAULT_DRAFT.slug,
  }
}

/**
 * The cockpit thread, held above the router.
 *
 * A session being built is not screen state. Generating one, applying changes
 * and then going off to play it are three steps of the same task, and for a
 * while the second step was thrown away by the third: /chat unmounted on
 * navigation, its useState went with it, and coming back handed the user a
 * fresh conversation with nothing to publish.
 *
 * In memory rather than storage, which matches how the rest of the app treats
 * a visit: it survives moving around the product, and a reload starts over.
 * When there is a backend this is what a draft session persists into.
 */
export function ChatSessionProvider({ children }: { children: ReactNode }) {
  const { stop } = useAudioPlayer()
  const [messages, setMessages] = useState<Message[]>(OPENING_MESSAGES)
  // What is live. Seeded per thread: a catalogue session that is already out
  // in the world opens on the cut people can hear, a draft on nothing.
  const [publishedVersionId, setPublishedVersionId] = useState<string | null>(null)
  const [applied, setApplied] = useState<string[]>(RECOMMENDATIONS.map((item) => item.id))
  const [deck, setDeck] = useState<Recommendation[]>(RECOMMENDATIONS)
  const replaceDeck = useCallback((next: Recommendation[]) => {
    setDeck(next)
    setApplied(next.map((item) => item.id))
  }, [])
  const [sessionState, setSessionState] = useState<SessionState>('idle')
  const [progress, setProgress] = useState(0)
  const [deckOpen, setDeckOpen] = useState(false)
  const [sessionSlug, setSessionSlug] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft>(DEFAULT_DRAFT)
  const [versions, setVersions] = useState<DraftVersion[]>(() => [demoBaseline()])
  const [currentVersionId, setCurrentVersionId] = useState<string | null>('v0')
  const nextId = useRef(OPENING_MESSAGES.length + 1)
  const nextVersionNo = useRef(1)
  const nextMessageId = useCallback(() => nextId.current++, [])

  // J535: more than one conversation. The open one is the state above; the others wait here.
  // J537: kept on the device, with the one that was open when the page was left, so a reload loses none of them.
  const [stored] = useState(readChats)
  const [chats, setChats] = useState<ChatKept[]>(() => (stored.open ? [stored.open, ...stored.chats.filter((c) => c.id !== stored.open!.id)] : stored.chats))
  const chatNo = useRef(stored.next)
  const [openChatId, setOpenChatId] = useState(stored.next)
  const live = useRef<ChatSnap | null>(null)
  // A layout effect, so it is current before any screen's own effect starts a new conversation.
  useLayoutEffect(() => {
    live.current = { messages, publishedVersionId, applied, deck, sessionSlug, draft, versions, currentVersionId, nextId: nextId.current, nextVersionNo: nextVersionNo.current }
  })
  /** Keep the open conversation, if it is one: the person wrote in it and it answered. The demo thread is not theirs. */
  const keep = useCallback(() => {
    const kept = live.current && asKept(chatNo.current, live.current)
    if (kept) setChats((list) => [kept, ...list.filter((c) => c.id !== kept.id)])
  }, [])
  const removeChat = useCallback((id: number) => setChats((list) => list.filter((c) => c.id !== id)), [])
  useEffect(() => {
    const open = asKept(chatNo.current, { messages, publishedVersionId, applied, deck, sessionSlug, draft, versions, currentVersionId, nextId: nextId.current, nextVersionNo: nextVersionNo.current })
    writeChats({ next: Math.max(chatNo.current + 1, ...chats.map((c) => c.id + 1)), chats, open })
  }, [chats, messages, publishedVersionId, applied, deck, sessionSlug, draft, versions, currentVersionId])

  /**
   * Records the cut a build is making.
   *
   * The label comes off the newest version rather than the current one: revert
   * to v1.2 with a v1.4 in the list and the next change is v1.5, not a second
   * v1.3. History stays a list rather than a tree, which is the right shape for
   * a demo and the only one a single card can point at honestly.
   *
   * With nothing in the list the draft's own name is the first cut — a Quick
   * Start arrives as v1.0 and that *is* the version, not the thing before it.
   */
  const addVersion = useCallback(
    (change: string) => {
      const label = versions.length ? nextVersionLabel(versions[versions.length - 1].label) : draft.title
      const id = `v${nextVersionNo.current++}`
      setVersions((list) => [...list, { id, label, change, at: Date.now(), slug: draft.slug }])
      setCurrentVersionId(id)
      setDraft((current) => ({ ...current, title: label }))
      return { versionId: id, label, slug: draft.slug }
    },
    [versions, draft],
  )

  const renameSession = useCallback((name: string) => {
    const renamed = (label: string) => name + label.slice(sessionNameOf(label).length)
    setVersions((list) => list.map((v) => ({ ...v, label: renamed(v.label) })))
    setDraft((current) => ({ ...current, title: renamed(current.title) }))
  }, [])

  const markPublished = useCallback(() => {
    setPublishedVersionId((current) => currentVersionId ?? current)
  }, [currentVersionId])

  const markUnpublished = useCallback(() => {
    setPublishedVersionId(null)
  }, [])

  const pointAt = useCallback((cut: { id: string; label: string; slug: string }) => {
    setCurrentVersionId(cut.id)
    setDraft({ title: cut.label, slug: cut.slug })
  }, [])

  const revertTo = useCallback(
    (id: string) => {
      const version = versions.find((item) => item.id === id)
      if (!version) return
      pointAt({ id, label: version.label, slug: version.slug })
    },
    [versions, pointAt],
  )

  /**
   * Opening the session you are already in is a no-op, and that is the whole
   * point: you go off to play it, or to its creator's profile, and coming back
   * returns the thread exactly as you left it rather than rebuilding it under
   * you. Same bargain as `load()` on the audio player.
   */
  const openSession = useCallback((session: SessionRecord) => {
    setSessionSlug((current) => {
      if (current === session.slug) return current
      // Same reason as reset(): the header must not keep announcing the
      // session you were on before this one.
      stop()
      // 'v0' is the baseline this sets below. A published session opens with
      // that cut live, so Publish stays hidden until something is built; a
      // draft opens with nothing live, so it offers Publish.
      setPublishedVersionId(isPublished(session) ? 'v0' : null)
      const opening = messagesForSession(session)
      setMessages(opening)
      setDeck(RECOMMENDATIONS)
      setApplied(RECOMMENDATIONS.map((item) => item.id))
      setSessionState('idle')
      setProgress(0)
      // Laid open, not folded. A folded deck is Aurelia handing over a
      // proposal; this session exists, so its changes are what you came to
      // look at.
      setDeckOpen(true)
      // What the cockpit is working on *is* this session now, so the progress
      // card and Ready to play follow it rather than a literal.
      setDraft({ title: session.title, slug: session.slug })
      // A session you can open is a cut that already exists, so history starts
      // with it rather than empty; the next build is its v2.
      setVersions([
        {
          id: 'v0',
          label: session.title,
          change: session.published === false ? 'Built, not published yet' : 'The published cut',
          at: Date.now() - BACKDATED,
          slug: session.slug,
        },
      ])
      setCurrentVersionId('v0')
      nextVersionNo.current = 1
      nextId.current = opening.length + 1
      return session.slug
    })
  }, [stop])

  /**
   * Put the thread back to a starting state.
   *
   * With nothing passed it opens on the demo conversation, which is what "New
   * session" means: a cockpit with an empty scroll is a worse first screen
   * than one already mid-conversation, and [DEFAULT_DRAFT] names the session
   * those messages are about — the two have to agree.
   *
   * The entry points that write their own opening — a Quick Start card, a
   * Recreate — pass it here rather than clearing and then setting, so the
   * thread never renders somebody else's conversation on the way to theirs.
   */
  const reset = useCallback((opening: Message[] = OPENING_MESSAGES) => {
    // J535: the conversation that was open is kept, and the new one gets its own number.
    keep()
    chatNo.current += 1
    setOpenChatId(chatNo.current)
    // The cockpit's mini player names "the session running in this
    // conversation", and it is driven by the audio player rather than by the
    // thread — so a track loaded before this thread existed kept sitting in
    // the header. Recreate "Soft Reset" while Sleep meditation was loaded and
    // the sticky card read Sleep meditation, over a thread plainly about
    // something else. Clearing it here rather than at the three doors that
    // call reset(), so a fourth door cannot forget.
    stop()
    setPublishedVersionId(null)
    setMessages(opening)
    setDeck(RECOMMENDATIONS)
    setApplied(RECOMMENDATIONS.map((item) => item.id))
    setSessionState('idle')
    setProgress(0)
    setDeckOpen(false)
    setSessionSlug(null)
    setDraft(DEFAULT_DRAFT)
    // A door that writes its own opening is starting something that does not
    // exist yet, so it has no history; the demo thread's does, because its
    // first line says so.
    const own = opening !== OPENING_MESSAGES
    setVersions(own ? [] : [demoBaseline()])
    setCurrentVersionId(own ? null : 'v0')
    nextVersionNo.current = 1
    nextId.current = opening.length + 1
  }, [stop, keep])

  const allChats = useMemo(() => {
    const open = asKept(openChatId, { messages, publishedVersionId, applied, deck, sessionSlug, draft, versions, currentVersionId, nextId: 0, nextVersionNo: 0 })
    return open ? [open, ...chats.filter((c) => c.id !== openChatId)] : chats
  }, [openChatId, chats, messages, publishedVersionId, applied, deck, sessionSlug, draft, versions, currentVersionId])

  const openChat = useCallback((id: number) => {
    const target = chats.find((c) => c.id === id)
    if (!target) return
    keep()
    stop()
    const t = target.snap
    setChats((list) => list.filter((c) => c.id !== id))
    chatNo.current = id
    setOpenChatId(id)
    setMessages(t.messages)
    setPublishedVersionId(t.publishedVersionId)
    setApplied(t.applied)
    setDeck(t.deck)
    setSessionState('idle')
    setProgress(0)
    setDeckOpen(false)
    setSessionSlug(t.sessionSlug)
    setDraft(t.draft)
    setVersions(t.versions)
    setCurrentVersionId(t.currentVersionId)
    nextId.current = t.nextId
    nextVersionNo.current = t.nextVersionNo
  }, [chats, keep, stop])

  const value = useMemo<ChatSessionValue>(
    () => ({
      messages, setMessages,
      applied, setApplied,
      deck, replaceDeck,
      sessionState, setSessionState,
      progress, setProgress,
      deckOpen, setDeckOpen,
      sessionSlug, openSession,
      draft, setDraft,
      versions, currentVersionId, publishedVersionId, markPublished, markUnpublished, addVersion, revertTo, pointAt, renameSession,
      nextMessageId,
      reset,
      chats, openChat, removeChat, allChats, openChatId,
    }),
    [
      messages, applied, deck, replaceDeck, sessionState, progress, deckOpen, sessionSlug, openSession, draft,
      versions, currentVersionId, publishedVersionId, markPublished, markUnpublished, addVersion, revertTo, pointAt, renameSession, nextMessageId, reset, chats, openChat, removeChat, allChats, openChatId,
    ],
  )

  return <ChatSessionContext.Provider value={value}>{children}</ChatSessionContext.Provider>
}

export function useChatSession() {
  const context = useContext(ChatSessionContext)
  if (!context) throw new Error('useChatSession must be used inside ChatSessionProvider')
  return context
}

/** The session where there may be none: a page rendered on its own (a test, a story) still draws, with no chats. */
export function useChatSessionIfAny() {
  return useContext(ChatSessionContext)
}
