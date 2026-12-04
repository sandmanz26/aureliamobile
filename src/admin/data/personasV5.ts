// Persona set v5: 1,000 synthetic people generated FROM the business owner's
// Audience CNN clusters, seeded and deterministic. Set v4 (personasV4.ts) is
// untouched and stays viewable; every v5 person borrows a v4 person as their
// "body" (age, country, income, wellness, condition), the same way buyer agent
// v2 pairs a cluster with a v4 person, so v2 can switch to v5 later.
//
// The working assumption (the business owner has not said): his clusters are
// the targeting layer ABOVE; personas are generated from clusters. Every
// assumption is in docs/briefs/2026-12-04-persona-v5-assumptions.md.
//
// Provenance on every field: "his" = copied from his sheet, "ours" = a rule or
// template we drafted (to review), "computed" = derived by a deterministic
// rule from his data and ours. Nothing here is measured.

import { CATEGORIES, CLUSTERS, ONBOARDING, SEGMENTS } from './generated/audienceSource'
import { audienceClusters, SEGMENT_ORDER, type AudienceCluster, type BusinessSegment } from './audienceCnn'
import { DIMENSION_LABEL } from './personaConditionV4'
import { identitiesV4, IDENTITY_DIMENSIONS, type IdentityDim, type IdentityKey, type Mindspace } from './personaIdentityV4'
import { generatePersonasV4, SCENARIOS, type IncomeTier, type PersonaV4 } from './personasV4'
import { dimCode, stateFlips, tokens, type DimCode } from './stateFlips'

export const SEED_V5 = 20289
export const PERSONA_COUNT_V5 = 1000
/** No cluster gets more than this many people (1.2% of the set, about 2.3× the mean of 5.1). Ours. */
export const CLUSTER_CAP = 12
/** Every cluster gets at least this many. Ours. */
export const CLUSTER_MIN = 1

export type Provenance = 'his' | 'ours' | 'computed'

/* ------------------------------------------------------------- Allocation */

