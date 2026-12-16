// Which Progress? (U284.) The business owner: "explore various tests on this
// matter using our personas, and let Claude explore many different solutions,
// with the goal to keep it simple as Claude itself, Apple simplicity, ChatGPT
// Health." Five first screens, read by the 1,000 people of persona set v4.
//
// What this is: a rule of thumb applied evenly, to compare sketches before
// building one. What it is not: evidence that people like it. Every weight is
// OURS. Because of that the result is only used if it survives having every
// weight moved at random (`robustness`). Pure and deterministic.

import { generatePersonasV4, type PersonaV4 } from './personasV4'

export type ConceptId = 'dashboard' | 'trends' | 'chat' | 'orb' | 'story' | 'answer'

export interface Concept {
  id: ConceptId
  name: string
  like: string
  what: string
  /** Visible words and separate blocks on the whole first screen. */
  words: number
  blocks: number
  /** 0–1: can you see why it says so; is there one tap to do something; can you ask; can you go deeper. */
  evidence: number
  action: number
  ask: number
  depth: number
  /** Shows figures to measure yourself by. */
  figures: number
}

export const CONCEPTS: readonly Concept[] = [
  { id: 'dashboard', name: 'Everything on one page', like: 'v13 today', what: 'Graph, three insights, four numbers, tonight, ask.', words: 190, blocks: 6, evidence: 1, action: 0.6, ask: 0.5, depth: 1, figures: 1 },
  { id: 'trends', name: 'Trend rows', like: 'ChatGPT Health', what: 'Four rows with a figure and a small line, then a message bar.', words: 60, blocks: 3, evidence: 0.8, action: 0.1, ask: 1, depth: 0.8, figures: 1 },
  { id: 'chat', name: 'Only a conversation', like: 'Claude', what: 'Aurelia greets you and waits for a question.', words: 22, blocks: 2, evidence: 0.1, action: 0.2, ask: 1, depth: 0.4, figures: 0 },
  { id: 'orb', name: 'One calm picture', like: 'Apple Breathe', what: 'A shape that is brighter when you are doing better.', words: 8, blocks: 1, evidence: 0.2, action: 0.2, ask: 0, depth: 0.1, figures: 0 },
  { id: 'story', name: 'A story to swipe', like: 'Year in review', what: 'Five full-screen cards about your month.', words: 75, blocks: 5, evidence: 0.5, action: 0.3, ask: 0, depth: 0.3, figures: 0.4 },
]

/**
 * What v14 builds: a hybrid drawn AFTER comparing the five. It is kept out of
 * the comparison on purpose: it was made from what scored, so of course it
 * would win. `ablation` asks the useful question instead, which part earns its
 * place.
 */
export const HYBRID: Concept = { id: 'answer', name: 'One answer, one thing to do, then ask', like: 'Apple + Claude', what: 'One sentence over its line, tonight ready to play, ask, and three quiet rows.', words: 48, blocks: 4, evidence: 0.7, action: 1, ask: 1, depth: 0.8, figures: 0 }

export interface Weights {
  action: number
  evidence: number
  ask: number
  depth: number
  figures: number
  overload: number
}

export const WEIGHTS: Weights = { action: 1, evidence: 1, ask: 0.6, depth: 0.5, figures: 0.6, overload: 1.5 }

const BAND: Record<string, number> = { none: 0, mild: 0.33, moderate: 0.66, severe: 1 }
const DOUBT = { enthusiastic: 0, curious: 0.3, skeptical: 0.7, distrustful: 1 } as const
const SLEEP = { good: 0, poor: 0.5, 'very poor': 1 } as const

