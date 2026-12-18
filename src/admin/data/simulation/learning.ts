import { overChapters, predictSequence, score, type Prediction } from '../../../brain/analysis'
import { band, mean, rank, sd, trend, type Weight } from '../../../brain/akpWeights'
import { goalLine, momentScore } from '../../../brain/goalScore'
import { density, settledAt, settling, slope } from '../../../brain/metrics'
import { LINKS, node, type HealingLink } from '../healingMap'
import { learnRun, type TraceStep } from './learningLoop'
import { engagementsOf } from './predictionLoop'
import { BAD_OF, BLOCK_OF_LEAD, BLOCK_OF_TWEAK, GOOD_OF, personaCosts } from './sessionScore'
import type { Chapter, Goal, Outcome, Persona, SimData } from './simulation'

/**
 * Simulation Board (U308, J414): the learned-weights variant against its control, velocity and density, the ranking
 * of AKPs and agents, and the causal network. Reads the committed run (seriesB-iteration1.json) and the variant file
 * the generator wrote (seriesB-iteration1-variant.json); changes neither. Pure; tested in learning.test.ts.
 */

/* ------------------------------------------------------------ the variant file */

export interface ChoiceRecord { cands: { id: string; name: string; weight: number; sd: number; draw: number }[]; pick: string | null; playbook: string | null; explored?: boolean; rule: string }
export type LabChapter = Pick<Chapter, 'n' | 'brain' | 'steered' | 'akps' | 'log' | 'play' | 'steer'> & { choice?: ChoiceRecord }
export interface LabPersona { id: string; name: string; flip: Goal; plan: { key: string; flipChapter: number }; end: Persona['end']; chapters: LabChapter[] }
export interface WeightRow { id: string; name: string; a: number; b: number; n: number; points: number; history: number[] }
export interface Arm { label: string; personas: LabPersona[]; weights: { akps: WeightRow[]; agents: WeightRow[] }; trace: TraceStep[] }
export interface VariantFile {
  generated: string
  assumption: { RESP_MOOD: number; RESP_PLAY: number; RESP_SHARED: number; note: string; table: Record<string, Record<string, number>> }
  nullCheck: { same: number; of: number; leadsChanged: number; note: string }
  control: Arm
  variant: Arm
}

export const loadVariant = () => import('./seriesB-iteration1-variant.json?raw').then((m) => JSON.parse(m.default) as VariantFile)

export const toWeights = (rows: WeightRow[], kind: Weight['kind']): Weight[] => rows.map((r) => ({ ...r, kind }))

/* ------------------------------------------------------------ one run, measured */

/** What the board measures on any run: the committed one, the control or the variant. */
export interface RunLike { personas: (Pick<Persona, 'id' | 'name' | 'end'> & { chapters: LabChapter[] | Chapter[] })[]; trace: TraceStep[] }

export interface PersonStats {
  id: string
  name: string
  outcome: Outcome
  ch: number
  goal: number
  /** Goal velocity: slope of the running goal score per chapter. */
  velocity: number
  uplift: number
  interactions: number
  usd: number
  perInteraction: number | null
  perDollar: number | null
}

export interface RunStats {
  outcomes: Record<Outcome, number>
  chapters: number
  played: number
  goal: number
  uplift: number
  interactions: number
  usd: number
  brier: number
  density: { perInteraction: number | null; perDollar: number | null }
  /** Goal velocity (mean over people with 3+ chapters), accuracy velocity (Brier removed per 10 chapters), weights. */
  velocity: { goal: number; accuracy: number; weights: { early: number; late: number }; settled: number; steps: number }
  /** Brier per 5-chapter band, for the small chart. */
  bands: { from: number; brier: number; n: number }[]
  /** Weight movement per learning step, for the small chart. */
  moves: number[]
  people: PersonStats[]
}

const r2 = (x: number) => Math.round(x * 100) / 100
const r3 = (x: number) => Math.round(x * 1000) / 1000
const asPersona = (p: RunLike['personas'][number]) => p as unknown as Persona

const upliftOf = (cs: (LabChapter | Chapter)[]) => cs.reduce((s, c) => {
  const ck = c.log.find((e) => e.ui === 'rating' && e.checkin && !e.reply?.rule.startsWith('merged'))?.checkin
  return s + (c.play.ok && ck ? ck.after - ck.before : 0)
}, 0)