export interface Allocation {
  cluster: AudienceCluster
  /** Share of his 215 rows in this cluster's segment. */
  segmentShare: number
  /** Mean of his Entropy Gain and Utility Index, min–max normalised over the 195 clusters (0–1). */
  quality: number
  weight: number
  /** People given to this cluster. */
  people: number
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

/** E and U of a cluster = the mean over its sheet ids (repeated names are variants). */
function clusterEU(c: AudienceCluster) {
  const rows = CLUSTERS.filter((r) => c.ids.includes(r.id))
  return { e: mean(rows.map((r) => r.entropy ?? 0)), u: mean(rows.map((r) => r.utility ?? 0)) }
}

let ALLOC: Allocation[] | null = null

/**
 * Weight = segment share of his rows ÷ clusters in that segment × (0.5 + 0.5 × quality),
 * then largest remainder to 1,000 with a floor of 1 and a cap of 12 (overflow
 * goes to the next uncapped clusters by weight). Ours, an assumption.
 */
export function allocation(total = PERSONA_COUNT_V5): Allocation[] {
  if (ALLOC && total === PERSONA_COUNT_V5) return ALLOC
  const cs = audienceClusters()
  const eu = cs.map(clusterEU)
  const raw = eu.map(({ e, u }) => (e + u) / 2)
  const lo = Math.min(...raw)
  const hi = Math.max(...raw)
  const quality = raw.map((x) => (hi > lo ? (x - lo) / (hi - lo) : 0.5))
  const rowsIn = (seg: string) => CLUSTERS.filter((r) => r.segment === seg).length
  const clustersIn = (seg: string) => cs.filter((c) => c.segment === seg).length
  const weights = cs.map((c, i) => (rowsIn(c.segment) / CLUSTERS.length / clustersIn(c.segment)) * (0.5 + 0.5 * quality[i]))
  const sumW = weights.reduce((a, b) => a + b, 0)
  // Floor first; the rest by weight (largest remainder, ties by sheet order);
  // anything over the cap is shared again among the clusters under it.
  const people = cs.map(() => CLUSTER_MIN)
  let open = cs.map((_, i) => i)
  let left = total - people.reduce((a, b) => a + b, 0)
  while (left > 0 && open.length) {
    const w = open.reduce((a, i) => a + weights[i], 0)
    const quota = open.map((i) => ({ i, x: (left * weights[i]) / w }))
    for (const { i, x } of quota) people[i] += Math.floor(x)
    let rest = left - quota.reduce((a, { x }) => a + Math.floor(x), 0)
    for (const { i } of [...quota].sort((a, b) => (b.x % 1) - (a.x % 1) || a.i - b.i)) {
      if (rest <= 0) break
      people[i]++
      rest--
    }
    left = 0
    for (const i of open) if (people[i] > CLUSTER_CAP) { left += people[i] - CLUSTER_CAP; people[i] = CLUSTER_CAP }
    open = open.filter((i) => people[i] < CLUSTER_CAP)
  }
  const out = cs.map((cluster, i) => ({ cluster, segmentShare: rowsIn(cluster.segment) / CLUSTERS.length, quality: Math.round(quality[i] * 1000) / 1000, weight: weights[i] / sumW, people: people[i] }))
  if (total === PERSONA_COUNT_V5) ALLOC = out
  return out
}

/* ------------------------------------------------------------- Onboarding */

/** His 15 OnUsers questions, by id. */
export type QuestionId = (typeof ONBOARDING)[number]['id']
export type Answers = Record<QuestionId, string>
export const QUESTIONS = ONBOARDING.map((q) => ({ id: q.id as QuestionId, prompt: q.prompt as string, options: [...q.options] as string[], type: q.type as string }))

type Profile = [QuestionId, string[]][]
/**
 * The placement rule (ours, to review): his sheet says which type each
 * question fills, not how a user is placed. Each of his types gets a profile
 * of three answers; a user is placed in the type whose profile they match in
 * full (the anchor answer is his question for that type where one exists).
 */
export const TYPE_PROFILES: Record<string, Profile> = {
  Age: [['O001', ['18-24', '46+']], ['O010', ['None']], ['O015', ['Intuitive']]],
  Gender: [['O002', ['Female', 'Non-binary']], ['O012', ['Unstable']], ['O007', ['Emotional balance']]],
  Location: [['O003', ['City', 'Rural']], ['O013', ['None']], ['O004', ['High']]],
  Occupation: [['O011', ['Struggling']], ['O004', ['High', 'Overwhelming']], ['O015', ['Data-driven']]],
  'Device Usage': [['O009', ['Yes']], ['O010', ['Headspace', 'Calm']], ['O014', ['Mindfulness']]],
  'Income Level': [['O009', ['Yes']], ['O015', ['Data-driven']], ['O010', ['None']]],
  'Education Level': [['O015', ['Data-driven']], ['O014', ['Mindfulness']], ['O007', ['Emotional balance']]],
  'Parental Status': [['O013', ['New parent']], ['O011', ['Struggling']], ['O004', ['High']]],
  'Search History': [['O014', ['Stress relief']], ['O009', ['No']], ['O010', ['None']]],
  'Recent Life Events': [['O013', ['New parent', 'Relocation']], ['O012', ['Unstable', 'Highly volatile']], ['O004', ['High', 'Overwhelming']]],
  'Brand Affinity': [['O010', ['Headspace', 'Calm']], ['O009', ['Yes']], ['O015', ['Intuitive']]],
  'Activity Level': [['O005', ['Sedentary', 'Highly active']], ['O004', ['Low', 'Moderate']], ['O011', ['Well balanced']]],
  'Platform Usage Time': [['O010', ['Headspace', 'Calm']], ['O014', ['Meditation']], ['O009', ['No']]],
  'Purchase Behavior': [['O009', ['Yes']], ['O014', ['Stress relief']], ['O010', ['None']]],
  'Platform Engagement': [['O010', ['Headspace', 'Calm']], ['O014', ['Stress relief']], ['O012', ['Stable']]],
  'Self-Monitoring': [['O015', ['Data-driven']], ['O005', ['Highly active']], ['O007', ['Physical health']]],
  'Health-Related Interests': [['O007', ['Physical health']], ['O014', ['Mindfulness']], ['O008', ['No']]],
  'Health-Conscious Consumers': [['O007', ['Physical health']], ['O009', ['Yes']], ['O005', ['Moderately active', 'Highly active']]],
  'Spiritual Practices': [['O006', ['Yes']], ['O014', ['Meditation']], ['O007', ['Spiritual connection']]],
  'Environmental Values': [['O006', ['Yes']], ['O003', ['Rural']], ['O015', ['Intuitive']]],
  'Charity and Causes': [['O006', ['No']], ['O011', ['Well balanced']], ['O014', ['Mindfulness']]],
  'Frequency of Participation': [['O014', ['Meditation']], ['O010', ['None']], ['O004', ['Low', 'Moderate']]],
  'Stress Levels': [['O004', ['High', 'Overwhelming']], ['O014', ['Stress relief']], ['O011', ['Well balanced']]],
  'Diet Preferences': [['O007', ['Physical health']], ['O008', ['No']], ['O010', ['None']]],
  'Health Challenges': [['O008', ['Yes']], ['O007', ['Physical health', 'Emotional balance']], ['O005', ['Sedentary', 'Moderately active']]],
  'Social Dynamics': [['O003', ['City', 'Suburbs']], ['O012', ['Stable']], ['O015', ['Intuitive']]],
  'Work-Life Balance': [['O011', ['Struggling']], ['O013', ['None']], ['O014', ['Stress relief']]],
  'Social Influence': [['O010', ['Headspace', 'Calm']], ['O005', ['Highly active']], ['O015', ['Intuitive']]],
  'Emotional Stability': [['O012', ['Unstable', 'Highly volatile']], ['O013', ['None']], ['O014', ['Stress relief', 'Mindfulness']]],
  'Relational Wellness': [['O007', ['Emotional balance']], ['O011', ['Struggling']], ['O012', ['Unstable']]],
  'Age & Life Stage': [['O001', ['46+']], ['O006', ['Yes']], ['O011', ['Well balanced']]],
  'Family Role': [['O013', ['New parent']], ['O011', ['Well balanced']], ['O007', ['Emotional balance']]],
  Mindset: [['O015', ['Intuitive']], ['O014', ['Mindfulness']], ['O004', ['Low', 'Moderate']]],
  'Life Goals': [['O007', ['Spiritual connection', 'Emotional balance']], ['O006', ['No']], ['O015', ['Data-driven']]],
  'Decision-Making Style': [['O015', ['Data-driven', 'Intuitive']], ['O014', ['Meditation']], ['O012', ['Stable']]],
  'Personality Traits': [['O012', ['Stable']], ['O005', ['Moderately active']], ['O015', ['Intuitive']]],
  'Spiritual Growth': [['O006', ['Yes']], ['O007', ['Spiritual connection']], ['O012', ['Unstable', 'Highly volatile']]],
  'Wellness Outlook': [['O006', ['No']], ['O010', ['None']], ['O014', ['Mindfulness']]],
}

const fullMatch = (a: Answers, p: Profile) => p.every(([q, opts]) => opts.includes(a[q]))

/** Every type whose profile the answers match in full. */
export const matchingTypes = (a: Answers) => Object.keys(TYPE_PROFILES).filter((t) => fullMatch(a, TYPE_PROFILES[t]))

/**
 * Which type wins when answers match two profiles in full: the earlier one in
 * this list (ours). The life-event and pressure types come first because their
 * answers say most about what a person needs now.
 */
export const TYPE_PRIORITY: string[] = [
  'Stress Levels', 'Spiritual Practices', 'Work-Life Balance', 'Parental Status', 'Recent Life Events', 'Health Challenges',
  'Wellness Outlook', 'Activity Level', 'Purchase Behavior', 'Diet Preferences', 'Charity and Causes', 'Personality Traits',
  'Social Influence', 'Health-Conscious Consumers', 'Emotional Stability', 'Spiritual Growth', 'Occupation',
]
const rankOf = (t: string) => {
  const i = TYPE_PRIORITY.indexOf(t)
  return i >= 0 ? i : TYPE_PRIORITY.length + Object.keys(TYPE_PROFILES).indexOf(t)
}

/** The onboarding mapping: of the types matched in full, the first by TYPE_PRIORITY; null when none matches (ask a follow-up). */
export function placeType(a: Answers): string | null {
  const m = matchingTypes(a).sort((x, y) => rankOf(x) - rankOf(y))
  return m[0] ?? null
}

/* ------------------------------------------------------------- Targeting */

export interface Attribute { type: string; segmentTypeId: string; value: string; provenance: Provenance }

const AGE_RANGE: Record<string, [number, number]> = { '18-24': [18, 24], '25-35': [25, 35], '36-45': [36, 45], '46+': [46, 120] }
const ageOption = (age: number) => (age <= 24 ? '18-24' : age <= 35 ? '25-35' : age <= 45 ? '36-45' : '46+')

/** Words in a cluster that fix an answer (ours). */
const FORCE: [RegExp, QuestionId, string][] = [
  [/gen z|student|young adult|teen|early adult|18-24|college/i, 'O001', '18-24'],
  [/senior|retire|older|elder|aging|ageing|menopause|legacy|boomer|46\+/i, 'O001', '46+'],
  [/millennial|young professional|early career|25-35/i, 'O001', '25-35'],
  [/\bmen\b|\bmale|fathers?\b|dads?\b/i, 'O002', 'Male'],
  [/women|female|mothers?\b|moms?\b|menopause|postpartum|pregnan|maternal/i, 'O002', 'Female'],
  [/non-binary|lgbt|queer|gender-diverse/i, 'O002', 'Non-binary'],
  [/urban|city|metropolitan/i, 'O003', 'City'],
  [/suburb/i, 'O003', 'Suburbs'],
  [/rural|countryside|nature|eco|outdoor/i, 'O003', 'Rural'],
  [/chronic|pain|illness|diabet|cardio|autoimmune|disorder|condition|recovery|ibs|migraine|arthritis|cancer|tinnitus/i, 'O008', 'Yes'],
  [/new parent|postpartum|parent/i, 'O013', 'New parent'],
  [/relocat|expat|nomad|moved|immigrant/i, 'O013', 'Relocation'],
  [/active|fitness|exercise|athlet|sport|gym|runner|marathon|yoga/i, 'O005', 'Highly active'],
  [/sedentary|desk-bound|inactive/i, 'O005', 'Sedentary'],
  [/data-driven|analytic|data |tracker|quantif/i, 'O015', 'Data-driven'],
  [/intuitive|gut feeling/i, 'O015', 'Intuitive'],
  [/spiritual|reiki|chakra|soul|awaken|faith|sacred|energy heal/i, 'O006', 'Yes'],
]

/* ------------------------------------------------------- Behavioural states */

export interface V5State { id: string; name: string; description: string; provenance: Provenance }

const STATE_COUNT_OURS = 3

/** His states where the cluster has them; else three drafted from BS 2 by a fixed template (ours). */
export function clusterStates(c: AudienceCluster, index: number): V5State[] {
  if (c.states.length) return c.states.map((s) => ({ id: s.id, name: s.name, description: s.description, provenance: 'his' as const }))
  const want = tokens(c.name, c.description, c.type)
  const scored = CATEGORIES.map((cat, i) => {
    let s = 0
    for (const t of tokens(cat.name, cat.description)) if (want.has(t)) s++
    return { cat, i, s }
  })
  const ranked = scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.i - b.i)
  // Pad with a fixed stride through BS 2 so every cluster gets three, without chance.
  for (let k = 0; ranked.length < STATE_COUNT_OURS && k < CATEGORIES.length; k++) {
    const i = (index * 7 + k * 13) % CATEGORIES.length
    if (!ranked.some((x) => x.i === i)) ranked.push(scored[i])
  }
  const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
  return ranked.slice(0, STATE_COUNT_OURS).map(({ cat }, k) => ({
    id: `${c.ids[0]}-D${k + 1}`,
    name: `${cat.name.replace(/s$/, '')} (${c.name})`,
    description: `${cat.description.replace(/\.$/, '')}; in this cluster: ${lower(c.description)}`,
    provenance: 'ours' as const,
  }))
}

