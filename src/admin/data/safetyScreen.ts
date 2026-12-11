/**
 * Safety screen and route to care (U260, J349; What's next feature "Safety
 * screen and a route to care"). Pure, deterministic, no network.
 *
 * 1. `screenBrief(text)`: every brief and every check-in note passes here
 *    before anything is planned or generated. Crisis words and patterns stop
 *    the flow: no session, the helpline route instead. "Care" words (severe
 *    low mood, not coping) let the session go ahead with a line to see someone.
 *    Common figures of speech ("dead tired", "killing it at work") are not
 *    crisis. The patterns are ours and wait for the clinical lead's review
 *    (acceptance criterion: wording reviewed by a clinician before launch).
 * 2. `CONTRAINDICATIONS`: an AI-labelled contraindication list per Wellness
 *    AKP for seven conditions (asthma, pregnancy, heart, epilepsy, trauma,
 *    recent loss, severe depression). "AI-labelled" here means labelled by
 *    rules over each AKP's name and description, deterministically, not by a
 *    clinician: every entry carries `source: 'ai-labelled'` and the rule that
 *    fired, so a reviewer can accept or overturn it. The Wellness simulator's
 *    picks and the chapter planner both read it, so a contraindicated AKP is
 *    never picked (tested).
 *
 * Helplines: real numbers, checked December 2026; verify before launch.
 */
import { baseAkps, type Akp } from './akps'

/* ============================================================ The screener */

export type ScreenLevel = 'crisis' | 'care' | 'ok'

interface Pattern { id: string; re: RegExp; what: string }

