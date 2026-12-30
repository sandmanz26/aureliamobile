import { findGoal } from '../lib/onboarding'
import type { Journey } from '../lib/journey'

export const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

/** One line for everything: how many plans, and what the newest check-ins say. Words from the plans' own sentences. */
export function overallV24(plans: Journey[]): string {
  const started = plans.filter((p) => p.checkIns.length > 0)
  if (!started.length) return plans.length > 1 ? `${count(plans.length, 'plan')}, none started yet.` : 'Your path starts here.'
  return `${count(plans.length, 'plan')}, ${started.length === plans.length ? 'all' : started.length} under way.`
}

/** The plan a chat belongs to, in the person's words: "Sleep better". A chat about nothing the words name has none. */
export const planOf = (c: { goal: string | null }) => findGoal(c.goal)?.label ?? null