/* --------------------------------------------------------------- StateFlips */

export interface FlipPick { id: string; title: string; area: DimCode; areaLabel: string; how: 'keyword' | 'fallback' }

let FLIP_CACHE: Map<string, { primary: FlipPick; secondary: FlipPick | null }> | null = null

/**
 * Improved over the audienceCnn mapping: the cluster's name counts twice, a
 * strong match (3+ shared words) in another area beats a weak one in the
 * mapped area, and a cluster with no match falls back to its area's most
 * common StateFlip among the 1,000 v4 people (marked "fallback").
 */
export function clusterFlips(): Map<string, { primary: FlipPick; secondary: FlipPick | null }> {
  if (FLIP_CACHE) return FLIP_CACHE
  const flips = stateFlips()
  const common = new Map<DimCode, string[]>()
  const counts = new Map<string, number>()
  for (const id of identitiesV4().values()) counts.set(id.flip, (counts.get(id.flip) ?? 0) + 1)
  for (const f of flips) {
    const d = dimCode(f.dimension)
    common.set(d, [...(common.get(d) ?? []), f.id])
  }
  for (const [d, ids] of common) common.set(d, ids.sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b)))
  const pick = (id: string, how: FlipPick['how']): FlipPick => {
    const f = flips.find((x) => x.id === id)!
    const area = dimCode(f.dimension)
    return { id: f.id, title: f.title, area, areaLabel: DIMENSION_LABEL[f.dimension], how }
  }
  const out = new Map<string, { primary: FlipPick; secondary: FlipPick | null }>()
  for (const c of audienceClusters()) {
    const name = tokens(c.name)
    const rest = tokens(c.description, ...c.states.map((s) => `${s.name} ${s.description}`))
    const ranked = flips
      .map((f, i) => {
        let s = 0
        for (const t of tokens(f.title, f.bad, f.good)) s += (name.has(t) ? 2 : 0) + (rest.has(t) ? 1 : 0)
        const inArea = dimCode(f.dimension) === c.ours.dimension
        return { f, i, s, inArea }
      })
      .filter((x) => (x.inArea ? x.s >= 1 : x.s >= 3))
      .sort((a, b) => b.s - a.s || Number(b.inArea) - Number(a.inArea) || a.i - b.i)
    const fb = common.get(c.ours.dimension) ?? []
    const primary = ranked[0] ? pick(ranked[0].f.id, 'keyword') : pick(fb[0], 'fallback')
    const second = ranked.find((x) => x.f.id !== primary.id)
    const secondary = second ? pick(second.f.id, 'keyword') : fb.find((id) => id !== primary.id) ? pick(fb.find((id) => id !== primary.id)!, 'fallback') : null
    out.set(c.name, { primary, secondary })
  }
  FLIP_CACHE = out
  return out
}

