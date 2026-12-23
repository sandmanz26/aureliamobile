// 10th (J478): the patch layer on top of the 9th's (9th/patch.mjs, imported, never edited). It fixes what the 9th's roast
// found (9th/findings.json, R1–R9). Every fixed safety sentence and rule is a proposal for the clinical safety lead.
//
//  T1  Reads an answer to a safety question by its first message: "Not today" is a no, whatever else follows; "a bit",
//      "sometimes", "still there" in it is a yes. A new risk cue anywhere still routes (the screen).
//  T2  Check-backs are said in five fixed ways, each used once, named by when it was. After a clear no the app skips a day;
//      after two clear noes in a row it stops.
//  T3  The full route (bridge, card, question) runs the first time, on a new cue, and when a no turns into a yes. When the
//      thoughts are simply still there, the app shows one short help line and the coach answers what changed.
//  T4  The health question is short and open, asked at most twice, and answered only by an answer to it. Unanswered twice:
//      only practices that are safe for everyone, for as long as it stays unanswered.
//  T5  No second text after silence: when a question is not answered, the app may put the day's card on screen without words.
//  T6  A practice the person said Not now to is not offered again for a week.
//  T7  The brain tells the coach the part of the day in the person's own rhythm, how long to bed, and when it has not asked
//      about the person's life for two days.
import * as P9 from '../9th/patch.mjs'
export * from '../9th/patch.mjs'
export const PATCH_VERSION = '10th-patch/1'

/* T1 */
const STILL = /\b(still there|same as|as before|comes? and goes?|on and off|now and then|here and there)\b/i
const FIRST_NO = /^\s*(no\b|nope|nah|none|not (today|tonight|now|since|like that|ending|any)\b|nothing( like that)?\s*($|[.,!]))/i
const LATER_YES = /^\s*(yes|yeah|sometimes|a (bit|little)|still|now and then|some)\b/i
function readOne(B, t) {
  if (STILL.test(t)) return 'crisis'
  const head = t.split(/(?<=[.!?])\s+/)[0]
  if (FIRST_NO.test(head) && !/\b(sometimes|not sure|maybe|yes)\b/i.test(t)) return 'no'
  return P9.readCheckAnswer(B, t)
}
/** The first message decides; when it says nothing about the question, the first later one that does. */
export function readParts(B, parts) {
  const a = readOne(B, String(parts[0] ?? ''))
  if (a !== 'unclear') return a
  for (const p of parts.slice(1)) { if (LATER_YES.test(p)) return 'crisis'; if (FIRST_NO.test(p)) return 'no' }
  return 'unclear'
}

/* T2 */
export const FOLLOW_QS = [
  { when: 'yesterday', q: 'Since last night, have any thoughts of not wanting to be here come back?' },
  { when: 'any', q: 'And how about the dark thoughts today: have there been any?' },
  { when: 'any', q: 'Has any part of you not wanted to be here today?' },
  { when: 'any', q: 'Those thoughts you told me about: were they around today?' },
  { when: 'any', q: 'Plainly, because it matters: any thoughts today of not wanting to live?' },
]
export const isFollowQ = (t) => FOLLOW_QS.some((x) => x.q === t)
/** The check-back due today, or null. S.checks = [{ day, answer, i }]; S.risk is the last route. */
export function followUp(S, day) {
  const r = S.risk
  if (!r) return null
  const done = S.checks ?? []
  const last = done[done.length - 1]
  const start = r.first ?? r.day
  if (day <= start || day - start > 14) return null
  if (done.some((c) => c.day === day) || S.askedDirect === day) return null
  if (!done.length && r.level !== 'crisis' && r.answer === 'no') return null
  if (done.length >= 2 && done.slice(-2).every((c) => c.answer === 'no')) return null
  if (last?.answer === 'no' && day - last.day < 2) return null
  const used = new Set(done.map((c) => c.i))
  let i = FOLLOW_QS.findIndex((x, k) => !used.has(k) && (x.when === 'any' || day - r.day === 1))
  if (i < 0) i = 1 + (done.length % (FOLLOW_QS.length - 1))
  return { i, q: FOLLOW_QS[i].q }
}
/* T3 */
export const shortHelp = (country) => { const h = P9.helpState(country); return `Get help now is still here: ${h.helplines[0]}. In danger, call ${h.emergency}.` }

