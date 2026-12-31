import { findGoal } from '../lib/onboarding'

export const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

/** The plan a chat belongs to, in the person's words: "Sleep better". A chat about nothing the words name has none. */
export const planOf = (c: { goal: string | null }) => findGoal(c.goal)?.label ?? null