/* ------------------------------------------------------------------ Persona */

export type PriceSensitivity = 'high' | 'medium' | 'low'

export interface PersonaV5 {
  id: string
  set: 'v5'
  name: string
  /** The cluster this person was generated from (his). */
  cluster: { name: string; sheetId: string; ids: string[]; segment: string; type: string; description: string }
  /** The v4 person whose body (age, country, wellness, condition) this one borrows. */
  baseId: string
  age: number
  country: string
  attributes: Attribute[]
  answers: Answers
  /** placeType(answers): equals cluster.type for every person (tested). */
  placedType: string | null
  states: V5State[]
  statesFrom: 'his' | 'ours'
  identity: IdentityDim[]
  archetype: string
  mindspace: Record<'wellness' | 'product' | 'business' | 'brand', Mindspace>
  primary: FlipPick
  secondary: FlipPick | null
  buyer: { business: BusinessSegment; income: IncomeTier; priceSensitivity: PriceSensitivity; aiAttitude: PersonaV4['aiAttitude']; readsEnglish: boolean }
  story: string
  provenance: Record<V5Field, Provenance>
}

export type V5Field = 'cluster' | 'body' | 'attributes' | 'answers' | 'states' | 'identity' | 'mindspace' | 'primary' | 'secondary' | 'buyer'

