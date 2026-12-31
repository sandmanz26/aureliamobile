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

/** The scope "chats that named no need", on the Chats page's filter. No goal has this id. */
export const NO_PLAN_SCOPE = '(none)'

/** Every chat, newest first; with a plan picked, that plan's; with "no plan" picked, the ones that named no need. */
export const listV24 = <C extends ChatLike>(chats: C[], picked: string | null): C[] =>
  [...chats].filter((c) => !picked || (picked === NO_PLAN_SCOPE ? c.goal === null : c.goal === picked)).sort((a, b) => b.at - a.at)

/** How many chats each plan has, and how many have none. */
export function countsV24(chats: ChatLike[]): { all: number; none: number; of: (goal: string) => number } {
  const by = new Map<string, number>()
  for (const c of chats) if (c.goal) by.set(c.goal, (by.get(c.goal) ?? 0) + 1)
  return { all: chats.length, none: chats.filter((c) => c.goal === null).length, of: (goal) => by.get(goal) ?? 0 }
}

export const chatsWord = (n: number) => (n === 0 ? 'no chats' : n === 1 ? '1 chat' : `${n} chats`)

/** One rule for the order of plans: the plan the person is on, then plans by their latest chat, then the rest. */
export function pickerOrder<P extends Plan>(plans: P[], chats: ChatLike[], current: string | null): P[] {
  const latest = (goal: string | null) => Math.max(0, ...chats.filter((c) => c.goal === goal).map((c) => c.at))
  return [...plans].sort((a, b) => Number(b.goal === current) - Number(a.goal === current) || latest(b.goal) - latest(a.goal))
}

export function whenV24(at: number, now: number): string {
  const min = Math.floor((now - at) / 60_000)
  if (min < 1) return 'Just now'
  if (min < 60) return `${min} min ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.floor(h / 24)
  // Past a week "37 d ago" is arithmetic for the reader: say the date.
  return d < 7 ? `${d} d ago` : new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/** Progress shows the latest few; every chat is on the Chats page. */
export const LIST_SHOWS = 5

/** The Chats page shows this many at a time. */
export const PAGE_SHOWS = 20

/** A plain text filter over a chat's first words; every word typed must be in them. */
export function searchV24<C extends ChatLike>(chats: C[], typed: string): C[] {
  const words = typed.toLowerCase().split(/\s+/).filter(Boolean)
  return words.length === 0 ? chats : chats.filter((c) => words.every((w) => c.title.toLowerCase().includes(w)))
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const dayStart = (t: number) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() }

/** The quiet header a chat sits under: Today, This week (the six days before today), Earlier this month, then the month. */
export function timeGroup(at: number, now: number): string {
  const today = dayStart(now)
  if (at >= today) return 'Today'
  if (at >= today - 6 * 86_400_000) return 'This week'
  const a = new Date(at)
  const n = new Date(now)
  if (a.getFullYear() === n.getFullYear() && a.getMonth() === n.getMonth()) return 'Earlier this month'
  return a.getFullYear() === n.getFullYear() ? MONTHS[a.getMonth()] : `${MONTHS[a.getMonth()]} ${a.getFullYear()}`
}

/** A list that is already newest first, cut into its time groups, in order. */
export function groupsByTime<C extends ChatLike>(chats: C[], now: number): { label: string; chats: C[] }[] {
  const out: { label: string; chats: C[] }[] = []
  for (const c of chats) {
    const label = timeGroup(c.at, now)
    const last = out.at(-1)
    if (last?.label === label) last.chats.push(c)
    else out.push({ label, chats: [c] })
  }
  return out
}
