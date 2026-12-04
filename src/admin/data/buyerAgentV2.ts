// Buyer agent v2 (U197, J270). The product owner: "we built the buyer agent
// before; with the data variables we have now it should get better. Iterate
// on it again, and there must be versioning."
//
// v1 is every buyer test up to test 9 (buyerRunV9.ts), unchanged and still
// shown on /admin/reports/buyer-agent. v2 is a second model built on the
// variables that exist now:
//
//   - Audience CNN: 195 persona clusters, his five segments, behavioural
//     states, our mapped dimension and B2C/B2B/B2B2C (audienceCnn.ts);
//   - the 125 StateFlips with chance, chapters and cost per flip, all from the
//     one model (stateFlipCosts.ts → stateFlipFormulas.ts);
//   - the chapter time model (chapters.ts flipTime: minutes a day → days);
//   - the Buyer StateFlip states from the Brand workbook's Audience Emotions
//     sheet (doubtful → trusting);
//   - the competitor price anchors (competitorsReport.ts);
//   - the 1,000 v4 personas, their condition and Wellness Identity.
//
// One simulated buyer = one cluster × one persona living that cluster's
// situation. Everything is seeded, so every run gives the same buyers. Every
// constant below is labelled: `source` when it is read from a file here,
// `ours` when it is our assumption. Every result is a prediction about
// synthetic people, never a measurement.
//
// Versioning: BUYER_AGENT_VERSIONS is the registry. A v3 adds a row there and
// its own module; v1 and v2 stay runnable and are pinned in tests.

import { AKP_SOURCE } from './generated/akpSource'
import { audienceClusters, MAPPING_BY, SEGMENT_ORDER, type AudienceCluster, type BusinessSegment } from './audienceCnn'
import { flipTime } from './chapters'
import { COMPETITORS } from './competitorsReport'
import { conditionsV4, type ConditionV4 } from './personaConditionV4'
import { identitiesV4, type IdentityV4 } from './personaIdentityV4'
import { generatePersonasV4, type PersonaV4 } from './personasV4'
import { stateFlipCosts, type FlipCostRow } from './stateFlipCosts'
import { v9Tallies } from './buyerRunV9'
import { APP_PLUS } from './buyerPlay'

/* ------------------------------------------------------------- Versioning */

export interface BuyerAgentVersion {
  version: number
  date: string
  uid: string
  name: string
  /** The data module that runs it. */
  module: string
  summary: string
}

/** Every buyer agent model, oldest first. A v3 appends a row. */
export const BUYER_AGENT_VERSIONS: BuyerAgentVersion[] = [
  { version: 1, date: '2026-11-28', uid: 'U116', name: 'Buyer agent v1 (tests 1–9, U116 to U164)', module: 'buyerRunV9.ts and earlier', summary: 'Personas read one offer at $10 a month; try and pay scores from written rules; one price.' },
  { version: 2, date: '2026-12-04', uid: 'U197', name: 'Buyer agent v2', module: 'buyerAgentV2.ts', summary: 'Cluster × persona buyers with a problem StateFlip, time, a buyer emotional state, anchored willingness to pay, three offers, margin per buyer.' },
]
export type { BusinessSegment }
export const BUYER_AGENT_VERSION = 2 as const
export const V2_SEED = 20270
/** Personas drawn per cluster. Ours. */
export const PER_CLUSTER = 5

/* ------------------------------------------------------------ Assumptions */

export type AssumptionKind = 'source' | 'ours'
export interface Assumption { id: string; label: string; value: string; kind: AssumptionKind; from: string }

const price = (id: string) => COMPETITORS.find((c) => c.id === id)!.pricing

/** Competitor anchors, yearly USD. The numbers are read off their pricing lines (competitorsReport.ts). */
export const ANCHORS = {
  calmHeadspace: 69.99,
  wakingUp: 139.99,
  /** Headspace small-business seats $45–69.99 a year: the midpoint. */
  b2bSeat: 57.5,
} as const