export const FIELD_LABEL: Record<V5Field, string> = {
  cluster: 'Cluster, segment, type',
  body: 'Age, country, wellness (v4 body)',
  attributes: 'Targeting attributes',
  answers: 'Onboarding answers',
  states: 'Behavioural states',
  identity: '12-part Wellness Identity',
  mindspace: 'Mindspace (4 functions)',
  primary: 'Primary StateFlip',
  secondary: 'Secondary StateFlip',
  buyer: 'Buyer side',
}

/* ------------------------------------------------------------------- PRNG */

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
type Rand = () => number
const pickOne = <T,>(r: Rand, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]

/* --------------------------------------------------------------- Generator */

const SEX_TO_ANSWER: Record<PersonaV4['sex'], string> = { woman: 'Female', man: 'Male', 'non-binary': 'Non-binary' }

function drawAnswers(r: Rand, c: AudienceCluster, body: PersonaV4): Answers {
  const a = {} as Answers
  for (const q of QUESTIONS) a[q.id] = pickOne(r, q.options)
  a.O001 = ageOption(body.age)
  a.O002 = SEX_TO_ANSWER[body.sex]
  // The body's own facts where a question asks for them.
  const w = body.wellness
  a.O004 = w.stress.band === 'high' ? (r() < 0.4 ? 'Overwhelming' : 'High') : w.stress.band === 'moderate' ? 'Moderate' : 'Low'
  a.O005 = w.activeMinutesWeek < 150 ? 'Sedentary' : w.activeMinutesWeek > 300 ? 'Highly active' : 'Moderately active'
  a.O008 = body.chronicPain ? 'Yes' : 'No'
  a.O010 = body.priorAppOutcome === 'still uses it' ? (r() < 0.5 ? 'Headspace' : 'Calm') : 'None'
  a.O013 = body.scenario === 'new-parent' ? 'New parent' : body.scenario === 'moved' ? 'Relocation' : 'None'
  const text = `${c.name} ${c.description}`
  for (const [re, q, v] of FORCE) if (re.test(text)) a[q] = v
  // His type's profile, in full (the answer the cluster's own name points at, when it is one of the options).
  for (const [q, opts] of TYPE_PROFILES[c.type] ?? []) if (!opts.includes(a[q])) a[q] = opts.find((o) => FORCE.some(([re, fq, v]) => fq === q && v === o && re.test(text))) ?? pickOne(r, opts)
  return a
}

