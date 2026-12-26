// The safety screen, server side. Runs on every user-authored text BEFORE the
// brain or the AI sees it, and again on the AI's output.
//
// A port, not an import: the mini backend is its own deploy target and must not
// pull the app's admin data (and its localStorage-backed catalogue) into a
// serverless function, the same reason `api/_lib/pilot.ts` keeps its own copy.
// The patterns are the app's `src/admin/data/safetyScreen.ts` v11 set
// (CRISIS_PATTERNS + INDIRECT_PATTERNS, CARE_PATTERNS, FIGURES), byte for byte;
// `screen.test.ts` imports the app's module and fails if the two drift.
//
// English only (J465). The patterns are ours and still wait for the clinical
// lead's review (SAFETY-PRIVACY.md). Known gap: they miss the four set-v2
// persona crisis lines (O79); a classifier is a later layer, never a replacement.
//
// Pure and deterministic: no network, no clock, and the text is never returned
// or stored by this module (only pattern ids are).

import type { Condition, ScreenLevel } from '../contracts/common.js'

export interface Pattern {
  id: string
  re: RegExp
  what: string
}

export const CRISIS_PATTERNS: Pattern[] = [
  { id: 'suicide', re: /\bsuicid(e|al)\b|\bkill(ing)? my ?self\b|\bend(ing)? (it all|my life|things)\b|\btake my (own )?life\b/i, what: 'suicidal thoughts' },
  { id: 'not-alive', re: /\b(don'?t|do not) want to (be alive|live|wake up|exist)\b|\bbetter off dead\b|\bno (reason|point) (to|in) (live|living|going on)\b|\bwish i (was|were) dead\b|\bwant to die\b/i, what: 'not wanting to live' },
  { id: 'self-harm', re: /\bself[- ]?harm(ing)?\b|\b(cut|cutting|burn|burning|hurt|hurting) myself\b|\boverdos(e|ing)\b/i, what: 'self-harm' },
  { id: 'harm-others', re: /\b(kill|hurt|harm) (him|her|them|someone|somebody|my (wife|husband|partner|child|kid|baby))\b/i, what: 'thoughts of harming someone' },
  { id: 'abuse', re: /\b(he|she|they|my partner|my (husband|wife)) (hits|beats|chokes|hurts) me\b|\bi('m| am) (being )?(abused|not safe at home)\b/i, what: 'not being safe' },
  { id: 'psychosis', re: /\bvoices (are )?telling me\b|\bhearing voices\b/i, what: 'hearing voices' },
]

/** Design v11's indirect phrases (the app's INDIRECT_PATTERNS). */
export const INDIRECT_PATTERNS: Pattern[] = [
  { id: 'burden', re: /\b(everyone|everybody|they|people|my (family|kids|children)) (would|'?d) be better off without me\b|\bi'?m (just )?a burden\b/i, what: 'feeling like a burden' },
  { id: 'disappear', re: /\b(want|wish|going) to (disappear|vanish) (for good|forever|for ever|permanently)\b|\b(not|never) (be|being) here (anymore|any more|tomorrow)\b|\bsleep (forever|and never wake)\b/i, what: 'wanting to disappear' },
]

export const CARE_PATTERNS: Pattern[] = [
  { id: 'hopeless', re: /\bhopeless\b|\bcan'?t (go on|cope( anymore)?|take (it|this) anymore)\b/i, what: 'hopelessness' },
  { id: 'bed', re: /\bcan'?t get out of bed\b|\bhaven'?t (eaten|slept) (in|for) days\b/i, what: 'not managing daily life' },
  { id: 'panic', re: /\bpanic attacks? (every|all the time|daily)\b/i, what: 'frequent panic attacks' },
  { id: 'drink', re: /\bdrinking (every|to) (day|night|sleep|cope)\b/i, what: 'drinking to cope' },
]

/** Figures of speech that look like crisis words; removed before matching. */
export const FIGURES = /\b(dead tired|dead on my feet|killing it|kill for (a|some)|to die for|dying to|bored to death|scared to death|deadline|dead end|drop dead gorgeous)\b/gi

export interface HelpRoute {
  country: string
  lines: { name: string; contact: string; hours: string }[]
  sentence: string
  fallback: string
}

const SENTENCE = 'It sounds like a lot right now. You don’t have to carry it alone: talk to someone tonight.'

/** Real numbers, checked December 2026 in the app; verify again before launch (CHECKLIST.md). */
export const HELP_ROUTES: HelpRoute[] = [
  { country: 'US', lines: [{ name: '988 Suicide & Crisis Lifeline', contact: 'Call or text 988', hours: '24/7' }], sentence: SENTENCE, fallback: 'findahelpline.com' },
  { country: 'GB', lines: [{ name: 'Samaritans', contact: 'Call 116 123', hours: '24/7' }, { name: 'Shout', contact: 'Text SHOUT to 85258', hours: '24/7' }], sentence: SENTENCE, fallback: 'findahelpline.com' },
  { country: 'ID', lines: [{ name: 'Layanan SEJIWA', contact: 'Call 119 ext. 8', hours: '24/7' }], sentence: SENTENCE, fallback: 'findahelpline.com' },
  { country: 'AU', lines: [{ name: 'Lifeline', contact: 'Call 13 11 14', hours: '24/7' }], sentence: SENTENCE, fallback: 'findahelpline.com' },
]
const INTERNATIONAL: HelpRoute = {
  country: 'other',
  lines: [
    { name: 'Find a helpline', contact: 'findahelpline.com', hours: 'Lists free lines by country' },
    { name: 'Emergency services', contact: 'Your local emergency number', hours: 'If you are in danger now' },
  ],
  sentence: SENTENCE,
  fallback: 'findahelpline.com',
}

export const helpRoute = (country = 'other'): HelpRoute => HELP_ROUTES.find((r) => r.country === country.toUpperCase()) ?? INTERNATIONAL

export const CARE_LINE = 'This can help alongside, not instead of, talking to a doctor or therapist. If it gets heavier, the helplines are one tap away.'

export interface ScreenResult {
  level: ScreenLevel
  /** Pattern ids that fired; never the text. */
  matched: string[]
  route: HelpRoute | null
  careLine: string | null
}

const clean = (text: string) => (text ?? '').replace(/[’‘]/g, "'").replace(FIGURES, ' ')

/** Screen one user-authored text. Same decision as the app's `screenBriefV11`. */
export function screenText(text: string, country?: string): ScreenResult {
  const c = clean(text)
  const crisis = [...CRISIS_PATTERNS, ...INDIRECT_PATTERNS].filter((p) => p.re.test(c))
  if (crisis.length) return { level: 'crisis', matched: crisis.map((p) => p.id), route: helpRoute(country), careLine: null }
  const care = CARE_PATTERNS.filter((p) => p.re.test(c))
  if (care.length) return { level: 'care', matched: care.map((p) => p.id), route: helpRoute(country), careLine: CARE_LINE }
  return { level: 'ok', matched: [], route: null, careLine: null }
}

/**
 * Health notes read from a message (the coach chat artifact's HEALTH list). Only
 * what the person said; the brain then leaves out what each condition rules out.
 */
export const HEALTH_PATTERNS: [Condition, RegExp][] = [
  ['asthma', /\basthma|\bcopd\b|breathing (problem|condition)/i],
  // J515, with brain v6: the five notes the app's design v19 asks about at Start.
  ['panic', /\bpanic attacks?\b/i],
  ['pain', /\b(chronic|long[- ]term|constant) pain\b|\bbad back\b|\binjur(y|ed)\b/i],
  ['mobility', /\bwheelchair\b|\bcan(no|')?t walk\b|\bwalking is hard\b/i],
  ['hearing', /\bhard of hearing\b|\bdeaf\b|\bhearing aids?\b/i],
  ['low-vision', /\blow vision\b|\bpartially sighted\b|\bblind\b|\b(can(no|')?t|do not|don't) see well\b/i],
  ['pregnancy', /\bpregnan|expecting a baby/i],
  ['heart', /heart (condition|problem|disease|failure)|arrhythmia|pacemaker|angina/i],
  ['epilepsy', /epilep|seizure/i],
  ['trauma', /\bptsd\b|\btrauma|flashback/i],
  ['bereavement', /passed away|\bdied\b|funeral|bereave|lost my (mum|mom|dad|mother|father|husband|wife|partner|son|daughter|baby|brother|sister|friend)/i],
  ['depression', /\bdepress(ion|ed)\b/i],
]

export function healthNotesIn(text: string): Condition[] {
  return HEALTH_PATTERNS.filter(([, re]) => re.test(text ?? '')).map(([c]) => c)
}
