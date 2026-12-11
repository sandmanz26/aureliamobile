import { V10_OFFERS, type V10OfferId } from './buyerSim'
import { PERSONAS, type PersonaId } from './featureReview'
import { PERSONA_OF_TYPE } from './featureReviewV2'
import { DEFAULT_PARAMS, SEEDS, agentsOn, runJourneys, type Journey, type SimDesign } from './marketValidation'
import { CRITERIA, runAgents, type CriterionId, type Options } from './simulationQuality'

/**
 * Persona satisfaction (U263, J352). Admin → Dashboard.
 *
 * The six review personas (featureReview PERSONAS; each of the 38 audience
 * types of the 1,000 agents is read as one of them by PERSONA_OF_TYPE), on
 * design v10 and production v5:
 *
 * - satisfaction: the mean simulationQuality score of the group's agents on
 *   that design (v10 includes its screen credits);
 * - would continue: the share still playing in the last two weeks of the
 *   30-day journey (marketValidation, days 23–36), mean of five seeds;
 * - top pain: the criterion with the largest weighted shortfall, and the most
 *   common way the group's journeys ended;
 * - top delight: the criterion the group scores highest;
 * - features that drove it (v10): each v10 offer switched off in turn, the
 *   drop in "would continue" for the group (leave-one-out, three seeds);
 * - what would raise it: simulationQuality's levers rerun on the group (on v10
 *   most are already on through the shipped features, so they gain nothing),
 *   and the journeys rerun with the mock screens made real (mock weight 1).
 */

const SEEDS_N = SEEDS.slice(0, 5)
const LOO_SEEDS = SEEDS.slice(0, 3)
export const DRIVER_OFFERS: V10OfferId[] = V10_OFFERS.map((o) => o.id).filter((id) => id !== 'no-coins' && id !== 'copy')
/** The v10 offers in plain words. */
export const DRIVER_LABEL: Record<V10OfferId, string> = { onboarding: 'Three questions', 'first-wait': 'The honest wait', 'safety-route': 'Route to care', 'safety-notes': 'Safety notes', plan: 'The plan for the brief', steer: 'The check-in that steers', pacing: 'Pace and one reminder', proactive: 'The readings opener', recap: 'Your month', 'next-card': 'The next-chapter card', 'no-coins': 'No coins', copy: 'Fewer words' }
const LEVERS: { id: keyof Options; title: string }[] = [
  { id: 'allMatched', title: 'Match the remaining clusters to a StateFlip' },
  { id: 'safetyList', title: 'Write and review a contraindication list' },
  { id: 'shortTrack', title: 'Add a short-sitting track' },
  { id: 'flexiblePacing', title: 'Pace chapters for carers and shift workers' },
]

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
const round = (n: number) => Math.round(n)
const continues = (j: Journey) => j.played.slice(23).some(Boolean)

export interface GroupNumbers { agents: number; satisfaction: number; wouldContinue: number; criteria: Record<CriterionId, number>; pain: CriterionId; delight: CriterionId; churn: { why: string; share: number } }
export interface PersonaRow {
  id: PersonaId
  name: string
  lens: string
  v5: GroupNumbers
  v10: GroupNumbers
  drivers: { id: V10OfferId; screen: string; lift: number }[]
  /** gain: satisfaction points, or would-continue points (unit continue). */
  raise: { title: string; gain: number; unit: 'satisfaction' | 'continue' }[]
}

function groupOf(type: string): PersonaId | null { return PERSONA_OF_TYPE[type] ?? null }