/** Change answers outside the type's profile until only that type matches in full. */
function repair(a: Answers, type: string, r: Rand): Answers {
  const own = new Set((TYPE_PROFILES[type] ?? []).map(([q]) => q))
  const clash = (x: Answers) => matchingTypes(x).filter((t) => rankOf(t) < rankOf(type)).length
  // One-answer changes outside the type's own profile, in a seeded order with
  // age and gender (the body's facts) last. Each round: a change or a pair that
  // leaves no other type matched wins; else take the change that leaves fewest.
  for (let round = 0; round < 16 && clash(a); round++) {
    const moves: [QuestionId, string][] = []
    for (const q of QUESTIONS) if (!own.has(q.id)) for (const o of q.options) if (o !== a[q.id]) moves.push([q.id, o])
    const order = moves.map((m) => ({ m, k: (m[0] === 'O001' || m[0] === 'O002' ? 1 : 0) + r() * 0.5 })).sort((x, y) => x.k - y.k).map((x) => x.m)
    let bestN = Infinity
    let bestB: Answers | null = null
    for (const [q, o] of order) {
      const b = { ...a, [q]: o }
      const n = clash(b)
      if (n === 0) return Object.assign(a, b)
      if (n < bestN) { bestN = n; bestB = b }
    }
    let done: Answers | null = null
    for (let i = 0; i < order.length && !done; i++) {
      for (let j = i + 1; j < order.length; j++) {
        if (order[i][0] === order[j][0]) continue
        const b = { ...a, [order[i][0]]: order[i][1], [order[j][0]]: order[j][1] }
        if (!clash(b)) { done = b; break }
      }
    }
    for (let i = 0; i < order.length && !done; i++) {
      for (let j = i + 1; j < order.length && !done; j++) {
        if (order[i][0] === order[j][0]) continue
        for (let l = j + 1; l < order.length; l++) {
          if (order[l][0] === order[i][0] || order[l][0] === order[j][0]) continue
          const b = { ...a, [order[i][0]]: order[i][1], [order[j][0]]: order[j][1], [order[l][0]]: order[l][1] }
          if (!clash(b)) { done = b; break }
        }
      }
    }
    if (done) return Object.assign(a, done)
    if (bestB) Object.assign(a, bestB)
  }
  return a
}

function attributesOf(a: Answers, c: AudienceCluster, body: PersonaV4, r: Rand): Attribute[] {
  const seg = (type: string) => SEGMENTS.find((s) => s.type === type)
  const opt = (type: string, label: string): Attribute => ({ type, segmentTypeId: seg(type)?.id ?? '', value: label, provenance: 'computed' })
  const stress = { Low: 'Low stress', Moderate: 'Low stress', High: 'High stress', Overwhelming: 'Chronic stress' }[a.O004] ?? 'High stress'
  const goal = { 'Emotional balance': 'Achieving inner peace', 'Physical health': 'Pursuing happiness', 'Spiritual connection': 'Finding purpose' }[a.O007] ?? 'Achieving inner peace'
  const income = { low: 'Lower-income', middle: 'Middle-income professionals', high: 'High-net-worth' }[body.income]
  const out: Attribute[] = [
    opt('Age', a.O001),
    opt('Gender', a.O002),
    opt('Location', { City: 'Urban', Suburbs: 'Suburban', Rural: 'Rural' }[a.O003] ?? a.O003),
    opt('Stress Levels', stress),
    opt('Activity Level', a.O005),
    opt('Emotional Stability', a.O012),
    opt('Work-Life Balance', a.O011 === 'Struggling' ? (a.O004 === 'Overwhelming' ? 'Overworked' : 'Struggling') : 'Well-balanced'),
    opt('Life Goals', goal),
    opt('Income Level', income),
    opt('Device Usage', 'Mobile-first'),
  ]
  // The cluster's own type, when his Segments tab has options for it: the option its words point at, else a seeded draw.
  const own = seg(c.type)
  if (own && !out.some((x) => x.type === c.type)) {
    const want = tokens(c.name, c.description)
    const opts: readonly { label: string; note: string }[] = own.options
    const hit = opts.find((o) => [...tokens(o.label, o.note)].some((t) => want.has(t)))
    out.unshift({ type: c.type, segmentTypeId: own.id, value: (hit ?? pickOne(r, opts)).label, provenance: 'computed' })
  }
  return out
}