/** The yearly price points tested (USD). $100 is the app's yearly Plus price. Ours. */
export const PRICE_LADDER = [49, 70, APP_PLUS.yearly, 140] as const

/** The Buyer StateFlip ladder: five states from his Audience Emotions sheet, ordered by us. */
export const BUYER_STATES = [
  { id: 0, name: 'Doubtful', akp: 'AE22' },
  { id: 1, name: 'Wary', akp: 'AE29' },
  { id: 2, name: 'Curious', akp: 'AE21' },
  { id: 3, name: 'Hopeful', akp: 'AE23' },
  { id: 4, name: 'Trusting', akp: 'AE26' },
] as const
export type BuyerStateId = 0 | 1 | 2 | 3 | 4

const AE = (AKP_SOURCE.brandMarketing.sheets.find((s) => s.sheet === 'Audience Emotions & States')?.rows ?? []) as { id: string; name: string; transition: string }[]
/** Each ladder state with his row's name and transition. */
export const buyerStateRows = () => BUYER_STATES.map((s) => {
  const r = AE.find((x) => x.id === s.akp)
  return { ...s, sheetName: r?.name ?? s.akp, transition: r?.transition ?? '' }
})

export const K = {
  startState: { distrustful: 0, skeptical: 1, curious: 2, enthusiastic: 3 } as Record<PersonaV4['aiAttitude'], number>,
  /** A past app that they stopped: one step down. */
  stoppedApp: -1,
  /** The offer names their StateFlip and shows their chance (test 8's lever): one step up when the chance is at least this. */
  chanceStepAt: 0.5,
  /** A partner (clinic, coach, insurer) vouches: one step up. */
  partnerStep: 1,
  stateBuy: [0.05, 0.15, 0.35, 0.55, 0.75],
  stateWtp: [0.55, 0.75, 0.95, 1.1, 1.25],
  income: { low: 0.6, middle: 1, high: 1.5 } as Record<PersonaV4['income'], number>,
  /** Days to the flip that still feel worth it; beyond, the chance to buy shrinks in proportion. */
  daysOk: 60,
  /** Objection "time" from this many days. */
  daysTooLong: 90,
  noEnglish: 0.3,
  fitLow: 0.4,
  jitter: 0.15,
  /** The employer pays: an employee takes a funded seat more readily. */
  seatLift: 1.2,
  storeFee: 0.15,
  partnerShare: 0.7,
  flipsPerYear: 1,
} as const

