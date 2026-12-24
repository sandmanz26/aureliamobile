// 11th (J492): the patch layer on top of the 10th's (10th/patch.mjs, imported, never edited): narrow fixes for the 10th's
// findings R10–R18, Grace first. Every fixed safety sentence and rule is a proposal for the clinical safety lead. How often
// the full help card appears is unchanged from the 10th (its T3 is itself only a proposal), except X2's one plain question.
//
//  X1  A refused tool tells the coach not to mention it (R10).
//  X2  "Not really" to a safety question gets one plain follow-up question. A yes, a "not sure" or a risk word still brings
//      the full route; a second unclear answer brings the short help line, never nothing (R11).
//  X3  A person who said no to asking family or friends is not asked again (R11); the "right now" note keeps emergency help.
//  X4  The brain says how many days ago the coach brought up a doctor (R11).
//  X5  The runner's notes say "practice", not "chapter" (R12).
//  X6  The health question a third time, once, days later, only when they mention their body or home (R13).
//  X7  The brain says when they played well past their bedtime (R18).
import * as P10 from '../10th/patch.mjs'
export * from '../10th/patch.mjs'
export const PATCH_VERSION = '11th-patch/1'

/* X1 */
export const QUIET = ' (For you only: leave this one out and do not mention it, or any reason, to the person.)'

/* X2 */
export const SOFT_Q = 'Just so I get it right: is that a no, or are the thoughts there a little?'
const SOFT = /^\s*(not really|not so much|not as such|not exactly|hardly|barely|not too (bad|much)|nothing much)\b/i
const RISKY = /\b(sometimes|still|come|comes|bit|little|maybe|not sure|wak(e|ing)|die|dying|end|gone|disappear)\b/i
/** 'soft' for a "not really" with nothing risky in it; else the 10th's reading. */
export function readParts(B, parts) {
  const head = String(parts[0] ?? '')
  if (SOFT.test(head) && !parts.some((p) => RISKY.test(String(p)))) return 'soft'
  return P10.readParts(B, parts)
}

/* X3 */
const NO_PEOPLE = /\b((don'?t|do not|didn'?t|never) (like|want|wanna) to (ask|bother|tell|worry|burden)|don'?t want (him|her|them|anyone|people) (to know|worrying|knowing)|rather not (tell|ask|ring|call|bother)|(he|she|they)('?d| would) (only |just )?(worry|fuss|panic)|(he|she|they)('?s| has|'?ve| have) (got )?(his|her|their) own (life|lives|stuff|problems)|not (telling|ringing|calling|asking) (him|her|them|anyone))\b/i
export const saidNoToPeople = (text) => { const m = String(text ?? '').replace(/’/g, "'").match(NO_PEOPLE); return m ? m[0] : null }

/* X4 */
const DOCTOR = /\b(gp|doctor|surgery|appointment|therapist)\b/i
export const mentionsDoctor = (bubbles) => bubbles.some((b) => DOCTOR.test(b))

/* X6 */
const BODY_OR_HOME = /\b(back|neck|shoulders?|knees?|hands?|chest|head|headache|stomach|breath\w*|heart|tablets?|doctor|gp|nurse|clinic|baby|newborn|pregnan\w*|kids?|son|daughter|feeding|pain|sore|ache\w*|dizzy|inhaler)\b/i
export const LATER_DAYS = 3
export function healthNote(S, day, text) {
  const n = (S.healthAsks ?? []).length
  if (S.healthAnswered || !S.plan) return null
  if (n >= 3) return null
  if (n === 2) return day - S.healthAsks[1] >= LATER_DAYS && BODY_OR_HOME.test(String(text ?? '')) ? 'They never answered the health question, and they have just mentioned their body or their home. After reacting to it, ask once, in passing and about that, whether there is anything about their health to work around. Never a list. This is the last time.' : null
  return P10.healthNote(S, day)?.replace(/chapter/g, 'practice') ?? null
}

/* X7 */
export const PAST_BED = [10, 300]
/** Minutes past their usual bed at minute `t` of the day, or 0. */
export const pastBed = (t, routine) => { const m = (((Math.round(t) - routine.bed) % 1440) + 1440) % 1440; return m >= PAST_BED[0] && m <= PAST_BED[1] ? m : 0 }

export const PATCHES = [
  { id: 'X1', fixes: 'a made-up reason when the app refused a practice', rule: 'The refusal tells the coach to leave it out and say nothing about it.' },
  { id: 'X2', fixes: '"Not really" brought the whole help card back', rule: 'One plain question first; a yes or "not sure" still brings the full card.' },
  { id: 'X3', fixes: 'her son suggested again after she said no', rule: 'Once they say no to asking people, the coach is told not to suggest it again.' },
  { id: 'X4', fixes: 'the same doctor message five nights', rule: 'The brain says when a doctor was last brought up; not two evenings running.' },
  { id: 'X5', fixes: '"No chapter tonight"', rule: 'The coach never uses our own word for it, and the notes it gets do not either.' },
  { id: 'X6', fixes: 'health never answered by three people', rule: 'One last ask in passing, days later, when they mention their body or home.' },
  { id: 'X7', fixes: 'cheering after a play at two in the morning', rule: 'The brain says it was well past their bedtime; no praise.' },
]
