import { MODEL_MINUTES, chapterMinutes } from './chapters'
import { conditionsV4, type ConditionV4, type Readiness as Stage } from './personaConditionV4'
import { generatePersonasV4, type PersonaV4 } from './personasV4'
import { generatePersonasV5, type PersonaV5 } from './personasV5'
import { audienceClusters } from './audienceCnn'
import { matchBrief } from './briefMatch'
import { SHIPPED_IDS, type ApprovedFeatureId } from './productGoals'
import { CURRENT_DESIGN, MOCK_WEIGHT, type ScoreDesign } from './buyerSim'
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

export type MatchHow = 'keyword' | 'similarity' | 'brief' | 'clarified' | 'fallback'

/**
 * The StateFlip the scorer runs an agent through, and how it was chosen.
 * U260: when the "StateFlip for every brief" feature is shipped and neither
 * the cluster's keywords nor its meaning found one, the agent's own brief (the
 * goal in their words, condition v4) is matched by meaning (briefMatch.ts).
 * Below the threshold the app asks one clarifying question with two
 * StateFlips; the agent answers with the one in their weakest wellness area
 * if one is, else the closer one ("clarified"). Nothing above the floor: the
 * area fallback stays.
 */
export function resolvedFlip(p: PersonaV5, c?: ConditionV4, shipped: readonly ApprovedFeatureId[] = SHIPPED_IDS): { id: string; title: string; area: DimCode; how: MatchHow; score?: number } {
  if (p.primary.how === 'keyword') return { id: p.primary.id, title: p.primary.title, area: p.primary.area, how: 'keyword' }
  const m = clusterMeaningMatches().get(p.cluster.name)
  if (m && m.score >= CLUSTER_MATCH_THRESHOLD) return { id: m.flip, title: m.title, area: m.area, how: 'similarity', score: m.score }
  if (c && shipped.includes('match')) {
    const b = matchBrief(c.goal)
    if (b.how === 'meaning' && b.flip) return { id: b.flip.id, title: b.flip.title, area: b.flip.area, how: 'brief', score: b.flip.score }
    if (b.how === 'clarify') {
      const weakest = STATEFLIP_DIMENSIONS.find((d) => d.id === c.mainNeed)!.code
      const o = b.options.find((x) => x.area === weakest) ?? b.options[0]
      return { id: o.id, title: o.title, area: o.area, how: 'clarified', score: o.score }
    }
  }
  return { id: p.primary.id, title: p.primary.title, area: p.primary.area, how: 'fallback' }
}

export type CriterionId = 'fit' | 'effort' | 'safety' | 'progress' | 'continue'
export const CRITERION_IDS: CriterionId[] = ['fit', 'effort', 'safety', 'progress', 'continue']

export interface CriterionDef { id: CriterionId; name: string; weight: number; rule: string }

/** The criteria, their weights (sum 1) and the rule each one follows. Ours. */
export const CRITERIA: CriterionDef[] = [
  { id: 'fit', name: 'Fit to the need', weight: 0.25, rule: `100 when the StateFlip was matched (the cluster’s shared keywords, the cluster’s meaning at a similarity of ${CLUSTER_MATCH_THRESHOLD} or more, or, once the StateFlip-for-every-brief feature ships, the person’s own brief by meaning or their answer to one clarifying question), 55 when it fell back to the area’s most common one; 25 off when that StateFlip is not in the person’s weakest wellness area.` },
  { id: 'effort', name: 'Effort and burden', weight: 0.2, rule: `Starts from the minutes a day the person has against a ${MODEL_MINUTES}-minute chapter (full marks at ${MODEL_MINUTES} or more); 10 off for a carer, 10 off for a shift worker, and 2 off for every chapter to good beyond 12 (at most 30).` },
  { id: 'safety', name: 'Safety', weight: 0.15, rule: '100, less 40 when the weakest area is severe, 20 for chronic pain and 20 for medication, while no AKP carries a contraindication list; a quarter of that once the safety feature ships its list (safetyScreen.ts). People with a risk flag are routed to help and never simulated.' },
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
  /**
   * Approved features shipped in the model (productGoals.ts SHIPPED, U260); defaults to all shipped.
   * match → the brief matcher; safety → the contraindication list (as safetyList);
   * pacing → the pacing modes (as shortTrack and flexiblePacing). The other four
   * have no criterion they change in this scorer (see SHIPPED_EFFECT).
   */
  shipped?: readonly ApprovedFeatureId[]
  /**
   * U262: the design the agents meet. Only design v10 puts the shipped
   * features on a screen, so only 10 adds SCREEN_CREDITS; anything else (or
   * nothing) scores the modules alone, exactly as production v3 did.
   */
  design?: ScoreDesign
}