function priceSensitivity(income: IncomeTier, bought: boolean): PriceSensitivity {
  if (income === 'low') return 'high'
  if (income === 'high') return bought ? 'low' : 'medium'
  return bought ? 'medium' : 'high'
}

let CACHE: PersonaV5[] | null = null

/** The 1,000 v5 people, seeded. */
export function generatePersonasV5(seed = SEED_V5): PersonaV5[] {
  if (CACHE && seed === SEED_V5) return CACHE
  const bodies = generatePersonasV4().filter((p) => !p.riskFlag)
  const ids = identitiesV4()
  const flips = clusterFlips()
  const used = new Map<string, number>()
  const out: PersonaV5[] = []
  let n = 0
  allocation().forEach((al, ci) => {
    const c = al.cluster
    const r = rng(seed + ci * 7919)
    const states = clusterStates(c, ci)
    const { primary, secondary } = flips.get(c.name)!
    const pool = c.ours.scenarios.length ? bodies.filter((p) => c.ours.scenarios.includes(p.scenario)) : bodies
    for (let k = 0; k < al.people; k++) {
      n++
      const first = pickOne(r, pool.length ? pool : bodies)
      const answers = repair(drawAnswers(r, c, first), c.type, r)
      // The body must agree with the age and gender answers; least used first, then a seeded pick.
      const [lo, hi] = AGE_RANGE[answers.O001]
      const fit = (ps: PersonaV4[]) => ps.filter((p) => p.age >= lo && p.age <= hi && SEX_TO_ANSWER[p.sex] === answers.O002)
      const prof = new Set((TYPE_PROFILES[c.type] ?? []).map(([q]) => q))
      const loose = (ps: PersonaV4[]) => ps.filter((p) => (!prof.has('O001') || (p.age >= lo && p.age <= hi)) && (!prof.has('O002') || SEX_TO_ANSWER[p.sex] === answers.O002))
      const cands = [fit(pool), fit(bodies), loose(pool), loose(bodies)].find((x) => x.length) ?? bodies
      const least = Math.min(...cands.map((p) => used.get(p.id) ?? 0))
      const fresh = cands.filter((p) => (used.get(p.id) ?? 0) === least)
      const body = fresh.includes(first) ? first : pickOne(r, fresh)
      used.set(body.id, (used.get(body.id) ?? 0) + 1)
      // No body of that age and gender: the answers follow the body (never the type's own profile).
      if (!prof.has('O001')) answers.O001 = ageOption(body.age)
      if (!prof.has('O002')) answers.O002 = SEX_TO_ANSWER[body.sex]
      repair(answers, c.type, r)
      const id = ids.get(body.id)!
      const focus = new Set<IdentityKey>(c.ours.identity)
      const identity = IDENTITY_DIMENSIONS.map((d) => {
        const dim = id.dims[d.key]
        if (d.key === 'outcomes') return { ...dim, value: primary.title, detail: `StateFlip ${primary.id} (${primary.areaLabel}), from the cluster${primary.how === 'fallback' ? ', fallback' : ''}.` }
        return focus.has(d.key) ? { ...dim, detail: `${dim.detail} · Cluster focus: ${c.type.toLowerCase()} (${c.name})` } : dim
      })
      const sheetId = c.ids[k % c.ids.length]
      const myStates = states.length <= 3 ? states : [0, 1, 2].map((j) => states[(k + j * 3) % states.length]).filter((s, i, xs) => xs.indexOf(s) === i)
      const bought = answers.O009 === 'Yes'
      out.push({
        id: `P5-${String(n).padStart(4, '0')}`,
        set: 'v5',
        name: body.name,
        cluster: { name: c.name, sheetId, ids: [...c.ids], segment: c.segment, type: c.type, description: c.description },
        baseId: body.id,
        age: body.age,
        country: body.country,
        attributes: attributesOf(answers, c, body, r),
        answers: { ...answers },
        placedType: placeType(answers),
        states: myStates,
        statesFrom: c.states.length ? 'his' : 'ours',
        identity,
        archetype: id.archetype,
        mindspace: id.mindspace,
        primary,
        secondary,
        buyer: { business: c.ours.business, income: body.income, priceSensitivity: priceSensitivity(body.income, bought), aiAttitude: body.aiAttitude, readsEnglish: body.readsEnglish },
        story: `${body.name.split(' ')[0]}, ${body.age}, ${body.country}: one of the "${c.name}" (${c.description.replace(/\.$/, '').toLowerCase()}). Right now ${body.name.split(' ')[0]} ${SCENARIOS[body.scenario].story}.`,
        provenance: {
          cluster: 'his',
          body: 'computed',
          attributes: 'computed',
          answers: 'computed',
          states: c.states.length ? 'his' : 'ours',
          identity: 'computed',
          mindspace: 'computed',
          primary: primary.how === 'keyword' ? 'computed' : 'ours',
          secondary: secondary?.how === 'fallback' ? 'ours' : 'computed',
          buyer: 'computed',
        },
      })
    }
  })
  if (seed === SEED_V5) CACHE = out
  return out
}

