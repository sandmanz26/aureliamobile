import { z } from 'zod'
import { journeySchema, readJourney, restoreJourney, startJourney, type Journey } from '../lib/journey'
import { readJson, writeJson } from '../lib/storage'

/**
 * Design 24 (J533): one plan for each need, not one plan for everything. Before this, only the first thing a person
 * built started a plan, and its goal was the one picked in Welcome: ten chats about sleep, stress and energy were all
 * read as that one plan, so Progress judged different needs as one. Now a chat about another need opens that need's
 * own plan, with its own chapters and check-ins, and Progress lists them. The plan the person is on stays where every
 * screen already reads it (`aurelia.journey`); the others wait here, in the same shape.
 */
const KEY = 'aurelia.v24.plans'
const schema = z.array(journeySchema)

/** The plans the person is not on right now. */
export const keptPlans = (): Journey[] => readJson<Journey[]>(KEY, schema, [])

/** Every plan, the current one first. */
export function allPlans(): Journey[] {
  const now = readJourney()
  return now ? [now, ...keptPlans().filter((p) => p.goal !== now.goal)] : keptPlans()
}

/** Open the plan for a need: the one already kept for it, with its history, or a new one. The current plan is kept. */
export function openPlan(start: Omit<Journey, 'checkIns'>): Journey {
  const now = readJourney()
  if (now && now.goal === start.goal) return now
  const kept = keptPlans()
  const back = kept.find((p) => p.goal === start.goal)
  writeJson(KEY, [...(now ? [now] : []), ...kept.filter((p) => p.goal !== start.goal && p.goal !== now?.goal)])
  return back ? restoreJourney(back) : startJourney(start)
}

/**
 * J537: every need the person has talked about is a plan on Progress, whether or not a chapter was built for it yet.
 * A chat about stress shows "Feel calmer, not started yet" beside the sleep plan they are on; nothing is written
 * until they open it. `start` makes the plan a goal would begin (design 24's `planStartV24`).
 */
export function plansWithChats(plans: Journey[], chatGoals: (string | null)[], start: (goal: string) => Omit<Journey, 'checkIns'>): Journey[] {
  const have = new Set(plans.map((p) => p.goal))
  const more: Journey[] = []
  for (const goal of chatGoals) {
    if (!goal || have.has(goal)) continue
    have.add(goal)
    more.push({ ...start(goal), checkIns: [] })
  }
  return [...plans, ...more]
}

/** Go to a kept plan from Progress. */
export function switchPlan(goal: string | null): Journey | null {
  const back = keptPlans().find((p) => p.goal === goal)
  return back ? openPlan(back) : null
}

/**
 * Which need a chat is about, from the person's own words in it, newest first. The sentences are the ones the chat's
 * ready-made first messages and Create's feelings send, plus plain words for the same needs. Nothing found: the
 * goal from Welcome. An assumption (fixed words, no model), said in the request file.
 */
const WORDS: [RegExp, string][] = [
  [/\b(sleep|asleep|insomnia|awake at night|bedtime)\b/i, 'sleep'],
  [/\b(stress|stressed|pressure|overwhelm|burn(ed|t)? out)/i, 'calm'],
  [/\b(anxious|anxiety|worr(y|ied)|racing|overthink|tense|panic)/i, 'regulate'],
  [/\b(focus|concentrat|distract)/i, 'focus'],
  [/\b(no energy|energy|drained|tired|exhausted|feel(ing)? low|flat)\b/i, 'energy'],
  [/\b(clear my mind|clarity|foggy|fog)\b/i, 'clarity'],
]
export function goalOfWords(said: string[], fallback: string | null): string | null {
  for (const text of [...said].reverse()) for (const [re, goal] of WORDS) if (re.test(text)) return goal
  return fallback
}