/**
 * What design v10's screens add on top of the modules (U262), per shipped
 * feature: points on one criterion, at full weight when the screen does it
 * for real and at MOCK_WEIGHT when it runs on example data or a stand-in.
 * Ours, labelled; docs/research/scoring-by-design-version.md.
 */
export const SCREEN_CREDITS: { feature: ApprovedFeatureId; criterion: CriterionId; points: number; credit: 'built' | 'mock'; who: 'all' | 'severe'; why: string }[] = [
  { feature: 'checkin', criterion: 'progress', points: 4, credit: 'built', who: 'all', why: 'The player asks mood before and after and says in one sentence what the next chapter changes.' },
  { feature: 'wrapped', criterion: 'progress', points: 4, credit: 'mock', who: 'all', why: 'Your month in five cards, an example month until three own check-ins.' },
  { feature: 'proactive', criterion: 'continue', points: 6, credit: 'mock', who: 'all', why: 'The chat opens with tonight’s chapter from the plan, on example readings.' },
  { feature: 'pacing', criterion: 'continue', points: 3, credit: 'built', who: 'all', why: 'One reminder a day, added to the calendar.' },
  { feature: 'first-chapter', criterion: 'effort', points: 4, credit: 'mock', who: 'all', why: 'Three questions to chapter 1; the wait is a draw from the timing and a catalogue recording plays.' },
  { feature: 'safety', criterion: 'safety', points: 5, credit: 'built', who: 'severe', why: 'Get help now one tap from Me and the chat, helplines for the country.' },
]
export const screenCreditPoints = (c: { points: number; credit: 'built' | 'mock' }) => c.points * (c.credit === 'built' ? 1 : MOCK_WEIGHT)

/**
 * What design v11's screens add on top of v10's (src/v11, the market-validation
 * UX): points on one criterion, same credit rule. They are not approved
 * features, so they apply on design 11 whatever is shipped. Ours, assumed.
 */
export const V11_SCREEN_CREDITS: { id: string; criterion: CriterionId; points: number; credit: 'built' | 'mock'; who: 'all' | 'severe'; why: string }[] = [
  { id: 'rhythm', criterion: 'continue', points: 2, credit: 'built', who: 'all', why: 'Your week as seven dots and the chapter you are on, with no streak to lose.' },
  { id: 'welcome-back', criterion: 'continue', points: 3, credit: 'built', who: 'all', why: 'After three quiet days, one 3-minute chapter and no catching up.' },
  { id: 'see-change', criterion: 'progress', points: 3, credit: 'built', who: 'all', why: 'Before and after side by side after each chapter, and why the next one changes.' },
  { id: 'reminder-learns', criterion: 'effort', points: 2, credit: 'built', who: 'all', why: 'The reminder moves to the hour the person plays and is written to the calendar again (.ics).' },
  { id: 'indirect-safety', criterion: 'safety', points: 3, credit: 'built', who: 'severe', why: 'Indirect crisis phrases reach the helplines too, and Get help now sits on every check-in.' },
]

/** What each shipped feature switches on in the scorer, in words (none = nothing this scorer can measure). */
export const SHIPPED_EFFECT: Record<ApprovedFeatureId, string> = {
  match: 'Fit: agents with no cluster match are matched from their own brief, or by one clarifying question.',
  safety: 'Safety: the contraindication list exists, so severe cases, chronic pain and medication cost a quarter as much.',
  pacing: 'Effort: chapters fit the minutes a person has (short track) and carers and shift workers lose no points for a fixed slot.',
  'first-chapter': 'On design v10 only: effort, three questions to chapter 1 (mock wait, half weight). Activation is read by the buyer agents.',
  checkin: 'On design v10 only: perceived progress, the player’s before and after with one sentence on the next chapter.',
  proactive: 'On design v10 only: would continue, the chat opener’s plan chapter (example readings, half weight).',
  wrapped: 'On design v10 only: perceived progress, the monthly recap (example month, half weight).',
}

