import { goalLine, goalSummary, momentScore, type MomentScore } from '../../../brain/goalScore'
import { emptyKinds, mergeInputs, proposeIdeas, type Idea, type IdeaInput } from '../../../brain/ideas'
import type { Prediction } from '../../../brain/analysis'
import { costPerFlipAt, mediaCostAt, MODEL_MINUTES } from '../chapters'
import { total } from '../costModel'
import { LINKS, node, type HealingLink, type HealingNode } from '../healingMap'
import { kindOf, type LoopResult } from './predictionLoop'
import type { Chapter, Goal, Persona, SimData } from './simulation'

/**
 * Simulation Board (U307, J413): the goal score, the AI cost and the wellness map, per session.
 * Reads the committed iteration and the brain's loop; changes nothing in either.
 */

/** Display helpers: dollars, and a signed number with a real minus. */
export const usd = (x: number) => `$${x.toFixed(2)}`
export const signed = (x: number) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(Math.round(x * 100) / 100)}`

/* ------------------------------------------------------------ goal score per moment */

export interface ScoredMoment extends Prediction { s: MomentScore; running: number }

export function scoredMoments(r: LoopResult, personId: string): ScoredMoment[] {
  const xs = r.loop.filter((x) => x.person === personId)
  const line = goalLine(xs)
  return xs.map((x, i) => ({ ...x, s: momentScore(x), running: line[i] }))
}

export function goalByPerson(d: SimData, r: LoopResult): { id: string; name: string; outcome: Persona['end']['outcome']; line: number[]; score: number; up: number; down: number; n: number }[] {
  return d.personas.map((p) => {
    const xs = r.loop.filter((x) => x.person === p.id)
    return { id: p.id, name: p.name, outcome: p.end.outcome, line: goalLine(xs), ...goalSummary(xs) }
  })
}

/* ------------------------------------------------------------ AI cost per chapter */

/**
 * The cost model's price, reused (no new prices): chapters.ts mediaCostAt(minutes), Balanced preset, stage 1, at the
 * chapter's own length. ASSUMPTIONS (labelled): a chapter is built once when it is offered, played or not (the board's
 * build events), and a swap tweak rebuilds it once more. Chat turns are not priced: the cost model has no price for them.
 */
export const chapterPrice = (minutes: number) => total(mediaCostAt(minutes))
export const MODEL_PER_CHAPTER = chapterPrice(MODEL_MINUTES)
export const MODEL_PER_FLIP = costPerFlipAt(MODEL_PER_CHAPTER)

export interface ChapterCost { ch: number; minutes: number; builds: number; usd: number; played: boolean }

export function chapterCost(c: Chapter): ChapterCost {
  const rebuilds = c.log.filter((e) => e.ui === 'change' && e.swap).length
  // J431 (Iteration 5th): a way back builds a shorter version of the chapter; each length built is priced.
  if (c.play.built) return { ch: c.n, minutes: c.play.minutes, builds: c.play.built.length + rebuilds, usd: c.play.built.reduce((t, m) => t + chapterPrice(m), 0) + rebuilds * chapterPrice(c.play.built[0]), played: c.play.ok }
  const builds = 1 + rebuilds
  return { ch: c.n, minutes: c.play.minutes, builds, usd: builds * chapterPrice(c.play.minutes), played: c.play.ok }
}

export const personaCosts = (p: Persona) => p.chapters.map(chapterCost)

export interface CostSummary {
  rows: { id: string; name: string; usd: number; chapters: number; played: number; flip: boolean }[]
  total: number
  flips: number
  perFlip: number | null
  perChapter: number
  perPlayed: number
  chapters: number
}

export function costSummary(d: SimData): CostSummary {
  const rows = d.personas.map((p) => {
    const cs = personaCosts(p)
    return { id: p.id, name: p.name, usd: cs.reduce((s, c) => s + c.usd, 0), chapters: cs.length, played: cs.filter((c) => c.played).length, flip: p.end.outcome === 'flip' }
  })
  const sum = rows.reduce((s, r) => s + r.usd, 0)
  const chapters = rows.reduce((s, r) => s + r.chapters, 0)
  const played = rows.reduce((s, r) => s + r.played, 0)
  const flips = rows.filter((r) => r.flip).length
  return { rows, total: sum, flips, perFlip: flips ? sum / flips : null, perChapter: chapters ? sum / chapters : 0, perPlayed: played ? sum / played : 0, chapters }
}

/** Cost so far, up to and including chapter `ch` of this person. */
export const costUpTo = (p: Persona, ch: number) => personaCosts(p).filter((c) => c.ch <= ch).reduce((s, c) => s + c.usd, 0)

/* ------------------------------------------------------------ wellness map per session */

/**
 * Our mapping (labelled on the board) from what a chapter contains to the Wellness Map's nodes (healingMap.ts):
 * the bad state of the goal, the building block each lead practice or tweak is closest to, and the good state.
 */
export const BAD_OF: Record<Goal, string> = { sleep: 'poor-sleep', stress: 'stress', anxiety: 'racing-mind', 'low-mood': 'low-mood' }
export const GOOD_OF: Record<Goal, string> = { sleep: 'deep-sleep', stress: 'calm', anxiety: 'calm', 'low-mood': 'lighter-mood' }
export const TRIGGER_BAD: Record<string, string> = { 'body-tension': 'wired-body', withdrawal: 'lonely', 'racing-mind': 'racing-mind' }
export const BLOCK_OF_LEAD: Record<string, string> = {
  'Breathing techniques': 'longer-exhale', Calmness: 'steady-pulse', 'Grounding and centering': 'body-scan', 'Physical grounding ritual': 'body-scan',
  'Gratitude practices': 'gratitude', 'Joyful vitality': 'warm-light', 'Reflective journaling': 'gentle-noting', 'Self-Compassion': 'kind-words', 'Three good things': 'gratitude',
  'Breath Synchronization': 'slow-breath', 'Mind-Body Synchronization': 'body-scan', 'Paradoxical intention for sleep': 'gentle-noting', 'Relaxation Routines': 'body-scan',
  'Respiratory Awareness': 'slow-breath', 'Sleep Hygiene': 'warm-dim', 'Sleep Optimization': 'voice-fades', 'Sleep Quality': 'warm-dim', 'Stress Recovery': 'longer-exhale',
  'Stress recovery': 'longer-exhale', 'Emotional regulation': 'longer-exhale', 'Emotional stability states': 'steady-pulse', 'Masterful letting go': 'gentle-noting',
  'Progressive relaxation': 'body-scan', 'Resilience building': 'steady-pulse',
}
export const BLOCK_OF_TWEAK: Record<string, string> = {
  'Pink noise': 'no-melody', '110 words a minute': 'fewer-words', 'Low warm baritone': 'low-tones', 'Tempo 55 BPM': 'low-tones', 'Tempo 66 BPM': 'steady-pulse',
  'Felt piano': 'steady-pulse', 'Extended exhale 4 in 6 out': 'longer-exhale', 'Clear mid-range': 'fewer-words',
}

export interface MapBlock { node: HealingNode; chapters: number[]; better: number; checks: number; points: number; lit: boolean; from: 'lead' | 'tweak' | 'both'; /** U309: changed by the last chapter the log has reached. */ fresh?: boolean }
export interface SessionMap {
  bad: HealingNode[]
  good: HealingNode[]
  blocks: MapBlock[]
  links: (HealingLink | { from: string; to: string; provenance: 'none' })[]
  litGood: string[]
  reached: boolean
  /** U309: how many of the person's scored moments the map was composed from. */
  moments: number
}

/**
 * The person's own map up to chapter `upTo`. A block lights when a played chapter that used it had a better check-in
 * after than before; its points are the goal-score points of that chapter's moments. Association, not cause.
 *
 * U309 (composed by the log): with `shown` (the number of the person's moments the real-time log has shown so far), the
 * map is built only from those moments: a chapter's block appears once its play moment is in the log, its check-in
 * counts once the check-in row is in the log, and its points are only the rows shown. As autoplay advances, the map grows.
 */
export function sessionMap(p: Persona, moments: ScoredMoment[], upTo = Infinity, shown = Infinity): SessionMap {
  const vis = moments.slice(0, Math.max(0, shown))
  const lastCh = shown === Infinity ? Infinity : (vis.at(-1)?.chapter ?? 0)
  const seen = (ch: number, kind: ScoredMoment['kind']) => shown === Infinity || vis.some((x) => x.chapter === ch && x.kind === kind)
  const bad = [BAD_OF[p.flip], p.badState?.trigger ? TRIGGER_BAD[p.badState.trigger] : undefined].filter((x, i, a): x is string => !!x && a.indexOf(x) === i).map((id) => node(id)!)
  const goodIds = [GOOD_OF[p.flip]]
  const m = new Map<string, MapBlock>()
  const add = (id: string | undefined, c: Chapter, from: 'lead' | 'tweak') => {
    if (!id) return
    const n = node(id)
    if (!n) return
    const b = m.get(id) ?? { node: n, chapters: [], better: 0, checks: 0, points: 0, lit: false, from }
    if (b.from !== from) b.from = 'both'
    if (!b.chapters.includes(c.n)) {
      b.chapters.push(c.n)
      const ck = c.log.find((e) => e.ui === 'rating' && e.checkin)?.checkin
      if (c.play.ok && ck && seen(c.n, 'checkin')) { b.checks++; if (ck.after > ck.before) b.better++ }
      b.points += vis.filter((x) => x.chapter === c.n).reduce((s, x) => s + x.s.points, 0)
    }
    if (c.n === lastCh) b.fresh = true
    b.lit = b.better > 0
    m.set(id, b)
  }
  for (const c of p.chapters) {
    if (c.n > upTo || c.n > lastCh || !c.play.ok || !seen(c.n, 'play')) continue
    add(BLOCK_OF_LEAD[c.steered.lead ?? c.brain.lead], c, 'lead')
    for (const t of p.tweaks) if (t.ch <= c.n) add(BLOCK_OF_TWEAK[t.name], c, 'tweak')
  }
  const blocks = [...m.values()].map((b) => ({ ...b, points: Math.round(b.points * 100) / 100 })).sort((a, b) => b.chapters.length - a.chapters.length)
  for (const b of blocks) for (const l of LINKS) if (l.from === b.node.id && node(l.to)?.ring === 'good' && !goodIds.includes(l.to) && goodIds.length < 3) goodIds.push(l.to)
  const good = goodIds.map((id) => node(id)!)
  const links: SessionMap['links'] = []
  for (const b of blocks) {
    for (const s of bad) links.push(LINKS.find((l) => l.from === s.id && l.to === b.node.id) ?? { from: s.id, to: b.node.id, provenance: 'none' })
    for (const g of good) { const l = LINKS.find((x) => x.from === b.node.id && x.to === g.id); if (l) links.push(l) }
  }
  const litGood = good.filter((g) => blocks.some((b) => b.lit && links.some((l) => l.from === b.node.id && l.to === g.id))).map((g) => g.id)
  return { bad, good, blocks, links, litGood, reached: p.end.outcome === 'flip' && upTo >= p.end.ch && lastCh >= p.end.ch, moments: vis.length }
}

/* ------------------------------------------------------------ the two-way log (U307 addendum) */

/**
 * One row of the real-time log, either way: what the AI did (an insight made, an uplift such as an AKP swapped, a
 * reminder moved, a chapter shortened or a change sheet built, a coach message, a build) or what the person did.
 * Only the person's moments are scored (weight × outcome vs forecast); an AI row scores 0 by definition and the
 * person's reaction right after it carries the score. No AI row is credited with the reaction: that would claim cause.
 */
export type RowMark = 'insight' | 'uplift' | null
export interface LogRow {
  who: 'ai' | 'user'
  agent: string
  chapter: number
  day: number
  label: string
  why: string
  detail: string
  points: number
  running: number
  mark: RowMark
  moment?: ScoredMoment
  /**
   * U309, AI insight and uplift rows only: the sum of the person's next FOLLOW_N scored moments after this row, and the
   * row index where the last of them sits (shown only once the log has reached it). What followed, not what it caused.
   */
  follow?: { points: number; n: number; at: number }
}

/** How many of the person's moments after an AI insight or uplift count as "what followed" (ASSUMPTION, not tuned). */
export const FOLLOW_N = 3

const SOURCE_LABEL: Record<string, string> = { 'apple-health': 'Apple Health', 'health-connect': 'Health Connect', garmin: 'Garmin', todoist: 'Todoist', 'google-calendar': 'Google Calendar' }
const srcText = (vs: { source: string }[]) => [...new Set(vs.map((v) => SOURCE_LABEL[v.source] ?? v.source))].join(', ') || 'no data'

/** The desk: the coach and the agents that act in a chapter (Safety & Scope only speaks when a safety rule fires). */
export const DESK = ['Front coach', 'State & Context', 'Arc & Pacing', 'AKP & Lego', 'Audio & Cache', 'Flip Evaluator', 'Reminder'] as const

export function logRows(p: Persona, moments: ScoredMoment[]): LogRow[] {
  const rows: LogRow[] = []
  let k = 0
  let running = 0
  const ai = (c: Chapter, agent: string, label: string, why: string, detail: string, mark: RowMark = null) =>
    rows.push({ who: 'ai', agent, chapter: c.n, day: c.play.attempts[0]?.day ?? c.brain.day, label, why, detail, points: 0, running, mark })
  for (const c of p.chapters) {
    for (const x of c.data?.decisions ?? []) {
      const from = srcText(x.values)
      if (x.type === 'insight') ai(c, 'State & Context', 'Insight made', `${x.shown ? 'Shown on a card' : 'Not shown'} · from ${from}`, `${x.text} Rule ${x.rule}. ${x.effect}.`, 'insight')
      else if (x.type === 'dose-down') ai(c, 'Arc & Pacing', 'Chapter shortened', `From ${from}`, `${x.text} ${x.effect}.`, 'uplift')
      else if (x.type === 'reminder') ai(c, 'Reminder', 'Reminder moved', `From ${from}`, `${x.text} ${x.effect}.`, 'uplift')
      else if (x.type === 'missing') ai(c, 'State & Context', 'Asked for missing data', 'No readings for 3 days', x.text, null)
      else ai(c, 'State & Context', 'Saw they were already ok', `From ${from}`, `${x.text} ${x.effect}.`, null)
    }
    for (const r of c.reminders) ai(c, r.agent, 'Reminder sent', r.text.slice(0, 48), r.text)
    let built = false
    for (const e of c.log) {
      if (e.ui === 'change' && e.sheet?.opened) ai(c, 'AKP & Lego', 'Change sheet built', `${e.sheet.diagnosis.length + e.sheet.experiments.length} options for this chapter`, e.sheet.context, 'uplift')
      if (kindOf(e)) {
        const m = moments[k++]
        if (m) {
          running = m.running
          rows.push({ who: 'user', agent: m.agent, chapter: c.n, day: m.day, label: e.text.slice(0, 80), why: m.s.why, detail: m.s.detail, points: m.s.points, running, mark: null, moment: m })
        }
        if (e.ui === 'confirm' && !built && c.play.ok) {
          built = true
          ai(c, 'Audio & Cache', 'Chapter built', `${c.play.minutes} min · ${c.steered.lead ?? c.brain.lead}`, 'Script, voice, music and image made for this chapter (AKP & Lego picks, Audio & Cache renders).')
        }
        if (e.swap) ai(c, 'AKP & Lego', 'AKP swapped', `${e.swap.dim}: ${e.swap.name}`, `The person picked a change; the next build uses ${e.swap.name} (${e.swap.dim}).`, 'uplift')
      } else if (!e.reply?.rule.startsWith('merged')) {
        ai(c, e.agent, e.ui === 'insight' ? 'Insight card shown' : e.ui === 'data' ? 'Data card shown' : e.ui === 'flip' ? 'StateFlip check' : e.ui === 'next' ? 'Next chapter queued' : 'Coach message', e.text.slice(0, 60), e.text, e.ui === 'insight' ? 'insight' : null)
      }
    }
  }
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]
    if (r.who !== 'ai' || !r.mark) continue
    let pts = 0, n = 0, at = i
    for (let j = i + 1; j < rows.length && n < FOLLOW_N; j++) if (rows[j].who === 'user') { pts += rows[j].points; n++; at = j }
    if (n) r.follow = { points: Math.round(pts * 100) / 100, n, at }
  }
  return rows
}

/** Mean of what followed the AI's insights and uplifts (association, not credit), over the rows shown so far. */
export function followSummary(rows: LogRow[], upTo = rows.length): Record<'insight' | 'uplift', { n: number; mean: number | null }> {
  const out = { insight: { n: 0, mean: null as number | null }, uplift: { n: 0, mean: null as number | null } }
  for (const k of ['insight', 'uplift'] as const) {
    const xs = rows.filter((r) => r.mark === k && r.follow && r.follow.at < upTo).map((r) => r.follow!.points)
    out[k] = { n: xs.length, mean: xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100 : null }
  }
  return out
}

/** Each desk member's running total of the scores of the moments they asked for, up to row `upTo`. */
export function deskTotals(rows: LogRow[], upTo: number): Record<string, number> {
  const t: Record<string, number> = Object.fromEntries(DESK.map((a) => [a, 0]))
  for (const r of rows.slice(0, upTo)) if (r.who === 'user') t[r.agent] = Math.round(((t[r.agent] ?? 0) + r.points) * 100) / 100
  return t
}

/* ------------------------------------------------------------ the AI's own ideas (U307 Stage B) */

/** What the brain's Analysis reads for its ideas: only the scored moments and its own decisions, never a roll or trait. */
export function ideaInput(p: Persona, moments: ScoredMoment[]): IdeaInput {
  const kinds = emptyKinds()
  for (const m of moments) {
    const k = kinds[m.kind]
    k.n++
    if (m.actual) k.yes++
    k.score = Math.round((k.score + m.s.points) * 100) / 100
    if (!m.actual && !k.chapters.includes(m.chapter)) k.chapters.push(m.chapter)
  }
  const ins = p.chapters.flatMap((c) => (c.data?.decisions ?? []).filter((x) => x.type === 'insight').map((x) => ({ c: c.n, shown: x.shown })))
  const down = moments.filter((m) => m.kind === 'checkin' && m.moodDelta != null && m.moodDelta < 0)
  return {
    id: p.id, name: p.name, kinds,
    insights: { fired: ins.length, shown: ins.filter((x) => x.shown).length, chapters: [...new Set(ins.filter((x) => !x.shown).map((x) => x.c))] },
    moodDown: { n: down.length, score: Math.round(down.reduce((s, m) => s + m.s.points, 0) * 100) / 100, chapters: down.map((m) => m.chapter) },
    paused: p.end.outcome === 'care',
  }
}

export const personaIdeas = (p: Persona, moments: ScoredMoment[]): Idea[] => proposeIdeas(ideaInput(p, moments))

/** The overall list: the ideas for everyone together, each with the people it also fired for. */
export function overallIdeas(d: SimData, r: LoopResult): (Idea & { people: string[] })[] {
  const inputs = d.personas.map((p) => ideaInput(p, scoredMoments(r, p.id)))
  const per = inputs.map((x) => ({ name: x.name, rules: new Set(proposeIdeas(x, 7).map((i) => i.rule)) }))
  return proposeIdeas(mergeInputs(inputs), 5).map((i) => ({ ...i, people: per.filter((x) => x.rules.has(i.rule)).map((x) => x.name) }))
}
