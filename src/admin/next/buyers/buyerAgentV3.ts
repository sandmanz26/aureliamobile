/**
 * Buyer agent v3, prepared (U212, J296): buyer agent v2's engine run on
 * persona set v5 and read through AKP 2.1's 18 Business dimensions. Prepared
 * for the business owner's yes to AKP proposal 2.1; nothing here is live.
 *
 * Same engine, same constants: every buyer goes through buyerAgentV2's own
 * pure `simulateBuyer`, and the tallies are its own `v2Tallies`, so the two
 * runs are like for like. What changes:
 *   - Who: the 1,000 v5 people (each generated from one Audience CNN cluster,
 *     195 clusters, 1 to 12 people each) instead of 195 clusters × 5 v4
 *     personas. Each keeps the v4 body it borrows (condition, identity).
 *   - Problem StateFlip: the person's own primary StateFlip (v5), not the
 *     cluster's first mapped one.
 *   - Classification: each offer and each objection is filed under one of the
 *     18 Business dimensions, so the result reads in 2.1's terms.
 * Seeded (V3_SEED) and deterministic. buyerAgentV2.ts, its page and its
 * version registry are not changed; v3 is versioned here as "prepared".
 */

import { BUSINESS_18 } from '../../data/akpProposal21'
import { OBJECTION_LABEL, OBJECTIONS, OFFER_OF, OFFERS, runV2Buyers, simulateBuyer, v2Tallies, type Objection, type Offer, type V2Buyer } from '../../data/buyerAgentV2'
import { conditionsV4 } from '../../data/personaConditionV4'
import { identitiesV4 } from '../../data/personaIdentityV4'
import { generatePersonasV4 } from '../../data/personasV4'
import { generatePersonasV5 } from '../../data/personasV5'
import { stateFlipCosts } from '../../data/stateFlipCosts'

export const V3_VERSION = { version: 3, status: 'prepared', date: '2026-12-05', name: 'Buyer agent v3', summary: 'v2’s engine on persona set v5, each person with their own StateFlip; offers and objections filed under the 18 Business dimensions of AKP 2.1.' } as const
export const V3_SEED = 20296

/** Each offer under the 2.1 Business dimension that owns it. Ours, a draft to review. */
export const OFFER_DIM: Record<Offer, string> = { 'B2C subscription': 'BD07', 'B2B seat': 'BD16', 'B2B2C partner': 'BD09' }
/** Each objection under the 2.1 Business dimension whose AKPs answer it. Ours, a draft to review. */
export const OBJECTION_DIM: Record<Exclude<Objection, 'none'>, string> = { language: 'BD06', trust: 'BD05', price: 'BD07', time: 'BD13', fit: 'BD05', 'not now': 'BD08' }
export const dimName = (id: string) => BUSINESS_18.find((d) => d.id === id)?.name ?? id

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let CACHE: V2Buyer[] | null = null

/** Every v3 buyer: one per v5 person, seeded per cluster. */
export function runV3Buyers(seed = V3_SEED): V2Buyer[] {
  if (CACHE && seed === V3_SEED) return CACHE
  const v4 = new Map(generatePersonasV4().map((p) => [p.id, p]))
  const cs = conditionsV4()
  const ids = identitiesV4()
  const { rows } = stateFlipCosts()
  const byFlip = new Map(rows.map((r) => [r.flip.id, r]))
  const fallback = byFlip.get('SF-PHY-01') ?? rows[0]
  const clusterIndex = new Map<string, number>()
  const draws = new Map<string, () => number>()
  const out: V2Buyer[] = []
  for (const p of generatePersonasV5()) {
    if (!clusterIndex.has(p.cluster.name)) clusterIndex.set(p.cluster.name, clusterIndex.size)
    let r = draws.get(p.cluster.name)
    if (!r) draws.set(p.cluster.name, (r = rng(seed + clusterIndex.get(p.cluster.name)! * 7919)))
    const body = v4.get(p.baseId)!
    const person = { ...body, id: p.id, name: p.name, income: p.buyer.income, aiAttitude: p.buyer.aiAttitude, readsEnglish: p.buyer.readsEnglish }
    const flip = byFlip.get(p.primary.id) ?? fallback
    out.push(simulateBuyer({ cluster: { name: p.cluster.name, segment: p.cluster.segment, business: p.buyer.business }, p: person, c: cs.get(body.id)!, id: ids.get(body.id)!, flip, draws: [r(), r()] }))
  }
  if (seed === V3_SEED) CACHE = out
  return out
}

export type Tallies = ReturnType<typeof v2Tallies>

/** The same outputs v2 shows, for any run. */
export function headline(t: Tallies) {
  const best = t.business[0]
  return {
    n: t.n,
    buyers: t.buyers,
    conversion: t.conversion,
    bestPrice: t.bestPrice,
    bestOffer: best ? OFFER_OF[best.key as keyof typeof OFFER_OF] : null,
    bestOfferScore: best?.score ?? 0,
    topSegments: t.segments.slice(0, 3),
    topClusters: t.clusters_.slice(0, 3),
    topObjections: t.objections.slice(0, 3),
    expectedMarginPerBuyer: t.expectedMarginPerBuyer,
    meanMargin: t.meanMargin,
    negativeMargin: t.negativeMargin,
    clusters: t.clusters,
    flips: t.flips,
  }
}

/** Objections and offers grouped by 2.1 Business dimension. */
export function byDimension(bs: V2Buyer[]) {
  const objections = BUSINESS_18.map((d) => ({
    dim: d.id,
    name: d.name,
    objections: OBJECTIONS.filter((o) => OBJECTION_DIM[o as Exclude<Objection, 'none'>] === d.id).map((o) => ({ objection: o, label: OBJECTION_LABEL[o], count: bs.filter((b) => b.objection === o).length })),
  })).filter((d) => d.objections.length).map((d) => ({ ...d, count: d.objections.reduce((s, o) => s + o.count, 0) })).sort((a, b) => b.count - a.count)
  const offers = OFFERS.map((o) => ({ offer: o, dim: OFFER_DIM[o], name: dimName(OFFER_DIM[o]), n: bs.filter((b) => b.offer === o).length, buyers: bs.filter((b) => b.offer === o && b.buys).length }))
  return { objections, offers }
}

export interface BuyerComparison {
  v2: ReturnType<typeof headline>
  v3: ReturnType<typeof headline>
  v2Tallies: Tallies
  v3Tallies: Tallies
  v3Dims: ReturnType<typeof byDimension>
  v2Dims: ReturnType<typeof byDimension>
  version: typeof V3_VERSION
}

let CMP: BuyerComparison | null = null

export function compareBuyers(): BuyerComparison {
  if (CMP) return CMP
  const b2 = runV2Buyers()
  const b3 = runV3Buyers()
  const t2 = v2Tallies(b2)
  const t3 = { ...v2Tallies(b3) }
  CMP = { v2: headline(t2), v3: headline(t3), v2Tallies: t2, v3Tallies: t3, v2Dims: byDimension(b2), v3Dims: byDimension(b3), version: V3_VERSION }
  return CMP
}