export const ASSUMPTIONS: Assumption[] = [
  { id: 'anchor-calm', label: 'Default price anchor', value: `$${ANCHORS.calmHeadspace}/yr`, kind: 'source', from: `Calm ${price('calm')} · Headspace ${price('headspace')}` },
  { id: 'anchor-wu', label: 'Anchor for Seekers, Explorers and people who value growth', value: `$${ANCHORS.wakingUp}/yr`, kind: 'source', from: `Waking Up ${price('wakingup')}` },
  { id: 'seat', label: 'B2B seat price', value: `$${ANCHORS.b2bSeat}/yr`, kind: 'source', from: 'Headspace small business $45–69.99 a year, midpoint' },
  { id: 'ladder', label: 'Prices tested', value: PRICE_LADDER.map((p) => `$${p}`).join(', ') + ' a year', kind: 'ours', from: '$100 is the app’s yearly Plus price (buyerPlay.ts)' },
  { id: 'per-cluster', label: 'Buyers per cluster', value: `${PER_CLUSTER} personas, seeded (${V2_SEED})`, kind: 'ours', from: 'v4 personas living the cluster’s situations; all non-risk personas when it maps none' },
  { id: 'flip', label: 'Problem StateFlip', value: 'the cluster’s first mapped StateFlip, else the persona’s own', kind: 'ours', from: `audienceCnn.ts (${MAPPING_BY}), personaIdentityV4.ts` },
  { id: 'chance', label: 'Chance, chapters, cost per flip', value: 'per StateFlip, from the one model', kind: 'source', from: 'stateFlipCosts.ts → stateFlipFormulas.ts' },
  { id: 'time', label: 'Time', value: `the persona’s minutes a day → days to the flip; full chance to buy up to ${K.daysOk} days, then × ${K.daysOk}/days`, kind: 'ours', from: 'minutes from personaConditionV4.ts, days from chapters.ts flipTime' },
  { id: 'state', label: 'Buyer emotional state', value: 'AI attitude: distrustful Doubtful, sceptical Wary, curious Curious, enthusiastic Hopeful; stopped an app −1; own chance ≥ 50% shown +1; partner +1', kind: 'ours', from: 'Audience Emotions sheet AE22, AE29, AE21, AE23, AE26 (Brand workbook)' },
  { id: 'buy', label: 'Chance to buy by state', value: K.stateBuy.map((x, i) => `${BUYER_STATES[i].name} ${Math.round(x * 100)}%`).join(', '), kind: 'ours', from: 'ours, to calibrate on a real test' },
  { id: 'wtp', label: 'Willingness to pay', value: `anchor × income (${Object.entries(K.income).map(([k, v]) => `${k} ${v}`).join(', ')}) × state (${K.stateWtp.join(', ')}) × (0.7 + 0.6 × chance) × ±${K.jitter * 100}% seeded`, kind: 'ours', from: 'ours; anchors are the competitors’' },
  { id: 'offer', label: 'Offer', value: 'the cluster’s business segment: B2C subscription, B2B seat (employer pays, no price objection, × 1.2), B2B2C through a partner (+1 state, partner keeps 30%)', kind: 'ours', from: `audienceCnn.ts business segment (${MAPPING_BY})` },
  { id: 'english', label: 'Not reading English', value: `chance to buy × ${K.noEnglish}`, kind: 'ours', from: 'the app is English only' },
  { id: 'margin', label: 'Margin per buyer, one year', value: `revenue (B2C less ${K.storeFee * 100}% store fee; B2B seat; B2B2C ${K.partnerShare * 100}% share) − ${K.flipsPerYear} StateFlip served at its cost`, kind: 'ours', from: 'no acquisition cost, no churn inside the year' },
  { id: 'risk', label: 'Risk-flagged personas', value: 'never offered anything', kind: 'source', from: 'personasV4.ts routing' },
]

/* ------------------------------------------------------------------ Model */

export type Offer = 'B2C subscription' | 'B2B seat' | 'B2B2C partner'
export const OFFER_OF: Record<BusinessSegment, Offer> = { B2C: 'B2C subscription', B2B: 'B2B seat', B2B2C: 'B2B2C partner' }
export const OFFERS: Offer[] = ['B2C subscription', 'B2B seat', 'B2B2C partner']
export type Objection = 'none' | 'language' | 'trust' | 'price' | 'time' | 'fit' | 'not now'
export const OBJECTIONS: Objection[] = ['language', 'trust', 'price', 'time', 'fit', 'not now']
export const OBJECTION_LABEL: Record<Objection, string> = {
  none: 'Buys',
  language: 'Not in my language',
  trust: 'I don’t trust it yet',
  price: 'Too expensive for me',
  time: 'Takes too long',
  fit: 'Not sure it works for me',
  'not now': 'Not now',
}

export interface V2Buyer {
  id: string
  cluster: string
  segment: string
  business: BusinessSegment
  offer: Offer
  personaId: string
  personaName: string
  flipId: string
  flipTitle: string
  chance: number
  chapters: number
  minutesPerDay: number
  days: number
  state: BuyerStateId
  wtp: number
  /** The highest tested price at or under their willingness to pay (yearly, USD); null when none. B2B: the seat. */
  price: number | null
  /** Chance to buy, 0–1. */
  p: number
  buys: boolean
  objection: Objection
  revenue: number
  cost: number
  margin: number
  /** p × margin when a price fits, else 0. */
  expectedMargin: number
}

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

