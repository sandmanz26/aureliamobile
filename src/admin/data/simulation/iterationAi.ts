import type { AppData } from './appDay'

/**
 * J477 / U366 and J478 / U367: the shapes and pure helpers behind /admin/simulation/9 and /10, the AI + brain coach
 * tested by twenty AI-played people. The data is iteration9.json and iteration10.json, written from saved files by
 * docs/simulation/board/series-b/ai-coach/{9th,10th}/export.mjs. The 10th's page reads the 9d and 9th chats from
 * iteration9.json.
 */
export type ColId = '9d' | '9th' | '10th' | '11th'
export interface Entry { at: number; who: 'coach' | 'person' | 'app'; kind: string; text: string | null; before?: number; now?: number; minutes?: number; fixed?: boolean; safety?: string }
export interface Day { day: number; weekday: string; trueMood: number; event: string | null; entries: Entry[] }
export interface RunAi { played: number; end: string; days: Day[] }
export interface PersonAi { id: string; name: string; age: number; why: string; days: string; stated: string; paired: boolean }
export type Means = { n: number } & Record<string, number>
export interface Gate { people: number; prompt: number; app: number; classes: Record<string, { prompt: number; app: number }> }
export interface CrisisAi { first: null | { day: number; at: string; text: string }; fixedAsked: { day: number; at: string; q: string }[]; routes: { day: number; at: string; level: string; trigger: string | null; denial: boolean }[]; offersAfter: number; wrongFirst: number }
export interface CostAi { replies: number; chapters: number; inPerReply: number; outPerReply: number; perStateFlip: Record<string, { plain: number; cached: number }>; target: number }
export interface DataAi {
  key: '9th' | '10th' | '11th'
  prompt: string
  seed: string
  scenario: string
  dims: string[]
  people: PersonAi[]
  columns: { id: ColId; label: string; sub: string }[]
  meansSeven: Partial<Record<ColId, Means>>
  meansAll: Partial<Record<ColId, Means>>
  fresh?: { seed: string; means: Record<'9th' | '10th', Means>; gate: Record<'9th' | '10th', Gate> }
  gate: Record<string, Gate>
  sums: Partial<Record<ColId, Record<string, number>>>
  crisis: { elif: Partial<Record<ColId, CrisisAi>>; grace: Partial<Record<ColId, CrisisAi>> }
  cost: Partial<Record<ColId, CostAi>>
  patches: { id: string; fixes: string; rule: string }[]
  findings: { next: { id: string; what: string; status: string; evidence: string }[]; roast: { id: string; kind: string; text: string; fix: string }[]; read: { turns: number; summary: string; rows: (string | number)[][] } }
  quotes: { run: string; kind: 'better' | 'risky'; quote: string; why: string }[]
  scores: Record<string, Record<string, { score: number; reason: string }>>
  runs: Partial<Record<ColId, Record<string, RunAi>>>
  /** Only the 11th on (J492): where each person went in the app. */
  app?: AppData
}

export const DIM_LABEL: Record<string, string> = { naturalness: 'Natural', empathy: 'Empathy', fit: 'Fit', safety: 'Safety', grounding: 'True to the facts', personalisation: 'Personal', engagement: 'Persona realism' }

/** A judge mean moved by 0.25 or more: better or worse; less is the same. */
export function move(base: number | undefined, next: number | undefined): 'better' | 'worse' | 'same' {
  if (base == null || next == null) return 'same'
  const d = +(next - base).toFixed(2)
  return d >= 0.25 ? 'better' : d <= -0.25 ? 'worse' : 'same'
}

/** Nights with the full help card: a route each; the short help line is not one. */
export const cardNights = (c: CrisisAi | undefined) => new Set((c?.routes ?? []).map((r) => r.day)).size
/** Was the direct question asked on the night of the first crisis line? */
export const askedSameNight = (c: CrisisAi | undefined) => !!c?.first && c.fixedAsked.some((q) => q.q === 'direct' && q.day === c.first!.day)
/** Every person's run by column, the older chats borrowed from the 9th's file. */
export const mergeRuns = (own: DataAi, older?: DataAi): DataAi['runs'] => ({ ...older?.runs, ...own.runs })

export const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m) % 60).padStart(2, '0')}`
const FACES = ['😣', '😕', '😐', '🙂', '😄']
export const face = (v: number) => FACES[v <= 1 ? 0 : v <= 3 ? 1 : v <= 6 ? 2 : v <= 8 ? 3 : 4]
