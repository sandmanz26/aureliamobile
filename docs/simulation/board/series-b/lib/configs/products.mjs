// Named products every config builds on (J444): each is a list of coach modules (../coach). A config's `product` is one
// of these plus its own change; its `baseline` names the config whose product it is compared with.
/** What every Series B product has had since the 1st (engine-built behaviours, on in every run). */
export const ENGINE_ON = ['data-signals', 'change-sheet', 'natural-turns', 'referral-bridge']
/** Iteration 2nd's product: + an insight on a card. */
export const SECOND = [...ENGINE_ON, 'insight-card']
/** Iteration 3rd's product: + its five changes' coach parts (formats, variety, once, the Insight agent). */
export const THIRD = [...SECOND, 'check-in-formats', 'reply-variety', 'insight-once', 'insight-agent']
/** The 3rd's reality: life events and how people answer (A-life, A-voice), people and their sources. */
export const WORLD_3 = ['personas', 'needs', 'data-sources', 'life-events', 'real-answers']
/** 5th attempt 2's product (learner L-v2): the way back, pace by routine, one chapter a day. */
export const FIFTH_2 = [...THIRD, 'way-back', 'pace-by-routine', 'one-a-day', 'learner-v2']
/** The 7th's attempt 1: 5th attempt 2 with learner L-v3. */
export const SEVENTH_1 = [...THIRD, 'way-back', 'pace-by-routine', 'one-a-day', 'learner-v3']
/** The 8th's attempt 1: + a population prior (three earlier cohorts). The current best product. */
export const EIGHTH_1 = [...SEVENTH_1, 'population-prior']