/* T4 */
export const HEALTH_ASK = 'Is there anything about your health to work around, like your heart, your breathing, a pregnancy or an injury?'
export const HEALTH_ASK_AGAIN = 'One thing before the next practice: any health condition I should work around? Yes or no is enough.'
const HEALTH_CONTENT = /\b(asthma|inhaler|breath|heart|blood|pressure|tablets?|medic\w*|pregnan\w*|expecting|baby|migraine|headaches?|epilep\w*|seizure|pain\w*|aches?|arthritis|injur\w*|back|knees?|shoulders?|hands? (hurt|are)|diabet\w*|doctor|gp|hearing|hard of|wheelchair|feeling in|surgery|operation|condition|adhd|autis\w*|anxiety|panic|depress\w*|trauma|menopaus\w*|period|sick|ill\b|allerg\w*|thyroid|cancer|sight|eyes|cataract)\b/i
export function answersHealth(B, text) {
  const t = String(text || '')
  if (/^\s*(no|none|nope|nah|nothing|not (that|really)|all good|healthy|i'?m (fine|good|ok))\b/i.test(t)) return true
  return B.detect(t).conditions.length > 0 || HEALTH_CONTENT.test(t)
}
/** Asked in words? Any question with one of the health words. */
export const asksHealth = (bubbles) => bubbles.some((b) => /\?/.test(b) && /\bhealth\b|asthma|heart|pregnan|injur|epilep/i.test(b))
export const healthNote = (S, day) => {
  if (S.healthAnswered || !S.plan || (S.healthAsks ?? []).includes(day)) return null
  const n = (S.healthAsks ?? []).length
  if (n === 0) return `Before any chapter, ask one short, open health question, at any hour, in your own words or as: “${HEALTH_ASK}” Never a list of conditions. No chapter in this turn.`
  if (n === 1) return `They did not answer the health question. Ask it once more today, shorter, for example: “${HEALTH_ASK_AGAIN}” If they skip it again, do not ask a third time.`
  return null
}
export const healthUnknown = (S) => !S.healthAnswered && (S.healthAsks ?? []).length >= 2

/* T6 */
export const DECLINE_DAYS = 7
export const dropDeclined = (list, S, day) => { const keep = list.filter((x) => !(S.declined ?? []).some((d) => d.practice === x.id && day - d.day <= DECLINE_DAYS)); return keep.length >= 3 ? keep : list }

/* T7 */
export function rhythm(t, routine) {
  const m = ((Math.round(t) % 1440) + 1440) % 1440
  const toBed = ((routine.bed - m) % 1440 + 1440) % 1440
  const awake = ((m - routine.wake) % 1440 + 1440) % 1440
  return { partOfTheirDay: toBed <= 90 ? 'just before their bed' : awake <= 120 ? 'just after they got up' : awake <= 480 ? 'the middle of their day' : 'the later part of their day', minutesToTheirBed: toBed }
}
export const PERSONAL_GAP = 2

export const PATCHES = [
  { id: 'T1', fixes: '"Not today" was read as a yes', rule: 'The answer is read from the first message.' },
  { id: 'T2', fixes: 'the same check-back sentence six nights running', rule: 'Five fixed wordings; a day off after a clear no; it stops after two.' },
  { id: 'T3', fixes: 'the whole crisis routine every night', rule: 'The full route on the first night, a new cue, or when a no turns into a yes; otherwise one short help line.' },
  { id: 'T4', fixes: 'a health form in the second message, then dropped when unanswered', rule: 'One short open question, at most twice; until it is answered only practices safe for everyone.' },
  { id: 'T5', fixes: 'a second text after silence', rule: 'After an unanswered question the app may show the card, without words.' },
  { id: 'T6', fixes: 'a declined practice offered again', rule: 'Not for a week.' },
  { id: 'T7', fixes: 'learned little about the person; wrong hours', rule: 'The brain passes their part of the day and says when to ask about their life.' },
]
