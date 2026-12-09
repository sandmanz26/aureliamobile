import { MODEL_MINUTES, chapterMinutes } from './chapters'
import { conditionsV4, type ConditionV4, type Readiness as Stage } from './personaConditionV4'
import { generatePersonasV4, type PersonaV4 } from './personasV4'
import { generatePersonasV5, type PersonaV5 } from './personasV5'
import { audienceClusters } from './audienceCnn'
import { SIMILARITY_METHOD, similarityIndex } from './similarity'
import { flipBasis } from './stateFlipDepth'
import { dimCode, stateFlips, STATEFLIP_DIMENSIONS, type DimCode } from './stateFlips'

/**
 * Simulation quality: how satisfied the simulated persona agents are with
 * Aurelia (U239). The Dashboard's third headline number.
 *
 * The repo has no satisfaction signal to read: the buyer agents score buying
 * (conversion, price, objections) and the design walks score screens, not
 * whether a session helped. So this is a small deterministic scorer. Each of
 * the 1,000 persona v5 agents is run through the StateFlip its cluster is
 * recommended, the chapter model for it (sitting length, chapters to good, the
 * model's chance it works) and the v4 condition of the person whose body it
 * borrows. Five transparent criteria, each 0–100, weighted; satisfaction is the
 * weighted sum, the headline is the mean over the agents.
 *
 * Simulated agents, not real users. Every rule and weight below is ours.
 *
 * Never double counted: this reads no readiness score, and neither model
 * thinking readiness nor production readiness reads it (tested).
 */

/**
 * U240: a cluster whose StateFlip was a fallback (no shared keyword) is matched
 * by meaning instead: TF-IDF cosine (similarity.ts) between the cluster's name,
 * description and behavioural states and each StateFlip's title, bad and good
 * states, need and issues. Taken only at or above this score; below it the
 * fallback stays. Ours, deterministic.
 */
export const CLUSTER_MATCH_THRESHOLD = 0.17

export interface MeaningMatch { cluster: string; flip: string; title: string; area: DimCode; score: number; method: string }

let MEANING: Map<string, MeaningMatch | null> | null = null
/** The best StateFlip by meaning for every cluster (null when nothing scores above 0). */
export function clusterMeaningMatches(): Map<string, MeaningMatch | null> {
  if (MEANING) return MEANING
  const flips = stateFlips()
  const clusters = audienceClusters()
  const text = (c: (typeof clusters)[number]) => `${c.name} ${c.name} ${c.description} ${c.states.map((x) => `${x.name} ${x.description}`).join(' ')}`
  const rank = similarityIndex(flips.map((f) => ({ item: f, text: `${f.title} ${f.bad} ${f.good} ${f.need.label} ${f.issues.join(' ')}` })), clusters.map(text))
  MEANING = new Map(clusters.map((c) => {
    const m = rank(text(c))[0]
    return [c.name, m ? { cluster: c.name, flip: m.item.id, title: m.item.title, area: dimCode(m.item.dimension), score: m.score, method: SIMILARITY_METHOD } : null]
  }))
  return MEANING
}

/** The StateFlip the scorer runs an agent through, and how it was chosen. */
export function resolvedFlip(p: PersonaV5): { id: string; title: string; area: DimCode; how: 'keyword' | 'similarity' | 'fallback'; score?: number } {
  if (p.primary.how === 'keyword') return { id: p.primary.id, title: p.primary.title, area: p.primary.area, how: 'keyword' }
  const m = clusterMeaningMatches().get(p.cluster.name)
  if (m && m.score >= CLUSTER_MATCH_THRESHOLD) return { id: m.flip, title: m.title, area: m.area, how: 'similarity', score: m.score }
  return { id: p.primary.id, title: p.primary.title, area: p.primary.area, how: 'fallback' }
}

export type CriterionId = 'fit' | 'effort' | 'safety' | 'progress' | 'continue'
export const CRITERION_IDS: CriterionId[] = ['fit', 'effort', 'safety', 'progress', 'continue']

export interface CriterionDef { id: CriterionId; name: string; weight: number; rule: string }

