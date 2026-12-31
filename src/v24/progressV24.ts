import type { Journey } from '../lib/journey'

/**
 * Design 24's Progress (J547), the rules. Pure.
 *
 * The model: a chat is a conversation; a plan is one need; a chat belongs to the plan of the need it is about. The
 * person can have many chats, so Progress lists them. What is known about chapters is known for a plan, not for one
 * chat (a check-in is kept on the plan), so a chat's card names its plan and where that plan stands, never a chapter
 * number of its own. What is a chat's own: its first words, when, and the session built in it, if one was.
 */
export interface ChatLike {
  id: number
  title: string
  at: number
  goal: string | null
  snap: { versions?: unknown[]; draft?: { title?: string } }
}
type Plan = Pick<Journey, 'goal' | 'name' | 'checkIns'>

/** Where a plan stands, from its check-ins: a check-in is a chapter done, the next one is the one after. */
export const planState = (plan: Pick<Journey, 'checkIns'>) => (plan.checkIns.length === 0 ? 'not started' : `chapter ${plan.checkIns.length + 1} next`)

export const NO_PLAN = 'No plan yet'

/** A session was built in this chat (it holds at least one cut); its name is the chat's own draft's. */
export function builtV24(c: ChatLike): string | null {
  if (!(c.snap.versions?.length ?? 0)) return null
  const name = c.snap.draft?.title?.trim()
  return name ? `Session: ${name}` : 'Session built here'
}

/**
 * The second line of a chat's card: its plan and where the plan stands, then its own session. With a plan picked
 * every card would name the same plan, so the plan is left out there.
 */
export function chatLine(c: ChatLike, plans: Plan[], picked: boolean): string {
  const plan = c.goal ? plans.find((p) => p.goal === c.goal) : undefined
  return [picked ? null : plan ? `${plan.name} · ${planState(plan)}` : NO_PLAN, builtV24(c)].filter(Boolean).join(' · ')
}

/** Every chat, newest first; with a plan picked, that plan's. */
export const listV24 = <C extends ChatLike>(chats: C[], picked: string | null): C[] => [...chats].filter((c) => !picked || c.goal === picked).sort((a, b) => b.at - a.at)

/** One rule for the picker's order: the plan the person is on, then plans by their latest chat, then the rest. */
export function pickerOrder<P extends Plan>(plans: P[], chats: ChatLike[], current: string | null): P[] {
  const latest = (goal: string | null) => Math.max(0, ...chats.filter((c) => c.goal === goal).map((c) => c.at))
  return [...plans].sort((a, b) => Number(b.goal === current) - Number(a.goal === current) || latest(b.goal) - latest(a.goal))
}

export function whenV24(at: number, now: number): string {
  const min = Math.floor((now - at) / 60_000)
  if (min < 1) return 'Just now'
  if (min < 60) return `${min} min ago`
  const h = Math.floor(min / 60)
  return h < 24 ? `${h} h ago` : `${Math.floor(h / 24)} d ago`
}

/** How many chats the list shows before "Show all". */
export const LIST_SHOWS = 6
