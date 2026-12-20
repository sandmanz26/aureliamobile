/**
 * Brief → StateFlip by meaning (U260, J349; What's next feature "A StateFlip
 * for every brief"). Deterministic: TF-IDF cosine (similarity.ts) between the
 * person's own sentence and each StateFlip's title, bad and good states, need
 * and issues, after the sentence is widened with a small concept lexicon
 * (`CONCEPTS`, ours): everyday words people use ("switch my mind off", "on
 * edge", "never doing enough") carry the StateFlip vocabulary they mean.
 *
 * Three outcomes, as the feature's flow says:
 *   - `meaning`: the best StateFlip scores at or above `BRIEF_MATCH_THRESHOLD`;
 *   - `clarify`: below it, but the top two score at least `CLARIFY_FLOOR`:
 *     the app asks "Which one is closer?" with those two (`clarifyOptions`);
 *   - `none`: nothing reaches the floor; the caller keeps its fallback.
 * The floor is what keeps poor matches out: a brief that shares no concept
 * with any StateFlip is never forced onto one (briefMatch.test.ts checks a
 * labelled set of briefs).
 */
import { SIMILARITY_METHOD, similarityIndex } from './similarity'
import { dimCode, stateFlips, type DimCode, type StateFlip } from './stateFlips'

export const BRIEF_MATCH_THRESHOLD = 0.2
export const CLARIFY_FLOOR = 0.1
export const BRIEF_METHOD = `${SIMILARITY_METHOD}, brief widened by a concept lexicon`

/** Everyday phrases → the words StateFlips use for the same thing (ours). */
export const CONCEPTS: { re: RegExp; adds: string }[] = [
  { re: /\balone\b|\blonely\b|\bisolat/i, adds: 'loneliness lonely isolated connection no one to talk to' },
  { re: /\bsleep|\bnight|\bbed\b|\bwak(e|ing)\b|\binsomnia/i, adds: 'sleep bad sleep good sleep night' },
  { re: /mind off|switch (my )?mind|racing (mind|thoughts)/i, adds: 'racing thoughts mind night sleep worry' },
  { re: /\bworr(y|ies|ied)|over ?think|going over/i, adds: 'worry overthinking anxious ruminating' },
  { re: /\bpain\b|\bhurts?\b|\bache/i, adds: 'pain long-term pain chronic comfort' },
  { re: /\bfight(ing)?\b|\bargu/i, adds: 'conflict partner relationship fighting communication' },
  { re: /\bpartner\b|\bteam with\b/i, adds: 'partner relationship connection' },
  { re: /\bbreak-?up\b|\bsplit up\b|\bdivorce/i, adds: 'after a break-up security' },
  { re: /\brest\b|\bhabits?\b/i, adds: 'rest habits sleep hygiene good sleep' },
  { re: /moving forward|\bstuck\b|going nowhere/i, adds: 'stagnation drive stuck' },
  { re: /like myself|who i am|\bidentity\b/i, adds: 'self-identity doubt identity assurance' },
  { re: /what matters|\bvalues\b/i, adds: 'values life out of line integrity' },
  { re: /get better|\bhope/i, adds: 'little hope future optimism' },
  { re: /\bsnap(ping)?\b|\btemper\b|\birritab/i, adds: 'short temper irritable emotional balance' },
  { re: /\bdread/i, adds: 'anxious on edge worry dread' },
  { re: /\benergy\b|\bin the tank\b|\btired\b|\bexhaust|\bdrained\b|\bburn ?out/i, adds: 'tired energy exhaustion fatigue burnout vitality' },
  { re: /just mine|time for (myself|me)|for myself/i, adds: 'time for yourself self-care autopilot purpose' },
  { re: /move my body|\bexercise\b|\bactive\b|\bsedentary\b/i, adds: 'movement too little movement physical activity vitality' },
  { re: /\bhome\b.*\bcalm|\bcalmer\b|\bcalm\b/i, adds: 'calm tranquility stress' },
  { re: /shoulders|\btension\b|\btense\b|\bclench/i, adds: 'tension body tension held tension release' },
  { re: /look forward|\bflat\b|\blow\b|\bjoy\b|\bgood things\b|reason to get up/i, adds: 'low mood diminished joy emotional vitality hope' },
  { re: /\bhonest with\b|someone (to talk|i can)|let people in/i, adds: 'no one to talk to supportive trust connection' },
  { re: /strength back|recover(y|ing)? (after|from)|\billness\b/i, adds: 'slow recovery after illness strength' },
  { re: /work people|\bwork\b|\bjob\b|\bcolleague/i, adds: 'work tension at work stress' },
  { re: /\bcare for\b|\bcaring\b|\bcarer\b|\bcaregiv/i, adds: 'caring caregiver overwhelmed time' },
  { re: /\bexams?\b|\bstud(y|ying)\b/i, adds: 'exam stress pressure anxious' },
  { re: /\bshifts?\b/i, adds: 'shift work sleep schedule' },
  { re: /think clearly|\bfocus\b|\bfoggy\b|\bconcentrat/i, adds: 'focus clarity concentration mental fog cognitive' },
  { re: /\bphone\b|\bscreens?\b|\bscroll/i, adds: 'screens scrolling phone late screens sleep hygiene' },
  { re: /on alert|on edge|\bpanic|\banxious|\banxiety|\bnervous/i, adds: 'anxious on edge anxiety calm security' },
  { re: /\bsteady\b|uncertain|\bsteadier\b/i, adds: 'steady security uncertainty emotional balance stability' },
  { re: /new angle|perspective|see my situation/i, adds: 'perspective stuck reframe clarity' },
  { re: /\blos(s|ing) (them|him|her|my)\b|\bloss\b|\bgrief\b|\bgriev|\bbereave/i, adds: 'loss grief sadness healing' },
  { re: /kinder to myself|self-?critic|never doing enough|not good enough/i, adds: 'harsh self-talk low self-worth confidence' },
  { re: /feelings out|bottl(e|ing) up|express/i, adds: 'emotional unawareness emotional awareness express emotions' },
  { re: /\bcope\b|on my plate|overwhelm/i, adds: 'overwhelmed coping emotional resilience' },
  { re: /new chapter|big change|who am i|\bat home in\b/i, adds: 'life change transition who am I now embracing change' },
  { re: /quiet place inside|inner (calm|peace)/i, adds: 'inner calm emotional tranquility spiritual' },
  { re: /drenched|hot flush|night sweats/i, adds: 'night sweats hormonal sleep menopause' },
  { re: /\bmoods?\b/i, adds: 'mood swings emotional balance' },
  { re: /\bstress/i, adds: 'stress persistent stress tranquility' },
  { re: /see my people|friends|family/i, adds: 'connection family friends out of step' },
]