export function runStats(run: RunLike): RunStats {
  const all: Prediction[] = []
  const people = run.personas.map((p) => {
    const preds = predictSequence(engagementsOf(asPersona(p)))
    all.push(...preds)
    const line = goalLine(preds)
    const usd = personaCosts(asPersona(p)).reduce((s, c) => s + c.usd, 0)
    const uplift = upliftOf(p.chapters)
    const dn = density(uplift, preds.length, usd)
    return {
      id: p.id, name: p.name, outcome: p.end.outcome, ch: p.end.ch,
      goal: line.at(-1) ?? 0,
      velocity: p.chapters.length >= 3 ? slope(preds.map((x, i) => [x.chapter, line[i]])) : 0,
      uplift, interactions: preds.length, usd: r2(usd), ...dn,
    }
  })
  const outcomes: Record<Outcome, number> = { flip: 0, care: 0, drop: 0 }
  for (const p of run.personas) outcomes[p.end.outcome]++
  const goal = r2(all.reduce((s, x) => s + momentScore(x).points, 0))
  const uplift = people.reduce((s, p) => s + p.uplift, 0)
  const usd = r2(people.reduce((s, p) => s + p.usd, 0))
  const bands = overChapters(all).map((b) => ({ from: b.from, brier: b.s.brier, n: b.s.n }))
  const moves = run.trace.map((t) => t.moved)
  const vel = people.filter((p) => run.personas.find((x) => x.id === p.id)!.chapters.length >= 3)
  return {
    outcomes,
    chapters: run.personas.reduce((s, p) => s + p.chapters.length, 0),
    played: run.personas.reduce((s, p) => s + p.chapters.filter((c) => c.play.ok).length, 0),
    goal, uplift, interactions: all.length, usd, brier: score(all).brier,
    density: density(uplift, all.length, usd),
    velocity: {
      goal: vel.length ? r3(vel.reduce((s, p) => s + p.velocity, 0) / vel.length) : 0,
      accuracy: r3(-10 * slope(bands.filter((b) => b.n >= 5).map((b) => [b.from + 2, b.brier]))),
      weights: settling(moves),
      settled: settledAt(run.trace.map((t) => t.top)),
      steps: run.trace.length,
    },
    bands, moves, people,
  }
}

/** The committed run as a RunLike: its own chapters and the trace of learning over it (nothing reads the weights). */
export function committedRun(d: SimData): RunLike & { learnt: ReturnType<typeof learnRun> } {
  const learnt = learnRun(d.personas)
  return { personas: d.personas, trace: learnt.trace, learnt }
}

/* ------------------------------------------------------------ did the choices find the better practices? */

export interface PickStats {
  /** Chapters where there was more than one lead AKP to choose from. */
  choices: number
  /** Picks that were not the highest-weight candidate (the exploration). */
  explored: number
  /** Picks different from the playbook's lead. */
  differ: number
  /** Mean assumed responsiveness of the picked lead, of the best candidate, and of a random pick (mean of candidates). */
  chosen: number
  best: number
  random: number
  /** Share of picks that were the best candidate, and what random picking would give. */
  topShare: number
  randomTopShare: number
}

/** Uses the hidden assumption table, which the brain never reads: only the board looks, to grade the choices. */
export function pickStats(arm: Arm, table: VariantFile['assumption']['table']): PickStats {
  let choices = 0, explored = 0, differ = 0, chosen = 0, best = 0, random = 0, top = 0, rtop = 0
  for (const p of arm.personas) for (const c of p.chapters) {
    const x = c.choice
    if (!x || x.cands.length < 2 || !x.pick) continue
    const rs = x.cands.map((k) => table[p.id]?.[k.id] ?? 0)
    const r = table[p.id]?.[x.pick] ?? 0
    choices++
    if (x.explored) explored++
    if (x.pick !== x.playbook) differ++
    chosen += r
    best += Math.max(...rs)
    random += rs.reduce((a, b) => a + b, 0) / rs.length
    if (r === Math.max(...rs)) top++
    rtop += 1 / rs.length
  }
  const m = (v: number) => (choices ? r3(v / choices) : 0)
  return { choices, explored, differ, chosen: m(chosen), best: m(best), random: m(random), topShare: m(top), randomTopShare: m(rtop) }
}

/** Mean assumed responsiveness of the lead AKP over every chapter of a run (control and variant alike). */
export function meanLeadResponse(arm: Arm, table: VariantFile['assumption']['table']): number {
  const rs = arm.personas.flatMap((p) => p.chapters.map((c) => table[p.id]?.[c.akps.find((k) => k.src === 'lead')?.id ?? ''] ?? 0))
  return rs.length ? r3(rs.reduce((a, b) => a + b, 0) / rs.length) : 0
}

/* ------------------------------------------------------------ the ranking table */

export interface RankRow { rank: number; id: string; name: string; weight: number; sd: number; band: [number, number]; n: number; trend: number; points: number; history: number[] }