function numbers(d: SimDesign, keep: (type: string) => boolean): GroupNumbers {
  const agents = agentsOn(d)
  const idx = agents.map((a, i) => (keep(a.p.cluster.type) ? i : -1)).filter((i) => i >= 0)
  const crit = Object.fromEntries(CRITERIA.map((c) => [c.id, round(mean(idx.map((i) => agents[i].s.scores[c.id])))])) as Record<CriterionId, number>
  const runs = SEEDS_N.map((s) => runJourneys(d, s))
  const cont = mean(runs.map((r) => idx.filter((i) => continues(r.journeys[i])).length / Math.max(1, idx.length)))
  const pain = CRITERIA.reduce((w, c) => (c.weight * (100 - crit[c.id]) > w.weight * (100 - crit[w.id]) ? c : w)).id
  const delight = CRITERIA.reduce((w, c) => (crit[c.id] > crit[w.id] ? c : w)).id
  const ends = new Map<string, number>()
  for (const i of idx) {
    const why = runs[0].journeys[i].churnWhy ?? 'still active'
    ends.set(why, (ends.get(why) ?? 0) + 1)
  }
  const top = [...ends.entries()].filter(([k]) => k !== 'still active').sort((a, b) => b[1] - a[1])[0] ?? ['none', 0]
  return { agents: idx.length, satisfaction: round(mean(idx.map((i) => agents[i].s.satisfaction))), wouldContinue: cont, criteria: crit, pain, delight, churn: { why: top[0], share: idx.length ? top[1] / idx.length : 0 } }
}

let CACHE: PersonaRow[] | null = null

export function personaSatisfaction(): PersonaRow[] {
  if (CACHE) return CACHE
  const agents10 = agentsOn('v11')
  const leverRuns = LEVERS.map((l) => ({ ...l, scores: runAgents({ [l.id]: true, design: 11 }) }))
  const loo = DRIVER_OFFERS.map((id) => ({ id, runs: LOO_SEEDS.map((s) => runJourneys('v11', s, undefined, [id])) }))
  const base = LOO_SEEDS.map((s) => runJourneys('v11', s))
  const real = LOO_SEEDS.map((s) => runJourneys('v11', s, { ...DEFAULT_PARAMS, mockWeight: 1 }))
  CACHE = PERSONAS.map((p) => {
    const keep = (t: string) => groupOf(t) === p.id
    const idx = agents10.map((a, i) => (keep(a.p.cluster.type) ? i : -1)).filter((i) => i >= 0)
    const share = (rs: typeof base) => mean(rs.map((r) => idx.filter((i) => continues(r.journeys[i])).length / Math.max(1, idx.length)))
    const b = share(base)
    const drivers = loo.map((o) => ({ id: o.id, screen: DRIVER_LABEL[o.id], lift: b - share(o.runs) })).filter((x) => x.lift > 0.0005).sort((x, y) => y.lift - x.lift).slice(0, 3)
    const now = mean(idx.map((i) => agents10[i].s.satisfaction))
    const raise: PersonaRow['raise'] = leverRuns.map((l) => ({ title: l.title, gain: mean(idx.map((i) => l.scores[i].satisfaction)) - now, unit: 'satisfaction' as const })).filter((x) => x.gain > 0.05)
    // The mock screens made real: the journeys rerun with mock weight 1.
    raise.push({ title: 'Make the mock screens real (first wait, safety notes, opener, recap)', gain: (share(real) - b) * 100, unit: 'continue' })
    raise.sort((x, y) => y.gain - x.gain)
    const raises = raise.filter((x) => x.gain > 0.05)
    return { id: p.id, name: p.name, lens: p.lens, v5: numbers('v5', keep), v10: numbers('v10', keep), drivers, raise: raises }
  })
  return CACHE
}

export const weakestPersonas = (n = 2) => [...personaSatisfaction()].sort((a, b) => a.v10.satisfaction - b.v10.satisfaction || a.v10.wouldContinue - b.v10.wouldContinue).slice(0, n)

export interface TypeRow { type: string; persona: PersonaId | null; v5: GroupNumbers; v10: GroupNumbers }
let TYPES: TypeRow[] | null = null
/** The 38 audience types, the same numbers per type (the drawer). */
export function audienceTypeSatisfaction(): TypeRow[] {
  if (TYPES) return TYPES
  const types = [...new Set(agentsOn('v11').map((a) => a.p.cluster.type))]
  TYPES = types.map((t) => ({ type: t, persona: groupOf(t), v5: numbers('v5', (x) => x === t), v10: numbers('v10', (x) => x === t) })).sort((a, b) => a.v10.satisfaction - b.v10.satisfaction || a.type.localeCompare(b.type))
  return TYPES
}

export const criterionName = (id: CriterionId) => CRITERIA.find((c) => c.id === id)!.name