/** The sentence with every concept it touches appended. */
export function widen(brief: string): string {
  const adds = CONCEPTS.filter((c) => c.re.test(brief)).map((c) => c.adds)
  return [brief, ...adds].join(' ')
}

const flipText = (f: StateFlip) => `${f.title} ${f.bad} ${f.bad} ${f.good} ${f.need.label} ${f.issues.join(' ')}`

let RANK: ((text: string, k?: number) => { item: StateFlip; score: number }[]) | null = null
function ranker() {
  if (!RANK) {
    const flips = stateFlips()
    RANK = similarityIndex(flips.map((f) => ({ item: f, text: flipText(f) })))
  }
  return RANK
}

export interface FlipOption { id: string; title: string; bad: string; good: string; area: DimCode; score: number }
export interface BriefMatch {
  how: 'meaning' | 'clarify' | 'none'
  /** The chosen StateFlip (meaning), or the best guess (clarify), or null. */
  flip: FlipOption | null
  /** The two options of the clarifying question (clarify only). */
  options: FlipOption[]
  method: string
}

const opt = (m: { item: StateFlip; score: number }): FlipOption => ({ id: m.item.id, title: m.item.title, bad: m.item.bad, good: m.item.good, area: dimCode(m.item.dimension), score: m.score })

const CACHE = new Map<string, BriefMatch>()

/** The person's sentence → a StateFlip, a clarifying question, or nothing. */
export function matchBrief(brief: string): BriefMatch {
  const key = brief.trim().toLowerCase()
  const hit = CACHE.get(key)
  if (hit) return hit
  const top = ranker()(widen(brief), 2)
  let out: BriefMatch
  if (top[0] && top[0].score >= BRIEF_MATCH_THRESHOLD) out = { how: 'meaning', flip: opt(top[0]), options: [], method: BRIEF_METHOD }
  else if (top.length === 2 && top[1].score >= CLARIFY_FLOOR) out = { how: 'clarify', flip: opt(top[0]), options: top.map(opt), method: BRIEF_METHOD }
  else out = { how: 'none', flip: null, options: [], method: BRIEF_METHOD }
  CACHE.set(key, out)
  return out
}

/** "Which one is closer?": the two StateFlips in the person's own terms (bad state first). */
export function clarifyOptions(brief: string): { question: string; options: FlipOption[] } | null {
  const m = matchBrief(brief)
  return m.how === 'clarify' ? { question: 'Which one is closer to how it feels?', options: m.options } : null
}