export function rankRows(ws: Weight[], minN = 1): RankRow[] {
  return rank(ws.filter((w) => w.n >= minN)).map((w, i) => ({ rank: i + 1, id: w.id, name: w.name, weight: mean(w), sd: sd(w), band: band(w), n: w.n, trend: trend(w), points: r2(w.points), history: w.history }))
}

/* ------------------------------------------------------------ the causal network */

export type NetCol = 0 | 1 | 2 | 3
export interface NetNode { id: string; label: string; col: NetCol; weight?: number; n?: number; chapters?: number }
export interface NetEdge { from: string; to: string; /** −1…+1: (weight − 0.5) × 2; null on a Wellness Map link. */ strength: number | null; provenance?: HealingLink['provenance'] | 'none' }
export interface Network { nodes: NetNode[]; edges: NetEdge[] }

const lower = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.toLowerCase(), v]))
const LEAD_BLOCK = lower(BLOCK_OF_LEAD)
const TWEAK_BLOCK = lower(BLOCK_OF_TWEAK)
export const NO_BLOCK = 'not-on-map'

/**
 * AKPs → building blocks → states, built on the per-persona Wellness Map (sessionScore.ts sessionMap's mapping): bad
 * state of each person's goal → the lead AKPs and tweaks their played chapters used → the building block each maps to →
 * the good states the Wellness Map links that block to. Edge strength = the AKP's learned weight. Association in the
 * simulation, not proven cause.
 */
export function causalNetwork(personas: RunLike['personas'], weights: Weight[], only?: string): Network {
  const W = new Map(weights.map((w) => [w.id, w]))
  const nodes = new Map<string, NetNode>()
  const edges = new Map<string, NetEdge>()
  const strength = (id: string) => { const w = W.get(id); return w ? r2((mean(w) - 0.5) * 2) : 0 }
  const addNode = (n: NetNode) => { const x = nodes.get(n.id); if (x) x.chapters = (x.chapters ?? 0) + (n.chapters ?? 0); else nodes.set(n.id, { ...n }) }
  const addEdge = (e: NetEdge) => { const k = `${e.from}>${e.to}`; if (!edges.has(k)) edges.set(k, e) }
  for (const p of personas) {
    if (only && p.id !== only) continue
    const flip = (p as { flip?: Goal }).flip
    if (!flip) continue
    const bad = node(BAD_OF[flip])!
    addNode({ id: bad.id, label: bad.label, col: 0 })
    const goods = [GOOD_OF[flip]]
    const seen = new Set<string>()
    for (const c of p.chapters) {
      if (!c.play.ok) continue
      const lead = c.akps.find((k) => k.src === 'lead' && k.id)
      const used: { id: string; name: string; block: string | undefined }[] = []
      if (lead) used.push({ id: lead.id, name: lead.name, block: LEAD_BLOCK[lead.name.toLowerCase()] })
      for (const e of c.log) if (e.swap) used.push({ id: e.swap.id, name: e.swap.name, block: TWEAK_BLOCK[e.swap.name.toLowerCase()] })
      for (const u of used) {
        const w = W.get(u.id)
        addNode({ id: u.id, label: u.name, col: 1, weight: w ? mean(w) : 0.5, n: w?.n ?? 0, chapters: 1 })
        if (!seen.has(u.id)) { seen.add(u.id); addEdge({ from: bad.id, to: u.id, strength: strength(u.id) }) }
        const b = u.block && node(u.block)
        if (b) {
          addNode({ id: b.id, label: b.label, col: 2 })
          addEdge({ from: u.id, to: b.id, strength: strength(u.id) })
          for (const l of LINKS) if (l.from === b.id && node(l.to)?.ring === 'good' && !goods.includes(l.to) && goods.length < 3) goods.push(l.to)
        } else {
          addNode({ id: NO_BLOCK, label: 'Not on the Wellness Map', col: 2 })
          addEdge({ from: u.id, to: NO_BLOCK, strength: strength(u.id), provenance: 'none' })
        }
      }
    }
    for (const g of goods) addNode({ id: g, label: node(g)!.label, col: 3 })
  }
  for (const b of [...nodes.values()].filter((n) => n.col === 2 && n.id !== NO_BLOCK)) {
    for (const g of [...nodes.values()].filter((n) => n.col === 3)) {
      const l = LINKS.find((x) => x.from === b.id && x.to === g.id)
      if (l) addEdge({ from: b.id, to: g.id, strength: null, provenance: l.provenance })
    }
  }
  return { nodes: [...nodes.values()].sort((a, b) => a.col - b.col || (b.weight ?? 0) - (a.weight ?? 0) || a.label.localeCompare(b.label)), edges: [...edges.values()] }
}
