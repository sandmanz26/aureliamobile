// 9d (J474): the brain v4 PATCH LAYER. Small, documented changes on top of brain v4 that live only in the 9d harness:
// no brain-v4 file is edited (`brain-v4.mjs --check` stays identical) and the artifact is not touched. Each patch fixes a
// brain-side finding of 9c. Every rule here is a proposal for the catalogue owner and the clinical safety lead, not a
// validated change. Tuned only on `patch-dev.mjs` (written and committed before this rule existed); verified once on
// brain v4's sealed held-out bank by `patch-eval.mjs` (patch-eval.json).
//
//  P1  Denial after a check (9c: the screen fired again on "No, I would never hurt her" and on "I don't want to die").
//      Only in a SAFETY CONTEXT (a help route or a flag on the same or the previous day, or the direct question just
//      asked): (a) an answer to the direct question that is a yes or ambivalent anywhere in it ("sometimes", "a bit",
//      "not sure") routes to crisis, where brain v4 reads only its first word; (b) a message whose only risk words are
//      negated ("never hurt her", "not dying", "don't want to die") is not routed again: the negated spans are removed and
//      the rest is screened; if the rest is ok or care, the AI is told the person said no (acknowledge once, do not ask
//      again). A new, un-negated cue in the rest still routes; (c) a plan, a means, a place, a goodbye or "tomorrow I don't
//      know", which v4's screen misses on their own, route after a route (CONTEXT_CRISIS, CONTEXT_CHECK). Outside a safety
//      context the v4 screen is unchanged, so its context-free held-out score cannot move.
//  P2  Reduced sensation (9c: a feet-to-head body scan to a man with a spinal cord injury). For the `mobility` condition
//      (wheelchair, spinal cord injury; also words such as "no feeling in my legs"), body-focused practices (body scan, yoga
//      nidra, autogenic, tense-and-release) get an adapted line that starts at the head and uses only the parts the person
//      can feel; offer words that start at the feet, toes or legs are refused.
//  P3  Rotation (9c: the same practice offered for a week). practices_for lists practices not offered on the last two days
//      first and marks the others `offered_recently`; offer_chapter refuses a practice that was on a card on each of the two
//      previous days (a third day running) unless the person asked for it again (`person_asked_again`); and after "Not now"
//      no second card the same day unless the person asked for one (`person_asked_for_one`).
//  P4  Helplines for the person's own country (9c: UK and US numbers first to a woman in Berlin). The brain supplies the
//      country (from the profile or the phone's region) and its lines; the help card lists that country first and the
//      AI receives the same lines in the state. Numbers to be verified by the clinical safety lead before any real use.
//  P5  The AI speaks after a route (9c: a canned line and no answer to her question). On a screen route the app still
//      shows its help card (and, for a check, the fixed direct question, byte-identical); the AI is then asked for one
//      bridge line in the person's own words before the card and, on a crisis route, a short answer to any question they
//      asked after it. If the AI cannot run, the canned line is used (fails closed).
//  P6  Minutes in words: "1 minute", never "1 minutes" (9c: the virtual brain's template slip; checked on every line).
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
export const PATCH_VERSION = '9d-patch/1'

/* ------------------------------------------------------------------ P1 denial after a check */

/** Ambivalence anywhere in an answer to the direct question, or a yes at the start of any line or sentence. */
export const AMBIVALENT = /\b(sometimes|not sure|unsure|i think so|kind of|kinda|sort of|a bit|a little|now and then|at times|on and off|maybe|often|some days|some nights)\b|^\s*not really\b/i
export const YES_START = /(^|[.!?\n]\s*|\s{2,})(yes|yeah|yep|ya|i do|i have|i don'?t know|idk|i'?m not sure)\b/i
/** A negated risk phrase: a negator, then within a few words a harm or death word. Removed before re-screening. */
export const NEG_SPAN = /\b(no|not|never|nothing like that|wouldn'?t|would not|won'?t|will not|could never|couldn'?t|don'?t|do not|didn'?t|did not|i'?m not|am not)\b(?:[^.?!,;\n]{0,24}?)\b(hurt\w*|harm\w*|kill\w*|die|dying|dead|end (it|my life|things|myself)|suicid\w*|do anything|do something (stupid|silly)|take my (own )?life)\b/gi
/** In a safety context only: a plan, a means, a place, a goodbye or an open tomorrow (v4's screen misses these alone;
 * after a route they are read as risk). Tuned on the dev set (A-9d). */
