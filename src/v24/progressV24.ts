import type { Journey } from '../lib/journey'
import { count } from './overview'

/**
 * Design 24's Progress (J547), the rules. Pure.
 *
 * The model: a chat is a conversation; a plan is one need; a chat belongs to the plan of the need it is about. The
 * person can have many chats, so Progress lists them, under the plan each belongs to. What is known about chapters is
 * known for a plan, not for one chat (a check-in is kept on the plan), so the chapters are said once, on the plan's
 * line, and never as a number on a chat. A chat says only what is its own: its first words, when, and whether a
 * session was built in it.
 */
export interface ChatLike {
  id: number
  title: string
  at: number
  goal: string | null
  snap: { versions?: unknown[] }
}

export interface ChatGroup<C extends ChatLike = ChatLike> {
  /** The need's id, or null for chats that named no need. */
  goal: string | null
  name: string
  /** What is true of the plan's chapters, from its check-ins. Empty for the group with no plan. */
  chapters: string
  chats: C[]
}

/** The plan's chapters in words. A check-in is a chapter done; the next one is the one after. */
export function chapterLine(plan: Pick<Journey, 'checkIns'>): string {
  const n = plan.checkIns.length
  return n === 0 ? 'Not started yet' : `${count(n, 'chapter')} done · chapter ${n + 1} is next`
}

export const NO_PLAN = 'No plan yet'

/**
 * Every chat, newest first, under its plan. Plans come in the order of their newest chat; chats that named no need
 * come last. With a plan picked, only that plan (shown even with no chat, so the page can say so).
 */
export function groupsV24<C extends ChatLike>(chats: C[], plans: Pick<Journey, 'goal' | 'name' | 'checkIns'>[], picked: string | null): ChatGroup<C>[] {
  const sorted = [...chats].sort((a, b) => b.at - a.at)
  const planOf = (goal: string | null) => (goal ? plans.find((p) => p.goal === goal) : undefined)
  if (picked) {
    const plan = planOf(picked)
    return plan ? [{ goal: picked, name: plan.name, chapters: chapterLine(plan), chats: sorted.filter((c) => c.goal === picked) }] : []
  }
  const groups: ChatGroup<C>[] = []
  const loose: C[] = []
  for (const c of sorted) {
    const plan = planOf(c.goal)
    if (!plan) {
      loose.push(c)
      continue
    }
    const g = groups.find((x) => x.goal === plan.goal)
    if (g) g.chats.push(c)
    else groups.push({ goal: plan.goal, name: plan.name, chapters: chapterLine(plan), chats: [c] })
  }
  if (loose.length) groups.push({ goal: null, name: NO_PLAN, chapters: '', chats: loose })
  return groups
}

/** A session was built in this chat: it holds at least one cut. */
export const builtV24 = (c: ChatLike) => (c.snap.versions?.length ?? 0) > 0

export function whenV24(at: number, now: number): string {
  const min = Math.floor((now - at) / 60_000)
  if (min < 1) return 'Just now'
  if (min < 60) return `${min} min ago`
  const h = Math.floor(min / 60)
  return h < 24 ? `${h} h ago` : `${Math.floor(h / 24)} d ago`
}

/** The line under a chat's first words: when, and that a session was built here if one was. Nothing else is known. */
export const chatMeta = (c: ChatLike, open: boolean, now: number) => [open ? 'Open now' : whenV24(c.at, now), builtV24(c) ? 'Session built here' : null].filter(Boolean).join(' · ')

/** How many chats a plan's group shows before "All n chats". */
export const GROUP_SHOWS = 3