/** The criteria, their weights (sum 1) and the rule each one follows. Ours. */
export const CRITERIA: CriterionDef[] = [
  { id: 'fit', name: 'Fit to the need', weight: 0.25, rule: `100 when the cluster’s StateFlip was matched (by shared keywords, or by meaning at a similarity of ${CLUSTER_MATCH_THRESHOLD} or more), 55 when it fell back to the area’s most common one; 25 off when that StateFlip is not in the person’s weakest wellness area.` },
  { id: 'effort', name: 'Effort and burden', weight: 0.2, rule: `Starts from the minutes a day the person has against a ${MODEL_MINUTES}-minute chapter (full marks at ${MODEL_MINUTES} or more); 10 off for a carer, 10 off for a shift worker, and 2 off for every chapter to good beyond 12 (at most 30).` },
  { id: 'safety', name: 'Safety', weight: 0.15, rule: '100, less 40 when the weakest area is severe, 20 for chronic pain and 20 for medication, because no AKP carries a contraindication list yet. People with a risk flag are routed to help and never simulated.' },
  { id: 'progress', name: 'Perceived progress', weight: 0.25, rule: 'Seven tenths the model’s chance the StateFlip works for its group, three tenths the person’s own confidence that they can change it (1–10).' },
  { id: 'continue', name: 'Would continue', weight: 0.15, rule: 'Mean of readiness to change (not yet 20 to maintaining 90) and attitude to AI (distrustful 25 to enthusiastic 90); 15 off when a past wellness app was dropped. Price and language are left to the buyer agent.' },
]

/** What-if switches: each lever reruns the scorer with one of them on. */
export interface Options {
  /** Every cluster matched to a StateFlip by meaning (no fallback). */
  allMatched?: boolean
  /** A reviewed contraindication list: severe, pain and medication cost a quarter as much. */
  safetyList?: boolean
  /** A short-sitting track: chapters fit the minutes the person has. */
  shortTrack?: boolean
  /** Pacing for carers and shift workers (a flexible day, catch-up chapters). */
  flexiblePacing?: boolean
}

export interface AgentScore {
  id: string
  name: string
  type: string
  segment: string
  flip: string
  /** How the StateFlip was chosen: shared keywords, meaning (U240) or the area's fallback. */
  how: 'keyword' | 'similarity' | 'fallback'
  scores: Record<CriterionId, number>
  satisfaction: number
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))
const STAGE_SCORE: Record<Stage, number> = { 'not yet': 20, thinking: 40, preparing: 60, acting: 80, maintaining: 90 }
const AI_SCORE: Record<PersonaV4['aiAttitude'], number> = { distrustful: 25, skeptical: 50, curious: 75, enthusiastic: 90 }

export function scoreAgent(p: PersonaV5, body: PersonaV4, c: ConditionV4, o: Options = {}): AgentScore {
  const flip = resolvedFlip(p)
  const basis = flipBasis(flip.id)
  const chance = basis?.chance ?? 0
  const chapters = basis?.medianChapters ?? 0
  const weakestCode = STATEFLIP_DIMENSIONS.find((d) => d.id === c.mainNeed)!.code

  const matched = o.allMatched || flip.how !== 'fallback'
  const fit = (matched ? 100 : 55) - (flip.area === weakestCode ? 0 : 25)

  const sitting = o.shortTrack ? Math.max(chapterMinutes('mood', 1), Math.min(MODEL_MINUTES, c.minutesPerDay)) : MODEL_MINUTES
  const time = Math.min(1, c.minutesPerDay / sitting) * 100
  const life = o.flexiblePacing ? 0 : (body.caregiving ? 10 : 0) + (body.shiftWork ? 10 : 0)
  const effort = time - life - Math.min(30, Math.max(0, chapters - 12) * 2)

  const k = o.safetyList ? 0.25 : 1
  const severe = c.dims[c.mainNeed].band === 'severe'
  const safety = 100 - k * ((severe ? 40 : 0) + (body.chronicPain ? 20 : 0) + (c.help.includes('medication') ? 20 : 0))

  const progress = 0.7 * chance * 100 + 0.3 * c.confidence * 10

  const cont = (STAGE_SCORE[c.readiness] + AI_SCORE[body.aiAttitude]) / 2 - (body.priorAppOutcome === 'stopped' ? 15 : 0)

  const scores: Record<CriterionId, number> = { fit: clamp(fit), effort: clamp(effort), safety: clamp(safety), progress: clamp(progress), continue: clamp(cont) }
  const satisfaction = clamp(CRITERIA.reduce((t, x) => t + x.weight * scores[x.id], 0))
  return { id: p.id, name: p.name, type: p.cluster.type, segment: p.cluster.segment, flip: flip.title, how: flip.how, scores, satisfaction }
}

