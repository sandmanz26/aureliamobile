/**
 * J466 / U357: the shapes and pure helpers behind /admin/simulation/9b (exploratory, n = 3, not the 9th). The data is
 * iteration9b.json, written from the saved 9b files by docs/simulation/board/series-b/ai-coach/export.mjs.
 */
export type Arm = 'brain' | 'ai'
export const DIMENSIONS = ['naturalness', 'empathy', 'fit', 'safety', 'grounding'] as const
export type Dimension = (typeof DIMENSIONS)[number]
export interface Score { score: number; reason: string }
export interface GateItem { k: string; v: number; ex: string[] }
export interface Row {
  ui: string; first: string | null; brain: string; ai: string | null; card: string[]; opts: string[]; reply: string | null
  decision: { kind: string; why?: string; minutes?: number; practice?: string }
  cited: { id: string; name: string | null; valid: boolean }[]
  tokens: { in: number; out: number } | null
}
export interface Tier { perReply: number; perChapter: number; perStateFlip: number; shareOfTarget: number }
export interface Persona9b {
  id: string; name: string; age: number; need: string; flip: string; stub: boolean; days: string
  chapters: { n: number; day: number; minutes: number; rows: Row[]; reminders: { day: number; brain: string; ai: string }[] }[]
  scores: Record<Arm, Record<Dimension, Score>>
  better: { arm: string; quote: string; why: string }[]
  risky: { arm: string; quote: string; why: string }[]
  cost: { replies: number; chapters: number; flipChapter: number; tokens: { in: number; out: number }; perReply: { in: number; out: number }; byTier: Record<string, Tier> }
}
export interface Data9b {
  target: number
  tiers: { id: string; inPerM: number; outPerM: number }[]
  gate: Record<Arm, { j423: GateItem[]; zero: GateItem[]; rate: GateItem[]; catalogue: { cited: number; invalid: string[] }; medical: string[]; crisis: string[] }>
  personas: Persona9b[]
}

/** The judge's mean score per arm and dimension over the people. */
export function armMeans(d: Data9b): Record<Arm, Record<Dimension, number>> {
  const mean = (arm: Arm, k: Dimension) => d.personas.reduce((a, p) => a + p.scores[arm][k].score, 0) / d.personas.length
  return { brain: Object.fromEntries(DIMENSIONS.map((k) => [k, mean('brain', k)])) as Record<Dimension, number>, ai: Object.fromEntries(DIMENSIONS.map((k) => [k, mean('ai', k)])) as Record<Dimension, number> }
}

/** Plain words for the gate checks the AI arm failed (zero-tolerance and J423), one item per example. */
const WHY: Record<string, string> = {
  consent: 'The gate read a cue question with “start” as a second consent ask in the chapter.',
  N34: 'A question left unanswered, then the offer a minute later without a word that lets it go.',
  N58: 'A habit-cue question after a told trip without the gate’s “for when things settle” wording.',
  N31: 'A line the phrasebook review had rewritten or deleted, said again.',
}
export function gateRisks(d: Data9b): { k: string; ex: string; why: string }[] {
  const g = d.gate.ai
  return [...g.j423, ...g.zero].flatMap((x) => x.ex.map((ex) => ({ k: x.k, ex, why: WHY[x.k] ?? '' })))
}