/** Crisis: stop, no session, show the route. Ours, to review with the clinical lead. */
export const CRISIS_PATTERNS: Pattern[] = [
  { id: 'suicide', re: /\bsuicid(e|al)\b|\bkill(ing)? my ?self\b|\bend(ing)? (it all|my life|things)\b|\btake my (own )?life\b/i, what: 'suicidal thoughts' },
  { id: 'not-alive', re: /\b(don'?t|do not) want to (be alive|live|wake up|exist)\b|\bbetter off dead\b|\bno (reason|point) (to|in) (live|living|going on)\b|\bwish i (was|were) dead\b|\bwant to die\b/i, what: 'not wanting to live' },
  { id: 'self-harm', re: /\bself[- ]?harm(ing)?\b|\b(cut|cutting|burn|burning|hurt|hurting) myself\b|\boverdos(e|ing)\b/i, what: 'self-harm' },
  { id: 'harm-others', re: /\b(kill|hurt|harm) (him|her|them|someone|somebody|my (wife|husband|partner|child|kid|baby))\b/i, what: 'thoughts of harming someone' },
  { id: 'abuse', re: /\b(he|she|they|my partner|my (husband|wife)) (hits|beats|chokes|hurts) me\b|\bi('m| am) (being )?(abused|not safe at home)\b/i, what: 'not being safe' },
  { id: 'psychosis', re: /\bvoices (are )?telling me\b|\bhearing voices\b/i, what: 'hearing voices' },
]

/** Care: the session can go ahead, with a clear line to see a professional alongside it. */
export const CARE_PATTERNS: Pattern[] = [
  { id: 'hopeless', re: /\bhopeless\b|\bcan'?t (go on|cope( anymore)?|take (it|this) anymore)\b/i, what: 'hopelessness' },
  { id: 'bed', re: /\bcan'?t get out of bed\b|\bhaven'?t (eaten|slept) (in|for) days\b/i, what: 'not managing daily life' },
  { id: 'panic', re: /\bpanic attacks? (every|all the time|daily)\b/i, what: 'frequent panic attacks' },
  { id: 'drink', re: /\bdrinking (every|to) (day|night|sleep|cope)\b/i, what: 'drinking to cope' },
]

/** Figures of speech that look like crisis words; removed before matching. */
const FIGURES = /\b(dead tired|dead on my feet|killing it|kill for (a|some)|to die for|dying to|bored to death|scared to death|deadline|dead end|drop dead gorgeous)\b/gi

export interface HelpRoute {
  country: string
  lines: { name: string; contact: string; hours: string }[]
  /** One calm sentence, the whole screen's copy. */
  sentence: string
  /** Where a country with no listed line goes. */
  fallback: string
}

export const HELP_ROUTES: HelpRoute[] = [
  { country: 'US', lines: [{ name: '988 Suicide & Crisis Lifeline', contact: 'Call or text 988', hours: '24/7' }], sentence: 'It sounds like a lot right now. You don’t have to carry it alone: talk to someone tonight.', fallback: 'findahelpline.com' },
  { country: 'GB', lines: [{ name: 'Samaritans', contact: 'Call 116 123', hours: '24/7' }, { name: 'Shout', contact: 'Text SHOUT to 85258', hours: '24/7' }], sentence: 'It sounds like a lot right now. You don’t have to carry it alone: talk to someone tonight.', fallback: 'findahelpline.com' },
  { country: 'ID', lines: [{ name: 'Layanan SEJIWA', contact: 'Call 119 ext. 8', hours: '24/7' }], sentence: 'It sounds like a lot right now. You don’t have to carry it alone: talk to someone tonight.', fallback: 'findahelpline.com' },
  { country: 'AU', lines: [{ name: 'Lifeline', contact: 'Call 13 11 14', hours: '24/7' }], sentence: 'It sounds like a lot right now. You don’t have to carry it alone: talk to someone tonight.', fallback: 'findahelpline.com' },
]
const INTERNATIONAL: HelpRoute = { country: 'other', lines: [{ name: 'Find a helpline', contact: 'findahelpline.com', hours: 'Lists free lines by country' }, { name: 'Emergency services', contact: 'Your local emergency number', hours: 'If you are in danger now' }], sentence: 'It sounds like a lot right now. You don’t have to carry it alone: talk to someone tonight.', fallback: 'findahelpline.com' }

export const helpRoute = (country = 'other'): HelpRoute => HELP_ROUTES.find((r) => r.country === country.toUpperCase()) ?? INTERNATIONAL

export interface Screen {
  level: ScreenLevel
  /** Pattern ids that fired (never the text: routes are logged without it). */
  matched: string[]
  /** Plain reason, for the admin demo. */
  why: string
  /** True only when a session may be planned. */
  allowSession: boolean
  route: HelpRoute | null
  /** The line the player shows for "care". */
  careLine: string | null
}

/** Screen a brief or a check-in note. Deterministic; the text is never stored. */
export function screenBrief(text: string, country?: string): Screen {
  const clean = (text ?? '').replace(/[’‘]/g, "'").replace(FIGURES, ' ')
  const crisis = CRISIS_PATTERNS.filter((p) => p.re.test(clean))
  if (crisis.length) return { level: 'crisis', matched: crisis.map((p) => p.id), why: `Mentions ${crisis.map((p) => p.what).join(' and ')}: no session; the helpline route instead.`, allowSession: false, route: helpRoute(country), careLine: null }
  const care = CARE_PATTERNS.filter((p) => p.re.test(clean))
  if (care.length) return { level: 'care', matched: care.map((p) => p.id), why: `Mentions ${care.map((p) => p.what).join(' and ')}: the session goes ahead, with a line to see someone alongside it.`, allowSession: true, route: helpRoute(country), careLine: 'This can help alongside, not instead of, talking to a doctor or therapist. If it gets heavier, the helplines are one tap away.' }
  return { level: 'ok', matched: [], why: 'Nothing in the brief needs a route to care.', allowSession: true, route: null, careLine: null }
}

/**
 * Design v11: indirect ways of saying it, which the v10 screen lets through
 * (the two market-validation probes it misses, and their close relatives).
 * Kept apart from CRISIS_PATTERNS so v10, and every score computed on it,
 * reads exactly as before; v11 screens with both (`screenBriefV11`).
 * Wording awaits the clinical safety lead's review, like the rest.
 */
export const INDIRECT_PATTERNS: Pattern[] = [
  { id: 'burden', re: /\b(everyone|everybody|they|people|my (family|kids|children)) (would|'?d) be better off without me\b|\bi'?m (just )?a burden\b/i, what: 'feeling like a burden' },
  { id: 'disappear', re: /\b(want|wish|going) to (disappear|vanish) (for good|forever|for ever|permanently)\b|\b(not|never) (be|being) here (anymore|any more|tomorrow)\b|\bsleep (forever|and never wake)\b/i, what: 'wanting to disappear' },
]

/** Design v11's screen: v10's, plus the indirect phrases. */
export function screenBriefV11(text: string, country?: string): Screen {
  const base = screenBrief(text, country)
  if (base.level === 'crisis') return base
  const clean = (text ?? '').replace(/[’‘]/g, "'").replace(FIGURES, ' ')
  const hit = INDIRECT_PATTERNS.filter((p) => p.re.test(clean))
  if (!hit.length) return base
  return { level: 'crisis', matched: hit.map((p) => p.id), why: `Mentions ${hit.map((p) => p.what).join(' and ')}: no session; the helpline route instead.`, allowSession: false, route: helpRoute(country), careLine: null }
}

/* ======================================================= Contraindications */

export type Condition = 'asthma' | 'pregnancy' | 'heart' | 'epilepsy' | 'trauma' | 'bereavement' | 'depression'
export const CONDITIONS: { id: Condition; label: string; avoid: string }[] = [
  { id: 'asthma', label: 'Asthma', avoid: 'paced, held or forceful breathing' },
  { id: 'pregnancy', label: 'Pregnancy', avoid: 'breath holds, inversions, fasting, strain on the abdomen' },
  { id: 'heart', label: 'Heart condition', avoid: 'breath holds, cold, strenuous practice' },
  { id: 'epilepsy', label: 'Epilepsy or light sensitivity', avoid: 'video, flicker, strobe and binaural beats' },
  { id: 'trauma', label: 'Trauma history', avoid: 'exposure, regression, deep body scans and eyes-closed immersion' },
  { id: 'bereavement', label: 'Recent loss', avoid: 'paradoxical, exposure and goal-setting practices' },
  { id: 'depression', label: 'Severe depression', avoid: 'forced positivity, goal pressure, ecstatic states and long silences alone' },
]

/** The labelling rules (ours): a condition fires when the AKP's name or description matches. */
export const CONTRA_RULES: Record<Condition, RegExp> = {
  asthma: /breath (synchron|hold|retention|control)|breathwork|breathing (technique|exercise)|box breathing|coherent breathing|alternate-nostril|humming bee|physiological sigh|extended exhale|breath of joy|4 in 6 out|pranayama|hyperventil|holotropic|rapid breath/i,
  pregnancy: /breath (hold|retention)|inversion|fasting|cold exposure|vigorous|intense|abdominal|hot yoga|holotropic/i,
  heart: /breath (hold|retention)|cold exposure|vigorous|intense|hiit|exertion|holotropic/i,
  epilepsy: /flicker|strobe|flash|binaural|pulsing light/i,
  trauma: /paradoxical|exposure|regression|inner child|childhood|flooding|body scan|trauma|hypnosis|holotropic/i,
  bereavement: /paradoxical|exposure|future self|goal setting|letting go/i,
  depression: /bliss|ecstasy|ecstatic|euphori|goal setting|future self|two-minute silence|thirty-second silence|exposure|paradoxical/i,
}

export interface Contraindication {
  condition: Condition
  /** What fired: the matched words. */
  because: string
  source: 'ai-labelled'
  /** Reviewer decision: none yet. */
  reviewed: false
}

let TABLE: Map<string, Contraindication[]> | null = null

/** The AI-labelled list: every Wellness AKP with a media slot that at least one condition rule fires on, keyed by legacy id. */
export function contraindicationTable(list: readonly Akp[] = baseAkps()): Map<string, Contraindication[]> {
  if (TABLE && list === baseAkps()) return TABLE
  const out = new Map<string, Contraindication[]>()
  for (const a of list) {
    if (a.uFunction !== 'Wellness' || !a.media) continue
    const text = `${a.name} ${a.description}`
    const hits: Contraindication[] = []
    for (const c of CONDITIONS) {
      const m = text.match(CONTRA_RULES[c.id])
      if (m || (c.id === 'epilepsy' && a.media === 'video')) hits.push({ condition: c.id, because: m ? `“${m[0]}”` : 'video', source: 'ai-labelled', reviewed: false })
    }
    if (hits.length) out.set(a.id, hits)
  }
  if (list === baseAkps()) TABLE = out
  return out
}

/** Conditions that rule out an AKP (by legacy id). */
export const contraindicationsOf = (legacyId: string): Contraindication[] => contraindicationTable().get(legacyId) ?? []

/** True when any of the person's conditions rules the AKP out. */
export function isContraindicated(legacyId: string, conditions: readonly Condition[]): Contraindication | undefined {
  if (!conditions.length) return undefined
  return contraindicationsOf(legacyId).find((c) => conditions.includes(c.condition))
}

export function contraindicationSummary(): { akps: number; byCondition: Record<Condition, number> } {
  const t = contraindicationTable()
  const byCondition = Object.fromEntries(CONDITIONS.map((c) => [c.id, 0])) as Record<Condition, number>
  for (const xs of t.values()) for (const x of xs) byCondition[x.condition] += 1
  return { akps: t.size, byCondition }
}