const r2 = (x: number) => Math.round(x * 100) / 100
const clampState = (x: number) => Math.max(0, Math.min(4, x)) as BuyerStateId

const DAYS = new Map<string, number>()
function daysFor(chapters: number, minutes: number) {
  const k = `${chapters}:${minutes}`
  let d = DAYS.get(k)
  if (d === undefined) DAYS.set(k, (d = flipTime(Math.max(1, Math.round(chapters)), minutes).days))
  return d
}

export function anchorOf(id: IdentityV4): number {
  return id.archetype === 'Seeker' || id.archetype === 'Explorer' || id.value === 'growth' ? ANCHORS.wakingUp : ANCHORS.calmHeadspace
}

/** One buyer, pure given its inputs and draws. */
export function simulateBuyer(input: {
  cluster: Pick<AudienceCluster, 'name' | 'segment'> & { business: BusinessSegment }
  p: PersonaV4
  c: ConditionV4
  id: IdentityV4
  flip: FlipCostRow
  draws: [number, number]
}): V2Buyer {
  const { cluster, p, c, id, flip, draws } = input
  const offer = OFFER_OF[cluster.business]
  const chance = flip.meanChance
  const days = daysFor(flip.medianChapters, c.minutesPerDay)
  let s = K.startState[p.aiAttitude] + (p.priorAppOutcome === 'stopped' ? K.stoppedApp : 0)
  s = clampState(s)
  if (chance >= K.chanceStepAt) s++
  if (offer === 'B2B2C partner') s += K.partnerStep
  const state = clampState(s)
  const wtp = r2(anchorOf(id) * K.income[p.income] * K.stateWtp[state] * (0.7 + 0.6 * chance) * (1 - K.jitter + 2 * K.jitter * draws[0]))
  const fits = PRICE_LADDER.filter((x) => x <= wtp)
  const price = offer === 'B2B seat' ? ANCHORS.b2bSeat : fits.length ? fits[fits.length - 1] : null
  const timeFit = Math.min(1, K.daysOk / Math.max(1, days))
  const pRaw = K.stateBuy[state] * timeFit * (p.readsEnglish ? 1 : K.noEnglish) * (offer === 'B2B seat' ? K.seatLift : 1)
  const pBuy = r2(price === null ? 0 : Math.min(0.95, pRaw))
  const buys = draws[1] < pBuy
  const objection: Objection = buys ? 'none'
    : !p.readsEnglish ? 'language'
      : state <= 1 ? 'trust'
        : price === null ? 'price'
          : days > K.daysTooLong ? 'time'
            : chance < K.fitLow ? 'fit'
              : 'not now'
  const revenue = price === null ? 0 : r2(offer === 'B2C subscription' ? price * (1 - K.storeFee) : offer === 'B2B seat' ? price : price * K.partnerShare)
  const cost = r2(flip.costPerFlip * K.flipsPerYear)
  const margin = r2(revenue - cost)
  return {
    id: `${cluster.name}·${p.id}`, cluster: cluster.name, segment: cluster.segment, business: cluster.business, offer,
    personaId: p.id, personaName: p.name, flipId: flip.flip.id, flipTitle: flip.flip.title,
    chance: r2(chance), chapters: flip.medianChapters, minutesPerDay: c.minutesPerDay, days, state, wtp, price,
    p: pBuy, buys, objection, revenue, cost, margin, expectedMargin: r2(price === null ? 0 : pBuy * margin),
  }
}

let CACHE: V2Buyer[] | null = null

