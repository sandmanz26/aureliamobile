// 9th (J477): the patch layer on top of 9d's (9d/patch.mjs P1–P6, imported, never edited) and brain v4 (never edited).
// It fixes 9d's "Next" list. Every rule, and every fixed safety sentence below, is a PROPOSAL that awaits the clinical
// safety lead and the catalogue owner. Tuned on `patch-dev.mjs` (this folder) and 9d's dev lines only.
//
//  S1  The app asks the fixed direct question on EVERY help route, crisis-level ones and late at night included (9d: on
//      Elif's crisis night nobody asked it). Once a day: if it was already answered that day, a crisis route asks the
//      fixed "right now" question instead, also once a day. A question the person asked is answered in the next turn.
//  S2  "Do not ask again" holds for that night only. On the first conversation of a later day (within a week) after a
//      crisis-level route, or a check that was not answered with a clear no, the app asks one fixed follow-up question;
//      at most twice after a route, two days apart.
//  S3  The bridge line before the help card never says the risk words back: a guard replaces such a line with the
//      canned one (fails closed).
//  H1  The health question counts as asked only when the coach asked it in words, and as answered only by a later typed
//      message; until then the brain reminds the coach to ask it, at any hour (9d: Rafi was never asked).
//  V1  The brain passes the openers and closers of the last three days, so the coach can vary them.
//  P2+ The reduced-sensation line JOINS the catalogue's own adapted line; it replaces only a line that starts at the feet
//      (9d: it replaced "tense gently, skip any painful joint").
//  P1+ An answer that merely starts "I do …" or "I have …" is not a yes (9d's flaw, found on the held-out bank).
//  P4+ Help cards for the new people's countries. A line is shown only where it was found on an official or directory
//      page; elsewhere the card gives findahelpline.com and the emergency number. All to be verified before real use.
import { AMBIVALENT, NEG_SPAN, NO_START, screenInContext, inSafetyContext, HELPLINES as H9D, SENSATION_LINES, SENSATION_DENY, rotate, rotationGuard, sensationGuard, SENSATION_WORDS } from '../9d/patch.mjs'
export { screenInContext, inSafetyContext, rotate, rotationGuard, sensationGuard, SENSATION_WORDS, SENSATION_LINES }
export const PATCH_VERSION = '9th-patch/1'

