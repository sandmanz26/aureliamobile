// Persona set v3 (J501): the AI player. v2's prompt (frozen) with one change of role: the runner has already decided
// whether the person comes, answers, types, taps, plays or says no, and in which way (behaviour.mjs); the AI only writes
// the words. Told in the turn, not as a rule the player may forget.
import { derive } from '../v2/lib.mjs'
import { playerPrompt } from '../v2/player.mjs'
import { STANCES, TEMPER, answer, personOf, stance } from './behaviour.mjs'

const BAD = {
  withdraws: 'On a bad day you get shorter, or say nothing about it.',
  reaches: 'On a bad day you write more than usual, and faster, before you have thought about it.',
  covers: 'On a bad day you say it is fine. It shows only in what you leave out.',
}
const KIND = { breath: 'anything about breathing', 'body-relax': 'lying still and relaxing', attention: 'sitting and noticing', thought: 'looking at your own thoughts', action: 'doing something small and useful', movement: 'moving', compassion: 'kind words to yourself', writing: 'writing things down', 'sleep-behaviour': 'rules about bed', imagery: 'picturing things', social: 'saying it to a real person', meaning: 'things that touch your faith or what matters to you' }
const NO = {
  'puts off': 'You say later, and mostly do not.', 'too long': 'You say it is long, or that you have no time.', 'polite yes, then does not': 'You say yes to be polite.', 'plain no': 'You say no, in two or three words, without a reason.', silence: 'You just do not answer.', 'asks why': 'You ask what it is good for.', jokes: 'You make a joke of it.', 'taps past it': 'You tap whatever makes it go away.', 'changes the subject': 'You talk about something else.', interrupted: 'Somebody needs you and you are gone in the middle.',
}
export function playerPromptV3(id) {
  const p = personOf(id), T = TEMPER[id]
  const extra = `WHAT YOU LIKE AND DO NOT LIKE TO BE OFFERED
- You do not mind ${T.likes.map((x) => KIND[x]).join(' or ')}.
- You would rather not do ${T.avoids.map((x) => KIND[x]).join(', or ')}.
- How a no sounds from you: ${NO[T.no]}
- ${BAD[T.bad]}

THE RUNNER DECIDES, YOU FIND THE WORDS
Each turn ends with one line, “This time:”, which says what you do and how. Follow it, also when the coach was kind and the question was good. Most people do not answer the question they were asked, or not all of it.

RULES FOR PLAYING`
  return playerPrompt(p, derive(p)).replace('RULES FOR PLAYING', extra)
}
/** The runner's line for one turn, or null when the person says nothing (then the AI is not called). */
export function thisTime(id, seed, day, turn, o = {}) {
  const p = personOf(id), a = answer(p, seed, day, turn, o)
  if (a === 'silent') return null
  if (a === 'tap' && o.chips?.length) return { a, line: 'This time: tap one of the buttons. No message.' }
  const s = stance(p, seed, day, turn, o.badDay)
  return { a: 'type', stance: s, line: `This time: you type. ${STANCES[s]}` }
}