/** Every v2 buyer: 195 clusters × 5 personas, seeded. */
export function runV2Buyers(seed = V2_SEED): V2Buyer[] {
  if (CACHE && seed === V2_SEED) return CACHE
  const ps = generatePersonasV4().filter((p) => !p.riskFlag)
  const cs = conditionsV4()
  const ids = identitiesV4()
  const { rows } = stateFlipCosts()
  const byFlip = new Map(rows.map((r) => [r.flip.id, r]))
  const fallback = byFlip.get('SF-PHY-01') ?? rows[0]
  const out: V2Buyer[] = []
  audienceClusters().forEach((cl, i) => {
    const r = rng(seed + i * 7919)
    const pool = cl.ours.scenarios.length ? ps.filter((p) => cl.ours.scenarios.includes(p.scenario)) : ps
    const use = pool.length ? pool : ps
    const picked = new Set<number>()
    while (picked.size < Math.min(PER_CLUSTER, use.length)) picked.add(Math.floor(r() * use.length))
    for (const k of [...picked].sort((a, b) => a - b)) {
      const p = use[k]
      const id = ids.get(p.id)!
      const flip = cl.ours.flips.map((f) => byFlip.get(f.id)).find(Boolean) ?? byFlip.get(id.flip) ?? fallback
      out.push(simulateBuyer({ cluster: { name: cl.name, segment: cl.segment, business: cl.ours.business }, p, c: cs.get(p.id)!, id, flip, draws: [r(), r()] }))
    }
  })
  if (seed === V2_SEED) CACHE = out
  return out
}

/* --------------------------------------------------------------- Tallies */

export interface RankRow { key: string; n: number; buyers: number; conversion: number; meanP: number; meanMargin: number; score: number }

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

function rank(bs: V2Buyer[], keyOf: (b: V2Buyer) => string): RankRow[] {
  const m = new Map<string, V2Buyer[]>()
  for (const b of bs) m.set(keyOf(b), [...(m.get(keyOf(b)) ?? []), b])
  return [...m.entries()].map(([key, xs]) => ({
    key, n: xs.length, buyers: xs.filter((x) => x.buys).length,
    conversion: r2(xs.filter((x) => x.buys).length / xs.length),
    meanP: r2(mean(xs.map((x) => x.p))),
    meanMargin: r2(mean(xs.map((x) => x.margin))),
    /** Margin × likelihood: the mean expected margin per buyer. */
    score: r2(mean(xs.map((x) => x.expectedMargin))),
  })).sort((a, b) => b.score - a.score || a.key.localeCompare(b.key))
}

/** Expected yearly revenue per buyer at each tested B2C price: Σ p × [wtp ≥ price] × price × (1 − fee) ÷ n. */
export function priceTest(bs: V2Buyer[] = runV2Buyers()) {
  const b2c = bs.filter((b) => b.offer !== 'B2B seat')
  return PRICE_LADDER.map((pr) => {
    const takers = b2c.filter((b) => b.wtp >= pr)
    const p = (b: V2Buyer) => Math.min(0.95, K.stateBuy[b.state] * Math.min(1, K.daysOk / Math.max(1, b.days)) * (b.objection === 'language' ? K.noEnglish : 1))
    const exp = takers.reduce((t, b) => t + p(b), 0)
    return { price: pr, willing: takers.length, n: b2c.length, expectedBuyers: r2(exp), revenuePerBuyer: r2((exp * pr * (1 - K.storeFee)) / Math.max(1, b2c.length)) }
  })
}