/** How tired, worried, doubtful and in need someone is, 0–1 each, from fields they already have. */
export function readerOf(p: PersonaV4) {
  return {
    tired: ((5 - p.wellness.energy) / 4 + SLEEP[p.wellness.sleep.band]) / 2,
    worried: BAND[p.wellness.anxiety] ?? 0,
    doubtful: DOUBT[p.aiAttitude],
    need: 1 - p.wellness.score / 100,
    tracks: /none|no wearable/i.test(p.wearable) || !p.wearable ? 0 : 1,
  }
}
export type Reader = ReturnType<typeof readerOf>

/** What the screen asks of you beyond what you have left tonight; 0 = comfortable. */
export const overload = (c: Concept, r: Reader) => Math.max(0, c.words / 120 + c.blocks / 8 - (1.5 - 0.6 * r.tired - 0.3 * r.worried))

export function fit(c: Concept, r: Reader, w: Weights = WEIGHTS): number {
  return (
    w.action * c.action * (0.5 + 0.5 * r.need) +
    w.evidence * c.evidence * (0.3 + 0.7 * r.doubtful) +
    w.ask * c.ask * (1 - 0.5 * r.doubtful) +
    w.depth * c.depth * (0.3 + 0.7 * r.tracks) -
    w.figures * c.figures * r.worried -
    w.overload * overload(c, r)
  )
}

export interface ConceptResult {
  concept: Concept
  /** Share of people for whom this is the best of the five. */
  bestFor: number
  /** Share who would find it more than they have energy for. */
  overloaded: number
  mean: number
}

let READERS: Reader[] | null = null
const readers = () => (READERS ??= generatePersonasV4().map(readerOf))

export function testConcepts(w: Weights = WEIGHTS, people: readonly Reader[] = readers()): ConceptResult[] {
  const wins = new Map<ConceptId, number>()
  for (const r of people) {
    let best = CONCEPTS[0]
    for (const c of CONCEPTS) if (fit(c, r, w) > fit(best, r, w)) best = c
    wins.set(best.id, (wins.get(best.id) ?? 0) + 1)
  }
  return CONCEPTS.map((concept) => ({
    concept,
    bestFor: (wins.get(concept.id) ?? 0) / people.length,
    overloaded: people.filter((r) => overload(concept, r) > 0).length / people.length,
    mean: people.reduce((t, r) => t + fit(concept, r, w), 0) / people.length,
  })).sort((a, b) => b.mean - a.mean)
}

/** How often each concept still comes first when every weight is moved by up to ±75%. */
export function robustness(draws = 300, seed = 283): Record<ConceptId, number> {
  let a = seed
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const sample = readers().filter((_, i) => i % 10 === 0)
  const first = Object.fromEntries(CONCEPTS.map((c) => [c.id, 0])) as Record<ConceptId, number>
  for (let i = 0; i < draws; i++) {
    const w = Object.fromEntries(Object.entries(WEIGHTS).map(([k, v]) => [k, v * (0.25 + 1.5 * rand())])) as unknown as Weights
    first[testConcepts(w, sample)[0].concept.id] += 1 / draws
  }
  return first
}

export interface Ablation {
  without: string
  /** Change in mean fit when this is taken out (or added), as a share of the hybrid's own. */
  change: number
}

/** Take one thing out of the hybrid at a time. The bigger the loss, the more that part is doing. */
export function ablation(): Ablation[] {
  const people = readers()
  const meanOf = (c: Concept) => people.reduce((t, r) => t + fit(c, r), 0) / people.length
  const base = meanOf(HYBRID)
  const cases: [string, Partial<Concept>][] = [
    ['No one-tap action', { action: 0 }],
    ['No line under the sentence', { evidence: 0.1 }],
    ['No place to ask', { ask: 0 }],
    ['No quiet rows to go deeper', { depth: 0.1 }],
    ['Add figures to measure yourself by', { figures: 1 }],
    ['Put everything from v13 on it', { words: 190, blocks: 6 }],
  ]
  return cases.map(([without, change]) => ({ without, change: meanOf({ ...HYBRID, ...change }) / base - 1 })).sort((a, b) => a.change - b.change)
}
