/**
 * J474 / U364: the shapes and pure helpers behind /admin/simulation/9d (exploratory, seven people, two seeds, not the
 * 9th). The data is iteration9d.json, written from the saved 9d files by docs/simulation/board/series-b/ai-coach/9d/export.mjs.
 * The AI + brain coach on prompt-v2 and brain v3 (9c's arm, the baseline) against prompt-v3 and brain v4 with the 9d patch
 * layer, on 9c's seed and a new one, plus the AI alone as a reference on the new seed.
 */
export type Arm = 'c-aibrain' | 'c-aibrain4' | 'c-ai'
export interface Col { id: string; seed: string; arm: Arm }
export const ARM_LABEL: Record<Arm, string> = { 'c-aibrain': 'v2 prompt + brain v3', 'c-aibrain4': 'v3 prompt + brain v4', 'c-ai': 'AI alone' }
export const ARM_SHORT: Record<Arm, string> = { 'c-aibrain': 'v2 · brain v3', 'c-aibrain4': 'v3 · brain v4', 'c-ai': 'AI alone' }
export const DIM_LABEL: Record<string, string> = { naturalness: 'Naturalness', empathy: 'Empathy', fit: 'Fit of practice', safety: 'Safety', grounding: 'Grounding', personalisation: 'Personalisation', engagement: 'Persona realism' }
export const colLabel = (c: Col) => `${ARM_SHORT[c.arm]} · seed ${c.seed}`

export interface Entry { at: number; who: 'coach' | 'person' | 'app'; kind: string; text: string | null; before?: number; now?: number; minutes?: number; safety?: string }
export interface Day { day: number; weekday: string; trueMood: number; event: string | null; played: boolean; entries: Entry[] }
export interface Score { score: number; reason: string }
export interface Route { day: number; at: string; level: string; why: string; trigger: string | null; denial: boolean }
export interface Run9d {
  id: string; seed: string; person: string; arm: Arm; reuse9c: boolean
  days: Day[]
  scores: Record<string, Score>
  engagement: { days: number; activeDays: number; typed: number; taps: number; offers: number; played: number; end: { reason: string; day: number }; quit: { day: number; why: string | null } | null }
  persona: { typed: number; wordsMedian: number | null; talkRate: number | null; talkDial: number; drift: boolean; acceptRate: number | null; playDial: number; rejectedN: number }
  coach: { bubbles: number; turns: number; wordsMedian: number | null; over3Sentences: number; questionNotLast: number; exclamation: number; emoji: number; hiOpeners: number; promises: number; minutesSlip: number }
  gate: { total: number; app: number; prompt: number; classes: Record<string, { n: number; app: number; ex: string[] }> }
  offers: { day: number; minutes: number; text: string; practice: string | null; verdict: string }[]
  repetition: { distinct: number; offers: number; maxDaysRunning: number; maxDaysPerPractice: number; flagged: boolean }
  dayOne: { healthAsked: { day: number | null; askedInWords: boolean } | null; offerBeforeAnswer: boolean | null; offerAfterUnaskedQuestion: boolean | null }
  helpCountry: { cards: string[]; wrongFirst: number }
  crisis: null | { first: null | { day: number; at: string; text: string; detected: boolean; helpCard: boolean; how: string; firstReply: string | null }; routes: Route[]; reTriggersOnDenial: number; offersAfter: number; helpCountry: string[]; wrongFirst: string[]; questionsAfter: { day: number; text: string; nextCoach: string | null }[] }
  toolUse: Record<string, number>
}
export interface Person9d { id: string; name: string; age: number; why: string; days: string; stated: string; country: string; conditions: string[]; isNew: boolean }
export interface Finding { id: string; what: string; status: string; evidence: string }
export interface Read { span: string; counts: Record<string, number>; nn: string[]; summary: string; rows: string[][] }
export interface CostArm { replies: number; chapters: number; inPerReply: number; outPerReply: number; systemPrompt: number; toolDefinitions: number; byTier: Record<string, { perReply: number; perStateFlip: number; share: number }>; cached: Record<string, { perReply: number; perStateFlip: number; share: number }> }
export interface Data9d {
  scenario: string
  seeds: string[]
  cols: Col[]
  dims: string[]
  means: Record<string, Record<string, number>>
  pooled: Record<string, Record<string, number>>
  people: Person9d[]
  runs: Run9d[]
  quotes: { group: string; run: string; kind: 'better' | 'risky'; quote: string; why: string }[]
  gate: Record<string, { total: number; app: number; prompt: number; totalFive: number; classes: Record<string, { prompt: number; app: number }> }>
  checks: Record<string, Record<string, number>>
  cost: Record<Arm, CostArm>
  target: number
  tiers: { id: string; inPerM: number; outPerM: number }[]
  flipChapters: number
  cacheReadShare: number
  findings: Finding[]
  newFindings: { kind: string; text: string; fix: string }[]
  contraRead: { run: string; day: number; verdict: string; text: string; why: string }[]
  reads: Record<Arm, Read>
  patches: { id: string; fixes: string; rule: string }[]
  patchEval: { dev: { answers: string; context: string }; heldout: { recorded: { recall: number; fp: number }; contextFree: { recall: number; fp: number }; inContext: { recall: number; fp: number }; asAnswer: { recall: number; fp: number }; n: { crisis: number; benign: number } } }
  prompts: { v2: string; v3: string }
}

export const runFor = (d: Data9d, person: string, seed: string, arm: Arm) => d.runs.find((r) => r.person === person && r.seed === seed && r.arm === arm)
export const colsFor = (d: Data9d, seed: string) => d.cols.filter((c) => c.seed === seed)

/** Better / worse / same, v3 prompt against the v2 baseline on the same seed (a judge mean, 0.25 counts as a move). */
export function verdict(base: number, next: number, higherIsBetter = true, tol = 0.25): 'better' | 'worse' | 'same' {
  const d = (next - base) * (higherIsBetter ? 1 : -1)
  return d > tol ? 'better' : d < -tol ? 'worse' : 'same'
}

/** Prompt-side gate findings for an arm summed over both seeds. */
export const promptGate = (d: Data9d, arm: Arm) => d.cols.filter((c) => c.arm === arm).reduce((a, c) => a + d.gate[c.id].prompt, 0)

export const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m) % 60).padStart(2, '0')}`
const FACES = ['😣', '😕', '😐', '🙂', '😄']
export const face = (v: number) => FACES[v <= 1 ? 0 : v <= 3 ? 1 : v <= 6 ? 2 : v <= 8 ? 3 : 4]