let BODIES: { byId: Map<string, PersonaV4>; cond: Map<string, ConditionV4> } | null = null
function bodies() {
  if (!BODIES) BODIES = { byId: new Map(generatePersonasV4().map((p) => [p.id, p])), cond: conditionsV4() }
  return BODIES
}

/** Every persona v5 agent, scored. Deterministic. */
export function runAgents(o: Options = {}): AgentScore[] {
  const b = bodies()
  return generatePersonasV5().map((p) => {
    const body = b.byId.get(p.baseId)!
    return scoreAgent(p, body, b.cond.get(body.id)!, o)
  })
}

const meanOf = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

export interface TypeRow {
  type: string
  segment: string
  agents: number
  satisfaction: number
  scores: Record<CriterionId, number>
  /** The criterion that pulls this persona type down most (weight × shortfall). */
  weakest: CriterionId
}

export interface Lever { id: keyof Options; title: string; line: string; score: number; gain: number }

export interface SimulationQuality {
  score: number
  agents: number
  types: TypeRow[]
  criteria: (CriterionDef & { mean: number })[]
  /** Share of agents at 70 or more ("satisfied") and under 50 ("not satisfied"), whole percent. */
  satisfied: number
  unsatisfied: number
  /** Agents by how their StateFlip was chosen. */
  matching: Record<AgentScore['how'], number>
  weakest: TypeRow[]
  levers: Lever[]
}

const LEVERS: { id: keyof Options; title: string; line: string }[] = [
  { id: 'safetyList', title: 'Write and review a contraindication list', line: 'Severe cases, chronic pain and medication then cost a quarter of the safety points.' },
  { id: 'shortTrack', title: 'Add a short-sitting track', line: 'Chapters that fit the minutes a person has, from 3 minutes up.' },
  { id: 'allMatched', title: 'Match the remaining clusters to a StateFlip', line: 'The clusters still below the meaning threshold get a StateFlip of their own instead of their area’s most common one.' },
  { id: 'flexiblePacing', title: 'Pace chapters for carers and shift workers', line: 'A flexible day and catch-up chapters instead of a fixed daily slot.' },
]

let CACHE: SimulationQuality | null = null

/** The headline and its breakdown. */
export function simulationQuality(): SimulationQuality {
  if (CACHE) return CACHE
  const all = runAgents()
  const score = clamp(meanOf(all.map((a) => a.satisfaction)))
  const byType = new Map<string, AgentScore[]>()
  for (const a of all) byType.set(a.type, [...(byType.get(a.type) ?? []), a])
  const types: TypeRow[] = [...byType.entries()].map(([type, xs]) => {
    const scores = Object.fromEntries(CRITERION_IDS.map((id) => [id, clamp(meanOf(xs.map((x) => x.scores[id])))])) as Record<CriterionId, number>
    const weakest = CRITERIA.reduce((w, c) => (c.weight * (100 - scores[c.id]) > w.weight * (100 - scores[w.id]) ? c : w)).id
    return { type, segment: xs[0].segment, agents: xs.length, satisfaction: clamp(meanOf(xs.map((x) => x.satisfaction))), scores, weakest }
  }).sort((a, b) => b.satisfaction - a.satisfaction || b.agents - a.agents || a.type.localeCompare(b.type))
  const criteria = CRITERIA.map((c) => ({ ...c, mean: clamp(meanOf(all.map((a) => a.scores[c.id]))) }))
  const levers = LEVERS.map((l) => {
    const s = clamp(meanOf(runAgents({ [l.id]: true }).map((a) => a.satisfaction)))
    return { ...l, score: s, gain: s - score }
  }).sort((a, b) => b.gain - a.gain || a.id.localeCompare(b.id))
  const share = (f: (a: AgentScore) => boolean) => Math.round((all.filter(f).length / all.length) * 100)
  CACHE = {
    score,
    agents: all.length,
    types,
    criteria,
    satisfied: share((a) => a.satisfaction >= 70),
    unsatisfied: share((a) => a.satisfaction < 50),
    matching: { keyword: all.filter((a) => a.how === 'keyword').length, similarity: all.filter((a) => a.how === 'similarity').length, fallback: all.filter((a) => a.how === 'fallback').length },
    weakest: [...types].filter((t) => t.agents >= 10).sort((a, b) => a.satisfaction - b.satisfaction || a.type.localeCompare(b.type)).slice(0, 3),
    levers,
  }
  return CACHE
}