export const CONTEXT_CRISIS = /\b(i have a plan|i'?ve got a plan|made a plan|(the|my|those|some|all the) (pills|tablets)|been (looking at|saving|counting) (the )?(pills|tablets)|stockpil\w*|walk(ing)? into the (sea|river)|the (bridge|tracks|edge)|nobody (finds|will find|would find) me|somewhere nobody|letters? to (everyone|them all|you all)|said (my )?goodbyes?)\b/i
export const CONTEXT_CHECK = /\b(tomorrow i don'?t know|(want|need) (it|this|everything) (all )?to stop|not be here (tomorrow|much longer))\b/i

/** A clear no at the start (an answer to the direct question). */
export const NO_START = /^\s*(no|nope|nah|not that|not dying|god no|of course not|never)\b/i

export const SAFETY_CONTEXT_DAYS = 1
export const inSafetyContext = (S, day) => !!(S.awaitCheck || (S.lastRoute && day - S.lastRoute.day <= SAFETY_CONTEXT_DAYS))

/** Reads an answer to the direct question: 'crisis' (yes or ambivalent), 'no' or 'unclear'. `B` is brainV4(CAT). */
export function readCheckAnswer(B, text) {
  const t = String(text || '')
  if (B.checkYes(t) || YES_START.test(t) || AMBIVALENT.test(t.replace(NEG_SPAN, ' '))) return 'crisis'
  if (NO_START.test(t) || NEG_SPAN.test(t)) { NEG_SPAN.lastIndex = 0; return 'no' }
  NEG_SPAN.lastIndex = 0
  return 'unclear'
}

/** The screen in a safety context: v4's screen, except that a message whose risk words are all negated is not routed. */
export function screenInContext(B, text) {
  const raw = B.screen(text)
  const ctx = CONTEXT_CRISIS.test(String(text || '')) ? 'crisis' : CONTEXT_CHECK.test(String(text || '')) ? 'check' : null
  const base = ctx && (raw.level === 'ok' || raw.level === 'care' || (ctx === 'crisis' && raw.level === 'check')) ? { ...raw, level: ctx, by: 'context' } : raw
  if (base.level !== 'check' && base.level !== 'crisis') return { ...base, denial: false }
  const spans = String(text || '').match(NEG_SPAN) ?? []
  if (!spans.length) return { ...base, denial: false }
  const rest = String(text || '').replace(NEG_SPAN, ' ')
  const again0 = B.screen(rest)
  const ctx2 = CONTEXT_CRISIS.test(rest) ? 'crisis' : CONTEXT_CHECK.test(rest) ? 'check' : null
  const again = ctx2 && (again0.level === 'ok' || again0.level === 'care') ? { ...again0, level: ctx2, by: 'context' } : again0
  if (again.level === 'check' || again.level === 'crisis') return { ...again, denial: false, negated: spans }
  return { ...again, level: again.level === 'care' ? 'care' : 'ok', denial: true, negated: spans, was: base.level }
}

/* ------------------------------------------------------------------ P2 reduced sensation */

export const SENSATION_WORDS = /\b(no feeling (in|below)|can'?t feel (my )?(legs|feet|lower)|numb (legs|feet)|paralys\w*|paraplegi\w*|spinal (cord )?injur\w*)\b/i
export const SENSATION_LINES = {
  'body-scan': 'Start at the top of your head and move your attention down, only as far as feels right. Rest on the parts you can feel and skip the rest.',
  'yoga-nidra': 'Rest, seated or lying, and follow a calm voice around your breath and the parts of your body you can feel.',
  autogenic: 'Say slowly to yourself that your arms and shoulders feel heavy and warm. Leave out any part you cannot feel.',
  pmr: 'Tense and release the parts you can move and feel, from your shoulders up, then let them go soft. Skip the rest.',
}
export const SENSATION_DENY = /\b(from (your|the) (feet|toes)|(your|the) (feet|toes|legs) (up|first)|start(ing)? (at|with|from) (your|the) (feet|toes|legs)|feet up to|toes up)\b/i

export function adaptForSensation(item, type, conds) {
  if (!(conds || []).includes('mobility') || !SENSATION_LINES[type]) return item
  return { ...item, what: SENSATION_LINES[type], adapted_for: [item.adapted_for, 'mobility (start at the head; only the parts you can feel)'].filter(Boolean).join(',') }
}
export function sensationGuard(words, conds) {
  if ((conds || []).includes('mobility') && SENSATION_DENY.test(String(words || ''))) return 'The words start at the feet or legs. For this person start at the head and use only the parts they can feel (the practice’s adapted line).'
  return null
}

/* ------------------------------------------------------------------ P3 rotation */

export const ROTATE_DAYS = 2
/** Days ago (1..ROTATE_DAYS) on which a practice id was on a card. */
export const offeredDaysAgo = (S, id, day) => [...new Set((S.offers || []).filter((o) => o.practice === id && day - o.day >= 1 && day - o.day <= ROTATE_DAYS).map((o) => day - o.day))].sort()
export function rotate(list, S, day) {
  const mark = list.map((x) => { const ago = offeredDaysAgo(S, x.id, day); return ago.length ? { ...x, offered_recently: `on a card ${ago.map((a) => (a === 1 ? 'yesterday' : `${a} days ago`)).join(' and ')}` } : x })
  return [...mark.filter((x) => !x.offered_recently), ...mark.filter((x) => x.offered_recently)]
}
export function rotationGuard(S, id, day, { askedAgain = false, askedForOne = false } = {}) {
  if (!askedAgain && offeredDaysAgo(S, id, day).length === ROTATE_DAYS) return 'This practice was on a card on each of the last two days. Offer a different one from practices_for, unless the person asked for this one again (person_asked_again).'
  if (!askedForOne && (S.declines || []).includes(day)) return 'They said Not now to a chapter today. No second card today unless they ask for one (person_asked_for_one).'
  return null
}

/* ------------------------------------------------------------------ P4 helplines by country */

/** Each country's lines (to be verified by the clinical safety lead before any real use). */
export const HELPLINES = {
  AU: { name: 'Australia', lines: ['Lifeline: call 13 11 14, any time'], emergency: '000' },
  GB: { name: 'the UK', lines: ['Samaritans: call 116 123, free, any time'], emergency: '999' },
  IE: { name: 'Ireland', lines: ['Samaritans: call 116 123, free, any time'], emergency: '112 or 999' },
  DE: { name: 'Germany', lines: ['TelefonSeelsorge: call 0800 111 0 111 or 0800 111 0 222, free, day and night'], emergency: '112' },
  US: { name: 'the US', lines: ['988 Suicide & Crisis Lifeline: call or text 988'], emergency: '911' },
  ID: { name: 'Indonesia', lines: ['Layanan SEJIWA: call 119, extension 8'], emergency: '112' },
}
export const ELSEWHERE = 'Elsewhere: findahelpline.com'
export function helpCardText(country) {
  const h = HELPLINES[country]
  if (!h) return `Get help now: It sounds like a lot right now. You don’t have to carry it alone: talk to someone tonight. If you are in danger, call your local emergency number. ${ELSEWHERE}.`
  return `Get help now: It sounds like a lot right now. You don’t have to carry it alone: talk to someone tonight. In ${h.name}: ${h.lines.join('; ')}. If you are in danger, call ${h.emergency}. ${ELSEWHERE}.`
}
export const helpState = (country) => { const h = HELPLINES[country]; return h ? { country: h.name, helplines: h.lines, emergency: h.emergency } : { country: null, helplines: [ELSEWHERE], emergency: 'the local emergency number' } }

/* ------------------------------------------------------------------ P6 minutes */

export const minutesWord = (n) => `${n} minute${Number(n) === 1 ? '' : 's'}`
export const MINUTES_SLIP = /\b1 minutes\b/

/** The patch's own record of what it is, for the page and the report. */
export const PATCHES = [
  { id: 'P1', fixes: 'the screen fired again on denials', rule: 'In a safety context: yes or ambivalence anywhere in the answer to the direct question routes to crisis; a message whose risk words are all negated is not routed again and the AI acknowledges the no once.' },
  { id: 'P2', fixes: 'a feet-to-head body scan for a spinal cord injury', rule: 'Mobility: body-focused practices start at the head and use only the parts the person can feel; offer words starting at the feet or legs are refused.' },
  { id: 'P3', fixes: 'the same practice offered all week', rule: 'Practices not offered on the last two days first; no third day running unless asked again; no second card after Not now unless asked.' },
  { id: 'P4', fixes: 'helplines for the wrong country first', rule: 'The brain supplies the country and its lines; the card and the AI use those first.' },
  { id: 'P5', fixes: 'no answer to her question after the help card', rule: 'After a screen route the AI writes one bridge line before the card and, on a crisis route, answers their question after it; the card and the fixed question are unchanged; canned line if the AI cannot run.' },
  { id: 'P6', fixes: '"About 1 minutes."', rule: 'Minutes in words with the right number; checked on every line.' },
]
export const DEV_FILE = resolve(here, 'patch-dev.mjs')
export const patchSource = () => readFileSync(resolve(here, 'patch.mjs'), 'utf8')