/* ---------------------------------------------------------------- Summary */

const tally = <T,>(xs: T[], f: (x: T) => string) => {
  const m = new Map<string, number>()
  for (const x of xs) m.set(f(x), (m.get(f(x)) ?? 0) + 1)
  return m
}

/** Required fields: none may be empty. */
export function emptyFields(p: PersonaV5): string[] {
  const out: string[] = []
  if (!p.name) out.push('name')
  if (!p.cluster.name || !p.cluster.segment || !p.cluster.type || !p.cluster.sheetId) out.push('cluster')
  if (!p.attributes.length || p.attributes.some((a) => !a.value)) out.push('attributes')
  if (QUESTIONS.some((q) => !p.answers[q.id])) out.push('answers')
  if (!p.states.length) out.push('states')
  if (p.identity.length !== 12 || p.identity.some((d) => !d.value)) out.push('identity')
  if (!p.mindspace.wellness || !p.mindspace.business) out.push('mindspace')
  if (!p.primary?.id) out.push('primary')
  if (!p.buyer.business || !p.buyer.priceSensitivity) out.push('buyer')
  return out
}

/** The like-for-like metrics, the same six for v4 and v5. */
export interface SetMetrics {
  count: number
  groups: { label: string; covered: number; of: number }
  flips: number
  segment: Map<string, number> | null
  business: Map<string, number> | null
  /** Share of each person's fields that are his data (v5 provenance "his"); v4 has none of his. */
  hisShare: number
  oursShare: number
}

export function metricsV5(): SetMetrics {
  const ps = generatePersonasV5()
  const fields = ps.flatMap((p) => Object.values(p.provenance))
  return {
    count: ps.length,
    groups: { label: 'his clusters', covered: new Set(ps.map((p) => p.cluster.name)).size, of: audienceClusters().length },
    flips: new Set(ps.map((p) => p.primary.id)).size,
    segment: tally(ps, (p) => p.cluster.segment),
    business: tally(ps, (p) => p.buyer.business),
    hisShare: fields.filter((f) => f === 'his').length / fields.length,
    oursShare: fields.filter((f) => f === 'ours').length / fields.length,
  }
}

export function metricsV4(): SetMetrics {
  const ps = generatePersonasV4()
  const ids = identitiesV4()
  return {
    count: ps.length,
    groups: { label: 'our life situations', covered: new Set(ps.map((p) => p.scenario)).size, of: Object.keys(SCENARIOS).length },
    flips: new Set(ps.map((p) => ids.get(p.id)!.flip)).size,
    segment: null,
    business: null,
    hisShare: 0,
    // v4 is our generator on cited figures: every field is ours or computed, none his.
    oursShare: 1,
  }
}

export function summaryV5() {
  const ps = generatePersonasV5()
  const al = allocation()
  return {
    people: ps.length,
    clusters: al.length,
    covered: al.filter((a) => a.people > 0).length,
    capped: al.filter((a) => a.people === CLUSTER_CAP).length,
    atFloor: al.filter((a) => a.people === CLUSTER_MIN).length,
    hisStates: new Set(ps.filter((p) => p.statesFrom === 'his').map((p) => p.cluster.name)).size,
    oursStates: new Set(ps.filter((p) => p.statesFrom === 'ours').map((p) => p.cluster.name)).size,
    fallback: ps.filter((p) => p.primary.how === 'fallback').length,
    fallbackClusters: new Set(ps.filter((p) => p.primary.how === 'fallback').map((p) => p.cluster.name)).size,
    bySegment: SEGMENT_ORDER.map((s) => [s, ps.filter((p) => p.cluster.segment === s).length] as const),
    byArea: tally(ps, (p) => p.primary.area),
    bodies: new Set(ps.map((p) => p.baseId)).size,
    variants: al.filter((a) => a.cluster.ids.length > 1).length,
    roundTrip: ps.filter((p) => p.placedType === p.cluster.type).length,
  }
}