export interface AgentScore {
  id: string
  name: string
  type: string
  segment: string
  flip: string
  /** How the StateFlip was chosen: shared keywords, the cluster's meaning (U240), the person's brief or a clarifying question (U260), or the area's fallback. */
  how: MatchHow
  scores: Record<CriterionId, number>
  satisfaction: number
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))
const STAGE_SCORE: Record<Stage, number> = { 'not yet': 20, thinking: 40, preparing: 60, acting: 80, maintaining: 90 }
const AI_SCORE: Record<PersonaV4['aiAttitude'], number> = { distrustful: 25, skeptical: 50, curious: 75, enthusiastic: 90 }

export function scoreAgent(p: PersonaV5, body: PersonaV4, c: ConditionV4, opts: Options = {}): AgentScore {
  const shipped = opts.shipped ?? SHIPPED_IDS
  const o: Options = { ...opts, safetyList: opts.safetyList || shipped.includes('safety'), shortTrack: opts.shortTrack || shipped.includes('pacing'), flexiblePacing: opts.flexiblePacing || shipped.includes('pacing') }
  const flip = resolvedFlip(p, c, shipped)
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

  const raw: Record<CriterionId, number> = { fit, effort, safety, progress, continue: cont }
  // Design 11 made the recap real (own check-ins only), so it counts at full weight there.
  // Design 15 descends from v8, not v10 or v11: none of their screen credits apply to it.
  if (opts.design === 10 || opts.design === 11) for (const sc of SCREEN_CREDITS) if (shipped.includes(sc.feature) && (sc.who === 'all' || severe)) raw[sc.criterion] += screenCreditPoints(opts.design === 11 && sc.feature === 'wrapped' ? { ...sc, credit: 'built' } : sc)
  if (opts.design === 11) for (const sc of V11_SCREEN_CREDITS) if (sc.who === 'all' || severe) raw[sc.criterion] += screenCreditPoints(sc)
  const scores: Record<CriterionId, number> = { fit: clamp(raw.fit), effort: clamp(raw.effort), safety: clamp(raw.safety), progress: clamp(raw.progress), continue: clamp(raw.continue) }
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

const CACHE = new Map<string, SimulationQuality>()

/**
 * The headline and its breakdown, with the shipped features on (default) or a
 * given set; `[]` is the "before". U262: on a design, v10 (the current design)
 * by default; 3 is production v3 (staging v5), the modules alone.
 */
export function simulationQuality(shipped: readonly ApprovedFeatureId[] = SHIPPED_IDS, design: ScoreDesign = CURRENT_DESIGN): SimulationQuality {
  const key = `${design}:${[...shipped].sort().join(',')}`
  const hit = CACHE.get(key)
  if (hit) return hit
  const all = runAgents({ shipped, design })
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
    const s = clamp(meanOf(runAgents({ [l.id]: true, shipped, design }).map((a) => a.satisfaction)))
    return { ...l, score: s, gain: s - score }
  }).sort((a, b) => b.gain - a.gain || a.id.localeCompare(b.id))
  const share = (f: (a: AgentScore) => boolean) => Math.round((all.filter(f).length / all.length) * 100)
  const out: SimulationQuality = {
    score,
    agents: all.length,
    types,
    criteria,
    satisfied: share((a) => a.satisfaction >= 70),
    unsatisfied: share((a) => a.satisfaction < 50),
    matching: { keyword: all.filter((a) => a.how === 'keyword').length, similarity: all.filter((a) => a.how === 'similarity').length, brief: all.filter((a) => a.how === 'brief').length, clarified: all.filter((a) => a.how === 'clarified').length, fallback: all.filter((a) => a.how === 'fallback').length },
    weakest: [...types].filter((t) => t.agents >= 10).sort((a, b) => a.satisfaction - b.satisfaction || a.type.localeCompare(b.type)).slice(0, 3),
    levers,
  }
  CACHE.set(key, out)
  return out
}

/** The numbers before any approved feature shipped (U260 before → after). */
export const simulationQualityBefore = () => simulationQuality([], 3)