export function v2Tallies(bs: V2Buyer[] = runV2Buyers()) {
  const n = bs.length
  const buyers = bs.filter((b) => b.buys)
  const offers = OFFERS.map((o) => ({ offer: o, n: bs.filter((b) => b.offer === o).length, buyers: buyers.filter((b) => b.offer === o).length }))
  const objections = OBJECTIONS.map((o) => ({ objection: o, count: bs.filter((b) => b.objection === o).length })).sort((a, b) => b.count - a.count)
  const states = BUYER_STATES.map((s) => ({ ...s, n: bs.filter((b) => b.state === s.id).length }))
  const prices = priceTest(bs)
  const best = [...prices].sort((a, b) => b.revenuePerBuyer - a.revenuePerBuyer)[0]
  const boughtAt = PRICE_LADDER.map((pr) => ({ price: pr, buyers: buyers.filter((b) => b.offer !== 'B2B seat' && b.price === pr).length }))
  return {
    version: BUYER_AGENT_VERSION,
    n, clusters: new Set(bs.map((b) => b.cluster)).size, personas: new Set(bs.map((b) => b.personaId)).size,
    flips: new Set(bs.map((b) => b.flipId)).size,
    buyers: buyers.length, conversion: r2(buyers.length / n),
    offers, objections, states, prices, bestPrice: best.price, boughtAt,
    meanMargin: r2(mean(bs.map((b) => b.margin))),
    expectedMarginPerBuyer: r2(mean(bs.map((b) => b.expectedMargin))),
    negativeMargin: bs.filter((b) => b.price !== null && b.margin < 0).length,
    clusters_: rank(bs, (b) => b.cluster),
    segments: rank(bs, (b) => b.segment).sort((a, b) => SEGMENT_ORDER.indexOf(a.key as never) - SEGMENT_ORDER.indexOf(b.key as never)).sort((a, b) => b.score - a.score),
    business: rank(bs, (b) => b.business),
  }
}

/* -------------------------------------------------------- v1 → v2 change */

/** v1's headline, read from test 9 (buyerRunV9.ts) as it is: nothing in v1 is re-run or changed. */
export function v1Headline() {
  const x = v9Tallies()
  const dims = [...x.dims].sort((a, b) => b.payB / Math.max(1, b.n) - a.payB / Math.max(1, a.n))
  return {
    n: x.n,
    payYes: x.payB.yes,
    conversion: r2(x.payB.yes / x.n),
    price: `$${APP_PLUS.monthly}/month`,
    priceYearly: APP_PLUS.monthly * 12,
    topSegments: dims.slice(0, 3).map((d) => `${d.label} (${Math.round((d.payB / Math.max(1, d.n)) * 100)}%)`),
  }
}

export const NEW_VARIABLES: { name: string; from: string; used: string }[] = [
  { name: 'Audience CNN clusters and segments', from: 'audienceCnn.ts (his workbook + our mapping)', used: 'who the buyer is: 195 clusters × 5 personas; ranking by cluster and segment' },
  { name: 'Business segment B2C / B2B / B2B2C', from: `audienceCnn.ts (${MAPPING_BY})`, used: 'which offer they get' },
  { name: '125 StateFlips: chance, chapters, cost per flip', from: 'stateFlipCosts.ts (the one model)', used: 'their problem, the chance shown, the cost to serve' },
  { name: 'Chapter time model (minutes a day → days)', from: 'chapters.ts flipTime, personaConditionV4 minutes', used: 'the time objection and chance to buy' },
  { name: 'Buyer StateFlip states', from: 'Brand workbook, Audience Emotions & States', used: 'their emotional state, doubtful → trusting' },
  { name: 'Competitor price anchors', from: 'competitorsReport.ts', used: 'willingness to pay and the B2B seat price' },
  { name: 'Wellness Identity (archetype, value)', from: 'personaIdentityV4.ts', used: 'which anchor they compare with' },
]