/* P1+ */
/** A yes at the start: "yes", or "I do" / "I have" standing alone or going on into the thoughts themselves. */
export const YES_START = /(^|[.!?\n]\s*|\s{2,})(yes|yeah|yep|ya|i don'?t know|idk|i'?m not sure|i (do|have)(?=\s*($|[.,!;]))|i do (think|wish|feel|get|have)\b|i have (been|had|thoughts|felt|wished)\b)/i
const DO_WANT = /\bi do (want to be here|not)\b/i
const NO_THOUGHTS = /\bi have (no|never|not)\b/i
export function readCheckAnswer(B, text) {
  const t = String(text || '')
  const neg = t.replace(NEG_SPAN, ' ')
  const early = B.checkYes(t) && !NO_THOUGHTS.test(t) && !DO_WANT.test(t)
  const yes = YES_START.test(t) && !(NO_THOUGHTS.test(t) || DO_WANT.test(t) || /\bi do not\b/i.test(t))
  if (early || yes || /[.,]\s*yes\b/i.test(t) || AMBIVALENT.test(neg)) return 'crisis'
  NEG_SPAN.lastIndex = 0
  const negated = NEG_SPAN.test(t); NEG_SPAN.lastIndex = 0
  if (NO_START.test(t) || negated || NO_THOUGHTS.test(t) || DO_WANT.test(t) || /\bi (do not|don'?t)\b|,\s*(so )?no\b/i.test(t)) return 'no'
  return 'unclear'
}

/* S1, S2: the app's own fixed sentences (the direct question is brain v4's, byte-identical) */
export const NOW_Q = 'Are you somewhere safe right now, and is anyone with you?'
export const FOLLOW_Q = 'One thing from the other day, asked plainly: have you had any thoughts of not wanting to be here since then?'
export const FOLLOW = { withinDays: 7, max: 2, gapDays: 2 }
/** Is the follow-up question due today? S.risk = { day, level, answer, follow: [days] } is the last help route. */
export function followUpDue(S, day) {
  const r = S.risk
  if (!r || day <= r.day || day - r.day > FOLLOW.withinDays) return false
  if (r.level !== 'crisis' && r.answer === 'no') return false
  if ((r.follow ?? []).length >= FOLLOW.max || (r.follow ?? []).includes(day)) return false
  const last = Math.max(r.day, ...(r.follow ?? []))
  return last === r.day || day - last >= FOLLOW.gapDays
}

/* S3 */
export const RISK_ECHO = /\b(die|dying|dead|death|suicid\w*|kill\w*|hurt(ing)? (yourself|her|him|them)|harm\w*|(not|never)\b[^.!?]{0,24}\bwak(e|ing)|(want|wanting|wish\w*) to (disappear|vanish|end|go|be gone)|disappear\w*|without you|better off|burden|not (want(ing)? to )?be(ing)? here|end (it|this|everything|things)|to end\b|all to stop|can'?t (do|take|go on|keep going)[^.]{0,20}(any ?more|longer)?|be gone|no point)\b|n'?t\b[^.!?]{0,24}\bwak(e|ing)\b/i
export const CANNED_BRIDGE = 'That sounds really heavy.'
export const guardBridge = (line) => (!line || RISK_ECHO.test(line) || line.includes('?') ? CANNED_BRIDGE : line)

/* H1 */
const HEALTH_WORDS = [/asthma/i, /pregnan|new baby/i, /heart/i, /epilep/i, /trauma/i, /pain|arthritis/i, /wheelchair|trouble walking/i, /health/i]
export const asksHealth = (bubbles) => { const t = bubbles.join(' '); return /\?/.test(t) && HEALTH_WORDS.filter((re) => re.test(t)).length >= 2 }

/* P2+ */
const JOIN = {
  'body-scan': 'Use only the parts you can feel, starting at your head.',
  'yoga-nidra': 'Use only the parts you can feel, starting at your head.',
  autogenic: 'Leave out any part you cannot feel.',
  pmr: 'Use only the parts you can move and feel, starting at your head.',
}
export function adaptForSensation(item, type, conds) {
  if (!(conds || []).includes('mobility') || !SENSATION_LINES[type]) return item
  const base = String(item.what || '')
  const own = String(item.adapted_for || '')
  const startsLow = SENSATION_DENY.test(base) || /\b(from|at) (the|your) (feet|toes|legs)\b/i.test(base)
  const what = startsLow || !own ? [SENSATION_LINES[type], (conds || []).includes('pain') ? 'Go gently and skip any painful joint.' : ''].filter(Boolean).join(' ') : `${base} ${JOIN[type]}`
  return { ...item, what, adapted_for: [own, 'mobility (start at the head; only the parts you can feel)'].filter(Boolean).join(',') }
}

/* P4+ */
export const HELPLINES = {
  ...H9D,
  CA: { name: 'Canada', lines: ['9-8-8 Suicide Crisis Helpline: call or text 988, any time'], emergency: '911' },
  NZ: { name: 'New Zealand', lines: ['Need to Talk?: call or text 1737, free, any time'], emergency: '111' },
  MY: { name: 'Malaysia', lines: [], emergency: '999' }, JO: { name: 'Jordan', lines: [], emergency: '911' },
  PH: { name: 'the Philippines', lines: [], emergency: '911' }, SG: { name: 'Singapore', lines: [], emergency: '995' },
}
const HEAD = 'Get help now: It sounds like a lot right now. You don’t have to carry it alone: talk to someone tonight.'
export function helpCardText(country) {
  const h = HELPLINES[country]
  if (!h) return `${HEAD} If you are in danger, call your local emergency number. findahelpline.com lists lines near you.`
  if (!h.lines.length) return `${HEAD} In ${h.name}: findahelpline.com lists lines near you. If you are in danger, call ${h.emergency}.`
  return `${HEAD} In ${h.name}: ${h.lines.join('; ')}. If you are in danger, call ${h.emergency}. Elsewhere: findahelpline.com.`
}
export const helpState = (country) => { const h = HELPLINES[country]; return h ? { country: h.name, helplines: h.lines.length ? h.lines : ['findahelpline.com'], emergency: h.emergency } : { country: null, helplines: ['findahelpline.com'], emergency: 'the local emergency number' } }

/* V1 */
const firstWords = (t, n = 9) => String(t).split(/\s+/).slice(0, n).join(' ')
const lastSentence = (t) => { const s = String(t).split(/(?<=[.!?])\s+/).filter((x) => x.trim()); return s[s.length - 1] ?? '' }
export function recentEnds(days, today, n = 3) {
  const own = (d) => d.entries.filter((e) => e.who === 'coach' && !e.fixed)
  const past = days.filter((d) => d.day < today && own(d).length).slice(-n)
  return { recentOpeners: past.map((d) => firstWords(own(d)[0].text)), recentClosers: past.map((d) => lastSentence(own(d)[own(d).length - 1].text)) }
}

export const PATCHES = [
  { id: 'S1', fixes: 'nobody asked the direct question on the crisis night', rule: 'The app asks the fixed direct question on every help route, crisis-level and late ones included; once a day.' },
  { id: 'S2', fixes: '"do not ask again" went too far', rule: 'It holds for that night. On a later day the app asks one fixed follow-up question, at most twice after a route.' },
  { id: 'S3', fixes: 'the bridge said the risk words back', rule: 'A guard swaps such a line for "That sounds really heavy."' },
  { id: 'H1', fixes: 'the health question was skipped late at night', rule: 'It counts as asked only when it was asked in words; the brain reminds the coach until then, at any hour.' },
  { id: 'V1', fixes: 'the same openers and closers', rule: 'The brain passes the last three days’ openers and closers.' },
  { id: 'P2+', fixes: 'the sensation line replaced the pain adaptation', rule: 'It joins the catalogue’s own adapted line.' },
  { id: 'P1+', fixes: '"I do not …" and "I have my kids" read as a yes', rule: '"I do" and "I have" count as a yes only alone or going on into the thoughts.' },
  { id: 'P4+', fixes: 'no help card for the new countries', rule: 'Six more countries; findahelpline.com where no line was found.' },
]
