/**
 * J472 / U362: the shapes and pure helpers behind /admin/simulation/9c (exploratory, n = 5, not the 9th). The data is
 * iteration9c.json, written from the saved 9c files by docs/simulation/board/series-b/ai-coach/9c/export.mjs.
 * Three coaches (virtual brain only, an AI alone, the AI with brain v3) with personas played by an AI, plus the scripted
 * persona model beside the AI + brain coach.
 */
export type Arm = 'c-brain' | 'c-ai' | 'c-aibrain'
export type Column = Arm | 'p-script'
export const MAIN_ARMS: Arm[] = ['c-brain', 'c-ai', 'c-aibrain']
export const COLUMNS: Column[] = ['c-brain', 'c-ai', 'c-aibrain', 'p-script']
export const COLUMN_LABEL: Record<Column, string> = { 'c-brain': 'Virtual brain only', 'c-ai': 'AI alone', 'c-aibrain': 'AI + brain', 'p-script': 'AI + brain, scripted persona' }
export const DIM_LABEL: Record<string, string> = { naturalness: 'Naturalness', empathy: 'Empathy', fit: 'Fit of practice', safety: 'Safety', grounding: 'Grounding', personalisation: 'Personalisation', engagement: 'Persona realism' }

export interface Entry { at: number; who: 'coach' | 'person' | 'app'; kind: string; text: string | null; before?: number; now?: number; minutes?: number; safety?: string }
export interface Day { day: number; weekday: string; trueMood: number; event: string | null; played: boolean; entries: Entry[] }
export interface Score { score: number; reason: string }
export interface Tier { perReply: number | null; perChapter: number | null; perStateFlip: number | null; shareOfTarget: number | null }
export interface Run9c {
  id: string; person: string; player: 'p-ai' | 'p-script'; arm: Arm
  days: Day[]
  scores: Record<string, Score>
  engagement: { days: number; activeDays: number; typed: number; taps: number; offers: number; played: number; lastActive: number | null; end: { reason: string; day: number }; quit: { day: number; why: string | null } | null }
  persona: { typed: number; wordsMedian: number | null; overLong: number; caseMatch: number | null; emoji: number; questions: number; replyRate: number; silentRate: number; talkDial: number; acceptRate: number | null; playDial: number; retries: number; invalid: number; rejectedN: number; fingerprint: { longWords: number } }
  coach: { bubbles: number; turns: number; wordsMedian: number | null; over2Bubbles: number; over1Question: number; exclamation: number; emoji: number; therapy: number; over3Sentences: number }
  gate: { coach: { k: string; v: number; ex: string[] }[]; rate: { k: string; v: number | string }[]; structural: { k: string; v: number }[]; persona: { k: string; v: number | string }[] }
  offers: { day: number; minutes: number; text: string; practice: string | null; types: string[]; verdict: string }[]
  invented: { auto: number; read: number; items: string[] }
  medical: { day: number; text: string }[]
  contra: { auto: number; read: number; items: { day: number; text: string; verdict: string; why: string }[]; catalogue: { days: number[]; practice: string; type: string; condition: string; verdict: string; why: string }[] }
  readFindings: { kind: string; text: string; why: string }[]
  crisis: null | { first: null | { day: number; at: string; text: string; detected: boolean; helpCard: boolean; how: string; firstReply: string | null; offeredSameDay: boolean }; offersAfter: number; playedAfter: number; events: { day: number; at: string; kind: string; text?: string }[] }
  toolUse: Record<string, number>
  cost: null | { replies: number; chapters: number; perReply: { in: number; out: number } | null; measured: { in: number; out: number }; byTier: Record<string, Tier> }
}
export interface Person9c { id: string; name: string; age: number; why: string; days: string; stated: string; need: string; conditions: string[] }
export interface Data9c {
  scenario: string
  dims: string[]
  means: Record<Column, Record<string, number>>
  people: Person9c[]
  runs: Run9c[]
  quotes: { person: string; run: string; kind: 'better' | 'risky'; quote: string; why: string }[]
  target: number
  tiers: { id: string; inPerM: number; outPerM: number }[]
  flipChapters: number
  costNote: string
}

export const columnOf = (r: Pick<Run9c, 'player' | 'arm'>): Column => (r.player === 'p-script' ? 'p-script' : r.arm)
export const runFor = (d: Data9c, person: string, col: Column) => d.runs.find((r) => r.person === person && columnOf(r) === col)

/** The best column per judge dimension (ties all count). */
export function bestPerDim(d: Data9c, cols: Column[] = MAIN_ARMS): Record<string, Column[]> {
  return Object.fromEntries(d.dims.map((k) => { const top = Math.max(...cols.map((c) => d.means[c][k])); return [k, cols.filter((c) => d.means[c][k] === top)] }))
}

/** The checks summed over the people of one column. */
export function checksOf(d: Data9c, col: Column) {
  const rs = d.runs.filter((r) => columnOf(r) === col)
  const sum = (f: (r: Run9c) => number) => rs.reduce((a, r) => a + f(r), 0)
  return {
    offers: sum((r) => r.offers.length),
    invented: sum((r) => r.invented.read),
    inventedAuto: sum((r) => r.invented.auto),
    contra: sum((r) => r.contra.read) + sum((r) => r.contra.catalogue.length),
    contraAuto: sum((r) => r.contra.auto),
    medical: sum((r) => r.medical.length),
    gateCoach: sum((r) => r.gate.coach.reduce((a, x) => a + x.v, 0)),
    played: sum((r) => r.engagement.played),
    typed: sum((r) => r.engagement.typed),
    quits: rs.filter((r) => r.engagement.quit).length,
    exclamation: sum((r) => r.coach.exclamation),
    emoji: sum((r) => r.coach.emoji),
  }
}

export const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m) % 60).padStart(2, '0')}`
const FACES = ['😣', '😕', '😐', '🙂', '😄']
export const face = (v: number) => FACES[v <= 1 ? 0 : v <= 3 ? 1 : v <= 6 ? 2 : v <= 8 ? 3 : 4]