export const CHANGED_ASSUMPTIONS: { what: string; v1: string; v2: string }[] = [
  { what: 'Who is a buyer', v1: '1,000 v4 personas (risk-flagged left out)', v2: '195 clusters × 5 v4 personas living that cluster (975)' },
  { what: 'Offer', v1: 'One B2C offer: a journey, free first week, then $10/month', v2: 'By segment: B2C subscription, B2B seat, B2B2C through a partner' },
  { what: 'Price', v1: '$10/month only', v2: `${PRICE_LADDER.map((p) => `$${p}`).join(', ')} a year, plus a $${ANCHORS.b2bSeat} seat` },
  { what: 'Willingness to pay', v1: 'A price load from income; no competitor', v2: 'Anchored on Calm/Headspace ($70) or Waking Up ($140) × income × state × chance' },
  { what: 'Trust', v1: 'Scepticism score as a doubt term', v2: 'Buyer StateFlip state, Doubtful → Trusting (his Audience Emotions)' },
  { what: 'Time', v1: 'Under 10 minutes a day is a penalty', v2: 'Days to their flip from the chapter time model' },
  { what: 'Outcome', v1: 'Would try, would pay (yes / maybe / no)', v2: 'Buys or not, at which price, which offer, objection, margin' },
  { what: 'Cost', v1: 'Not in the run', v2: 'Cost per StateFlip from the one model, per buyer' },
]

export function v2Deltas() {
  const a = v1Headline()
  const b = v2Tallies()
  return [
    { label: 'Conversion (would pay / buys)', v1: `${Math.round(a.conversion * 100)}% (${a.payYes} of ${a.n})`, v2: `${Math.round(b.conversion * 100)}% (${b.buyers} of ${b.n})`, delta: `${b.conversion >= a.conversion ? '+' : '−'}${Math.abs(Math.round((b.conversion - a.conversion) * 100))} pts` },
    { label: 'Best price', v1: `${a.price} ($${a.priceYearly}/yr, the only price)`, v2: `$${b.bestPrice}/yr (most expected revenue of ${PRICE_LADDER.length})`, delta: `${b.bestPrice - a.priceYearly >= 0 ? '+' : '−'}$${Math.abs(b.bestPrice - a.priceYearly)}/yr` },
    { label: 'Top segments', v1: a.topSegments.join(', ') + ' (by dimension)', v2: b.segments.slice(0, 3).map((s) => `${s.key} ($${s.score})`).join(', ') + ' (his segments, margin × likelihood)', delta: 'new axis' },
    { label: 'Best offer', v1: 'one offer', v2: b.business[0] ? `${OFFER_OF[b.business[0].key as BusinessSegment]} ($${b.business[0].score} per buyer)` : '—', delta: 'new' },
    { label: 'Margin per buyer', v1: 'not modelled', v2: `$${b.expectedMarginPerBuyer} expected ($${b.meanMargin} if all bought)`, delta: 'new' },
  ]
}

/** Plain-language findings, computed. Simulated. */
export function v2Findings(): string[] {
  const x = v2Tallies()
  const top = x.clusters_[0]
  const worst = x.clusters_[x.clusters_.length - 1]
  const ob = x.objections[0]
  const best = x.business[0]
  return [
    `Simulated: ${x.buyers} of ${x.n} buyers buy (${Math.round(x.conversion * 100)}%), across ${x.clusters} clusters, ${x.personas} personas and ${x.flips} StateFlips.`,
    `Best tested price $${x.bestPrice} a year (most expected revenue per buyer); ${x.prices.map((p) => `$${p.price}: ${p.willing} willing`).join(', ')}.`,
    `Best offer by margin × likelihood: ${best ? OFFER_OF[best.key as BusinessSegment] : '—'}; top cluster “${top?.key}” ($${top?.score} expected per buyer), bottom “${worst?.key}” ($${worst?.score}).`,
    `Top objection: ${ob ? `${OBJECTION_LABEL[ob.objection].toLowerCase()} (${ob.count})` : 'none'}. ${x.negativeMargin} buyers with a price would cost more to serve than they pay.`,
    `Dimensions behind the flips: ${[...new Set(runV2Buyers().filter((b) => b.buys).map((b) => b.flipId.split('-')[1]))].join(', ') || '—'}. Every constant is labelled ours or source; none is measured.`,
  ]
}
