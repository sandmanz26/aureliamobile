import { predictSequence } from '../../../brain/analysis'
import { WeightBook, mean, rank, type Weight } from '../../../brain/akpWeights'
import { momentScore } from '../../../brain/goalScore'
import { engagementsOf } from './predictionLoop'
import type { Chapter, Persona } from './simulation'

/**
 * Simulation Board (U308, J414): the pipelined evaluation loop, one chapter at a time.
 *
 *   predict (analysis.ts) → act (the chapter is built and offered) → score (goalScore.ts, against the forecast)
 *   → update the weights (akpWeights.ts: every AKP in the chapter, every agent per moment it asked for)
 *   → the next choice reads the updated weights.
 *
 * This file is shared by the generator (docs/simulation/board/series-b/iteration1/simulate.mjs loads it to run the
 * learned-weights variant, where the next choice really reads the weights) and by the board (to rank the AKPs and
 * agents of any run). It reads only what the brain could observe; never a roll, a trait or the assumed
 * responsiveness. Pure; tested in learningLoop.test.ts.
 */

type Run = Pick<Persona, 'id' | 'chapters'>

export interface ChapterCredit {
  ch: number
  /** Sum of the goal-score points of the chapter's moments. */
  points: number
  moments: number
  lead: { id: string; name: string } | null
  /** Every AKP in the chapter's build (lead, voice, music, image, tweaks, experiments tried); the sleep chapter-1 graph is left out. */
  akps: { id: string; name: string }[]
  /** Each moment's agent with its points. */
  agents: { name: string; points: number }[]
}

const r2 = (x: number) => Math.round(x * 100) / 100

export function akpsOfChapter(c: Chapter): { id: string; name: string }[] {
  const out = new Map<string, string>()
  for (const k of c.akps) if (k.id && k.src !== 'ch1graph') out.set(k.id, k.name)
  for (const e of c.log) for (const t of e.trial ?? []) out.set(t.id, t.name)
  return [...out].map(([id, name]) => ({ id, name }))
}

/** The scored moments of chapter `ch`, predicted from that person's history before it only. */
export function chapterCredit(p: Run, ch: number): ChapterCredit {
  const c = p.chapters.find((x) => x.n === ch)
  if (!c) throw new Error(`no chapter ${ch} for ${p.id}`)
  const preds = predictSequence(engagementsOf({ id: p.id, chapters: p.chapters.filter((x) => x.n <= ch) } as Persona)).filter((x) => x.chapter === ch)
  const pts = preds.map((x) => ({ name: x.agent, points: momentScore(x).points }))
  const lead = c.akps.find((k) => k.src === 'lead' && k.id)
  return { ch, points: r2(pts.reduce((s, x) => s + x.points, 0)), moments: pts.length, lead: lead ? { id: lead.id, name: lead.name } : null, akps: akpsOfChapter(c), agents: pts }
}

export interface TraceStep { step: number; person: string; ch: number; points: number; moved: number; top: string[] }

/** The weights the loop has learned so far, and a trace of every step (for velocity and the charts). */
export class Learner {
  readonly akps = new WeightBook('akp')
  readonly agents = new WeightBook('agent')
  readonly trace: TraceStep[] = []

  /** Score one finished chapter and update every AKP in it and every agent that asked something in it. */
  learn(p: Run, ch: number): ChapterCredit {
    const credit = chapterCredit(p, ch)
    if (!credit.moments) return credit
    let moved = 0
    for (const k of credit.akps) {
      const before = this.akps.has(k.id) ? mean(this.akps.get(k.id)) : 0.5
      moved += Math.abs(mean(this.akps.update(k.id, k.name, credit.points)) - before)
    }
    for (const a of credit.agents) this.agents.update(a.name, a.name, a.points)
    this.trace.push({ step: this.trace.length + 1, person: p.id, ch, points: credit.points, moved: Math.round((moved / Math.max(1, credit.akps.length)) * 10000) / 10000, top: topIds(this.akps.all()) })
    return credit
  }
}

/** The top 3 AKPs with at least two updates (fewer is not yet a rank). */
export const topIds = (ws: Weight[], k = 3) => rank(ws.filter((w) => w.n >= 2)).slice(0, k).map((w) => w.id)

/** Learn over a whole run: people in list order, chapters in order (in real use people overlap; here they queue). */
export function learnRun(personas: Run[]): Learner {
  const L = new Learner()
  for (const p of personas) for (const c of p.chapters) L.learn(p, c.n)
  return L
}

/* ------------------------------------------------------------ the assumed responsiveness (variant only) */

/**
 * ASSUMPTION, used only by the learned-weights variant and its control, hidden from the brain: in the committed run a
 * persona's reaction does not depend on which AKP leads the chapter (no rule reads it), so a variant that chooses AKPs
 * could not differ. To give the learning something to find, each person reacts to each lead AKP with a fixed number
 * r in −1…+1 = half shared by everyone (the AKP) and half their own. It adds RESP_MOOD × r to the mood lift of a
 * chapter that AKP leads and RESP_PLAY × r to the chance of playing the next chapter. The numbers are ours: the
 * learning can only re-find them, so they show that the machine works, not that any practice helps anyone.
 */
export const RESP_MOOD = 1.5
export const RESP_PLAY = 0.08
export const RESP_SHARED = 0.5

/** r in −1…+1 from two uniform numbers in [0, 1): the AKP's shared part and the person's own part. */
export const responsiveness = (uShared: number, uOwn: number) => Math.round((RESP_SHARED * (2 * uShared - 1) + (1 - RESP_SHARED) * (2 * uOwn - 1)) * 1000) / 1000
