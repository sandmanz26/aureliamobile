import { predictSequence } from '../../../brain/analysis'
import { WeightBook, mean, rank, type Weight } from '../../../brain/akpWeights'
import { momentScore } from '../../../brain/goalScore'
import { engagementsOf } from './predictionLoop'
import type { Chapter, Persona } from './simulation'

/**
 * Simulation Board (U308, J414): the pipelined evaluation loop, one chapter at a time.
 *
 *   predict (analysis.ts) → act (the chapter is built and offered) → score (goalScore.ts, against the forecast)
 *   → update the weights (akpWeights.ts: the lead AKP by the credit rule below, every agent per moment it asked for)
 *   → the next choice reads the updated weights.
 *
 * Credit rule (U309, J415; the product owner): by default a chapter's score is no longer split equally over every AKP in
 * it. The LEAD AKP alone is credited, and only with the outcomes that follow it and that a practice can plausibly
 * move: the mood change on the check-in after it (against the forecast) and whether the next chapter is played
 * (against the forecast). Supporting AKPs (voice, music, image, tweaks, experiments) get a small labelled share
 * (SUPPORT_SHARE). Replies, taps and change-sheet moments no longer feed AKP weights (agents still learn from them).
 * The old rule stays available as 'equal-split' so the board can show before and after; nothing else changed.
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

/** How a scored chapter's points reach the AKP weights. */
export type CreditRule = 'lead-only' | 'equal-split'
export const DEFAULT_CREDIT: CreditRule = 'lead-only'
/** ASSUMPTION (set before looking, not tuned): a supporting AKP gets a quarter of the lead's credit. */
export const SUPPORT_SHARE = 0.25
export const CREDIT_LABEL: Record<CreditRule, string> = {
  'lead-only': 'Lead AKP only: mood change after it + next chapter played (supporting AKPs × 0.25)',
  'equal-split': 'Equal split: the chapter’s whole ± score to every AKP in it (U308)',
}

/** One credit given to one AKP in one learning step (lead-only rule). */
export interface CreditEvent { id: string; name: string; points: number; part: 'mood' | 'next-play'; role: 'lead' | 'support'; ch: number }

/**
 * The lead-only credit of chapter `ch`: the mood part of its own check-in goes to its lead (if played and rated), and
 * the engagement part of its play moment goes to the lead of the last chapter played before it (whether the person
 * came back for this one). Supporting AKPs of the same chapter get SUPPORT_SHARE of the same points.
 */
export function leadCredit(p: Run, ch: number): CreditEvent[] {
  const c = p.chapters.find((x) => x.n === ch)
  if (!c) throw new Error(`no chapter ${ch} for ${p.id}`)
  const preds = predictSequence(engagementsOf({ id: p.id, chapters: p.chapters.filter((x) => x.n <= ch) } as Persona)).filter((x) => x.chapter === ch)
  const out: CreditEvent[] = []
  const give = (chap: Chapter, points: number, part: CreditEvent['part']) => {
    const lead = chap.akps.find((k) => k.src === 'lead' && k.id)
    if (!lead) return
    out.push({ id: lead.id, name: lead.name, points: r2(points), part, role: 'lead', ch: chap.n })
    for (const k of akpsOfChapter(chap)) if (k.id !== lead.id) out.push({ id: k.id, name: k.name, points: r2(points * SUPPORT_SHARE), part, role: 'support', ch: chap.n })
  }
  const play = preds.find((x) => x.kind === 'play')
  const prev = [...p.chapters].filter((x) => x.n < ch && x.play.ok).at(-1)
  if (play && prev) give(prev, momentScore(play).parts.engagement, 'next-play')
  const ck = preds.find((x) => x.kind === 'checkin' && x.moodDelta != null)
  if (ck && c.play.ok) give(c, momentScore(ck).parts.mood, 'mood')
  return out
}

export interface TraceStep { step: number; person: string; ch: number; points: number; moved: number; top: string[] }

/** The weights the loop has learned so far, and a trace of every step (for velocity and the charts). */
export class Learner {
  readonly akps = new WeightBook('akp')
  readonly agents = new WeightBook('agent')
  readonly trace: TraceStep[] = []
  readonly rule: CreditRule
  constructor(rule: CreditRule = DEFAULT_CREDIT) { this.rule = rule }

  /**
   * Score one finished chapter: update the AKPs by the credit rule and every agent that asked something in it.
   * 'lead-only' (default): the lead AKP with the outcomes that follow it (leadCredit); 'equal-split' (U308): every AKP in
   * the chapter with the chapter's whole score.
   */
  learn(p: Run, ch: number): ChapterCredit {
    const credit = chapterCredit(p, ch)
    if (!credit.moments) return credit
    const events = this.rule === 'equal-split'
      ? credit.akps.map((k) => ({ id: k.id, name: k.name, points: credit.points }))
      : leadCredit(p, ch)
    let moved = 0
    for (const k of events) {
      const before = this.akps.has(k.id) ? mean(this.akps.get(k.id)) : 0.5
      moved += Math.abs(mean(this.akps.update(k.id, k.name, k.points)) - before)
    }
    for (const a of credit.agents) this.agents.update(a.name, a.name, a.points)
    this.trace.push({ step: this.trace.length + 1, person: p.id, ch, points: credit.points, moved: Math.round((moved / Math.max(1, events.length)) * 10000) / 10000, top: topIds(this.akps.all()) })
    return credit
  }
}

/** The top 3 AKPs with at least two updates (fewer is not yet a rank). */
export const topIds = (ws: Weight[], k = 3) => rank(ws.filter((w) => w.n >= 2)).slice(0, k).map((w) => w.id)

/** Learn over a whole run: people in list order, chapters in order (in real use people overlap; here they queue). */
export function learnRun(personas: Run[], rule: CreditRule = DEFAULT_CREDIT): Learner {
  const L = new Learner(rule)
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
