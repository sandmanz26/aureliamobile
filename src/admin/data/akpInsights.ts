/**
 * AKP Insights: which AKPs in a chapter drive the therapeutic uplift, and how
 * the AKP mix moves across the journey. The business owner asked for "the
 * final stuff that drives a person to good sleep", "a model of which AKPs
 * actually drive it, their contributional therapeutic uplifts", how many AKPs
 * one chapter has across the five media, the AKP journey across chapters, how
 * the AI Judge selects, and the causal network that shifts as chapters move.
 *
 * Nothing here is a new model. Every chapter's uplift is the one model's
 * (`sleepChapterPlan()`, which reads `trajectory()`); time, cost and chance are
 * `sleepTime()`, `chapterTotals()` and `sleepFlip()`. What this file adds is
 * an ATTRIBUTION RULE (an assumption, labelled on the page): how a chapter's
 * uplift is shared among the AKPs that chapter uses. It is modelled until real
 * check-ins exist; the AI Judge will then learn real contributions from them.
 *
 * Only sleep (SF-PHY-01) has an AKP plan per chapter; the other 124 StateFlips
 * have a chapter count in the model but no AKPs per chapter, so they are not
 * offered here.
 *
 * Pure, deterministic, no React.
 */
import { baseAkpById, baseAkps } from './akps'
import { chapterTotals, DEFAULT_MINUTES_PER_DAY, SLEEP_FLIP_ID, sleepTime } from './chapters'
import { MEDIA, type Media } from './costModel'
import { sleepFlip } from './flipModel'
import { sleepChapterPlan, type DriverRole } from './sleepChapterPlan'
import { BAD_SCORE, GOOD_SCORE, type Layer } from './stateFlipSleep'
import type { UniversalLayer } from './akpUniversal'

export const PHASES: Layer[] = ['mood', 'habit', 'skill']
export const PHASE_NAME: Record<Layer, string> = { mood: 'Mood', habit: 'Habit', skill: 'Skill' }

/* ============================================================ Outcome */

/** Planning rate for showing euros beside dollars (assumption, not a live rate). */
export const EUR_PER_USD = 0.86
export const EUR_RATE_NOTE = `€ at an assumed 1 USD = ${EUR_PER_USD} EUR (planning rate, not live).`

/** The business owner's example figures from his ask, shown beside ours, never as ours. */
export const OWNER_EXAMPLE = { minutes: 150, days: 24, chapters: 33, eur: 25 } as const

export interface InsightOutcome {
  stateFlipId: string
  from: number
  to: number
  /** Listening minutes for one person: Σ chapter minutes × listens. */
  listeningMinutes: number
  /** Minutes of new content the AI makes (each chapter once). */
  contentMinutes: number
  listens: number
  days: number
  minutesPerDay: number
  /** Chapters of the plan from 25 (the attribution covers these). */
  chapters: number
  /** The middle person of the sleep group, from their own start. */
  middleChapters: number
  /** Cost per StateFlip at these chapters' lengths (US dollars). */
  costUsd: number
  costEur: number
  /** One person's 42 chapters, all the way. */
  journeyUsd: number
  /** The one model at 10-minute chapters. */
  modelCostUsd: number
  chance: number
}

export function insightOutcome(): InsightOutcome {
  const t = chapterTotals()
  const time = sleepTime(DEFAULT_MINUTES_PER_DAY)
  const f = sleepFlip()
  return {
    stateFlipId: SLEEP_FLIP_ID,
    from: BAD_SCORE,
    to: GOOD_SCORE,
    listeningMinutes: time.totalMinutes,
    contentMinutes: time.aiMinutes,
    listens: time.listens,
    days: time.days,
    minutesPerDay: time.minutesPerDay,
    chapters: t.chapters,
    middleChapters: f.chapters,
    costUsd: t.costPerFlip,
    costEur: t.costPerFlip * EUR_PER_USD,
    journeyUsd: t.oneJourney,
    modelCostUsd: t.model.costPerFlip,
    chance: f.chance,
  }
}

/* ======================================================== Attribution */

/** Which media slot each plan role fills. */
export const ROLE_MEDIA: Record<DriverRole, Media> = { Leads: 'script', Supports: 'script', Voice: 'voice', Music: 'music', Image: 'image' }
export const ROLES: DriverRole[] = ['Leads', 'Supports', 'Voice', 'Music', 'Image']

/**
 * Share of a chapter's uplift each role takes, by phase (assumption). The lead
 * script AKP carries the technique the chapter teaches, so it takes most; the
 * supporting script AKP next; voice, music and image set the state the
 * technique lands in, so they take small shares. Mood chapters lean more on
 * voice and music (arousal drops in minutes), habit chapters on the routine
 * the script practises, skill chapters most on the lead. Video has no slot in
 * a sleep chapter (audio-first), so it takes nothing. Each phase sums to 1.
 */
export const ROLE_SHARE: Record<Layer, Record<DriverRole, number>> = {
  mood: { Leads: 0.36, Supports: 0.22, Voice: 0.16, Music: 0.16, Image: 0.1 },
  habit: { Leads: 0.42, Supports: 0.24, Voice: 0.13, Music: 0.12, Image: 0.09 },
  skill: { Leads: 0.46, Supports: 0.22, Voice: 0.12, Music: 0.12, Image: 0.08 },
}

export const ATTRIBUTION_RULE =
  'Each chapter’s uplift comes from the model. It is shared among that chapter’s AKPs by role: the lead script AKP takes the most (36–46%), the supporting script AKP next (22–24%), then voice, music and image (8–16% each); mood chapters give voice and music more, skill chapters give the lead more. Video takes nothing: sleep chapters have no video. Assumption until real check-ins exist.'

export interface AkpPart {
  id: string
  uId: string
  name: string
  role: DriverRole
  media: Media
  /** Score points this AKP is credited with in this chapter. */
  points: number
}

export interface AttributedChapter {
  chapter: number
  phase: Layer
  before: number
  after: number
  uplift: number
  parts: AkpPart[]
}

const uIdOf = (id: string) => baseAkpById(id)?.uId ?? id

let ATTR: AttributedChapter[] | undefined

/** Every chapter of the sleep plan with its uplift split among its AKPs. */
export function attributedChapters(): AttributedChapter[] {
  if (ATTR) return ATTR
  ATTR = sleepChapterPlan().map((r) => ({
    chapter: r.chapter,
    phase: r.layer,
    before: r.before,
    after: r.after,
    uplift: r.uplift,
    parts: r.drivers.map((d) => ({ id: d.id, uId: uIdOf(d.id), name: d.name, role: d.role, media: ROLE_MEDIA[d.role], points: r.uplift * ROLE_SHARE[r.layer][d.role] })),
  }))
  return ATTR
}

/** The lift the whole journey adds: the last chapter's score − the start (it passes 85 slightly). */
export function totalLift(): number {
  const list = attributedChapters()
  return list[list.length - 1].after - BAD_SCORE
}

export interface AkpDriver {
  id: string
  uId: string
  name: string
  media: Media
  layer: UniversalLayer | undefined
  roles: DriverRole[]
  /** Score points credited across the journey. */
  points: number
  /** Share of the total lift, 0–1. */
  share: number
  chapters: number[]
  first: number
  last: number
  phases: Layer[]
}

let DRIVERS: AkpDriver[] | undefined

/** Every AKP the plan uses, ranked by the points credited to it (ties by id). */
export function akpDrivers(): AkpDriver[] {
  if (DRIVERS) return DRIVERS
  const lift = totalLift()
  const by = new Map<string, AkpDriver>()
  for (const c of attributedChapters()) {
    for (const p of c.parts) {
      let d = by.get(p.id)
      if (!d) {
        d = { id: p.id, uId: p.uId, name: p.name, media: p.media, layer: baseAkpById(p.id)?.uLayer, roles: [], points: 0, share: 0, chapters: [], first: c.chapter, last: c.chapter, phases: [] }
        by.set(p.id, d)
      }
      d.points += p.points
      if (!d.roles.includes(p.role)) d.roles.push(p.role)
      if (!d.chapters.includes(c.chapter)) d.chapters.push(c.chapter)
      if (!d.phases.includes(c.phase)) d.phases.push(c.phase)
      d.last = c.chapter
    }
  }
  DRIVERS = [...by.values()].map((d) => ({ ...d, share: d.points / lift })).sort((a, b) => b.points - a.points || a.id.localeCompare(b.id))
  return DRIVERS
}

export interface MediaTotal {
  media: Media
  points: number
  share: number
  /** Distinct AKPs of this media across the journey. */
  akps: number
  /** AKPs of this media in each chapter (the same in every chapter of the plan). */
  perChapter: number
}

export function mediaTotals(): MediaTotal[] {
  const lift = totalLift()
  const ds = akpDrivers()
  const first = attributedChapters()[0]
  return MEDIA.map((m) => {
    const points = ds.filter((d) => d.media === m).reduce((t, d) => t + d.points, 0)
    return { media: m, points, share: points / lift, akps: ds.filter((d) => d.media === m).length, perChapter: first.parts.filter((p) => p.media === m).length }
  })
}

/** AKPs per chapter by media, for every chapter (video 0: no video in sleep chapters). */
export function countsByChapter(): { chapter: number; phase: Layer; counts: Record<Media, number>; total: number }[] {
  return attributedChapters().map((c) => {
    const counts = Object.fromEntries(MEDIA.map((m) => [m, c.parts.filter((p) => p.media === m).length])) as Record<Media, number>
    return { chapter: c.chapter, phase: c.phase, counts, total: c.parts.length }
  })
}

export interface MatrixCell {
  akps: { id: string; uId: string; name: string; role: DriverRole; chapters: number }[]
}

/** Phase × media: which AKPs fill each media slot in that phase, and in how many of its chapters. */
export function phaseMatrix(): Record<Layer, Record<Media, MatrixCell>> {
  const out = {} as Record<Layer, Record<Media, MatrixCell>>
  for (const ph of PHASES) {
    out[ph] = Object.fromEntries(MEDIA.map((m) => [m, { akps: [] }])) as unknown as Record<Media, MatrixCell>
    for (const c of attributedChapters().filter((x) => x.phase === ph)) {
      for (const p of c.parts) {
        const cell = out[ph][p.media]
        const hit = cell.akps.find((a) => a.id === p.id && a.role === p.role)
        if (hit) hit.chapters += 1
        else cell.akps.push({ id: p.id, uId: p.uId, name: p.name, role: p.role, chapters: 1 })
      }
    }
  }
  return out
}

/** The chapters of each phase, first and last. */
export function phaseSpans(): Record<Layer, { first: number; last: number; chapters: number }> {
  const out = {} as Record<Layer, { first: number; last: number; chapters: number }>
  for (const ph of PHASES) {
    const cs = attributedChapters().filter((c) => c.phase === ph).map((c) => c.chapter)
    out[ph] = { first: Math.min(...cs), last: Math.max(...cs), chapters: cs.length }
  }
  return out
}

/* ============================================================ Network */

export interface NetNode {
  id: string
  uId: string
  name: string
  media: Media
  layer: UniversalLayer | undefined
  points: number
  chapters: number[]
  /** Layout position, 0–1 in both axes (x follows the chapters it is used in). */
  x: number
  y: number
}

export interface NetEdge {
  key: string
  a: string
  b: string
  /** Chapters where both AKPs are used. */
  chapters: number[]
  crossMedia: boolean
}

/** An AKP used in fewer chapters than this counts as underused. */
export const UNDERUSED_BELOW = 5

/**
 * Where a chapter sits on the network's x axis, 0–1: each phase gets an equal
 * third, chapters spread evenly inside it (mood has fewer chapters than skill,
 * but needs the same room for its AKPs). Fractional chapters interpolate.
 */
export function chapterX(chapter: number): number {
  const sp = phaseSpans()
  const i = PHASES.findIndex((p) => chapter < sp[p].last + 0.5)
  const ph = PHASES[i < 0 ? PHASES.length - 1 : i]
  const lo = sp[ph].first - 0.5
  const hi = sp[ph].last + 0.5
  const t = Math.min(1, Math.max(0, (chapter - lo) / (hi - lo)))
  const k = PHASES.indexOf(ph)
  return (k + t) / PHASES.length
}

let NET: { nodes: NetNode[]; edges: NetEdge[] } | undefined

/**
 * The AKP network: one node per AKP, one edge per pair used in the same
 * chapters (co-use). The layout is computed, not simulated, so it is always
 * the same: the AKP's column is the phase of its mean chapter (each phase an
 * equal third), stacked by media inside it, so the network reads left to
 * right as the journey moves.
 */
export function akpNetwork(): { nodes: NetNode[]; edges: NetEdge[] } {
  if (NET) return NET
  const ds = akpDrivers()
  const chs = attributedChapters()
  const edges = new Map<string, NetEdge>()
  for (const c of chs) {
    const ids = [...new Set(c.parts.map((p) => p.id))].sort()
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++) {
        const key = `${ids[i]}|${ids[j]}`
        let e = edges.get(key)
        if (!e) {
          const ma = ds.find((d) => d.id === ids[i])!.media
          const mb = ds.find((d) => d.id === ids[j])!.media
          e = { key, a: ids[i], b: ids[j], chapters: [], crossMedia: ma !== mb }
          edges.set(key, e)
        }
        e.chapters.push(c.chapter)
      }
  }
  const target = (d: AkpDriver) => 0.04 + 0.92 * chapterX(d.chapters.reduce((t, k) => t + k, 0) / d.chapters.length)
  const list = [...edges.values()]
  // Column = the phase of the AKP's mean chapter; inside a column, AKPs are
  // stacked by media band (voice, image, script, music) and first chapter,
  // evenly spaced, and nudged left and right in turn so links do not run
  // through the dots. x keeps the mean chapter's place inside the column.
  const order: Media[] = ['voice', 'image', 'script', 'music', 'video']
  const pos = ds.map((d) => ({ x: target(d), y: 0.5 }))
  for (let col = 0; col < PHASES.length; col++) {
    const mine = ds.map((d, i) => ({ d, i })).filter(({ i }) => Math.min(PHASES.length - 1, Math.floor(((pos[i].x - 0.04) / 0.92) * PHASES.length)) === col)
    mine.sort((a, b) => order.indexOf(a.d.media) - order.indexOf(b.d.media) || a.d.first - b.d.first || a.d.id.localeCompare(b.d.id))
    const lo = 0.04 + (0.92 * col) / PHASES.length
    const hi = 0.04 + (0.92 * (col + 1)) / PHASES.length
    mine.forEach(({ i }, k) => {
      pos[i].y = 0.1 + (0.84 * (k + (col % 2 ? 0.8 : 0.3))) / mine.length
      const mid = (lo + hi) / 2
      const x = mid + (pos[i].x - mid) * 0.5 + (k % 2 ? 1 : -1) * (hi - lo) * 0.18
      pos[i].x = Math.min(hi - 0.03, Math.max(lo + 0.03, x))
    })
  }
  const r4 = (v: number) => Math.round(v * 10000) / 10000
  NET = {
    nodes: ds.map((d, i) => ({ id: d.id, uId: d.uId, name: d.name, media: d.media, layer: d.layer, points: d.points, chapters: d.chapters, x: r4(pos[i].x), y: r4(pos[i].y) })),
    edges: list,
  }
  return NET
}

export interface NetFilter {
  media?: Media[]
  layers?: UniversalLayer[]
}

/** Nodes and edges that pass a filter (an empty or missing list lets everything through). */
export function filteredNetwork(filter: NetFilter = {}) {
  const net = akpNetwork()
  const ok = (n: NetNode) => (!filter.media?.length || filter.media.includes(n.media)) && (!filter.layers?.length || (n.layer !== undefined && filter.layers.includes(n.layer)))
  const nodes = net.nodes.filter(ok)
  const ids = new Set(nodes.map((n) => n.id))
  const edges = net.edges.filter((e) => ids.has(e.a) && ids.has(e.b))
  return { nodes, edges }
}

export function networkStats(filter: NetFilter = {}) {
  const { nodes, edges } = filteredNetwork(filter)
  return {
    akps: nodes.length,
    links: edges.length,
    crossMediaLinks: edges.filter((e) => e.crossMedia).length,
    underused: nodes.filter((n) => n.chapters.length < UNDERUSED_BELOW).length,
  }
}

/** The AKPs a chapter uses, and the links among them. */
export function activeAt(chapter: number): { ids: Set<string>; edges: Set<string> } {
  const c = attributedChapters().find((x) => x.chapter === chapter)
  const ids = new Set(c?.parts.map((p) => p.id) ?? [])
  const edges = new Set(akpNetwork().edges.filter((e) => e.chapters.includes(chapter)).map((e) => e.key))
  return { ids, edges }
}

/* ========================================================== AI Judge */

/** Wellness AKPs in the catalogue the judge could pick from, per media slot. */
export function candidatesPerSlot(): Record<Media, number> {
  const out = Object.fromEntries(MEDIA.map((m) => [m, 0])) as Record<Media, number>
  for (const a of baseAkps()) if (a.uFunction === 'Wellness' && a.media && a.media in out) out[a.media as Media] += 1
  return out
}

export const JUDGE_CRITERIA: { id: string; name: string; plain: string }[] = [
  { id: 'fit', name: 'Fit to phase', plain: 'Does it work at this speed: mood, habit or skill?' },
  { id: 'uplift', name: 'Past uplift', plain: 'What check-ins credited it with before.' },
  { id: 'novelty', name: 'Novelty', plain: 'Something new keeps a journey alive; repeats tire.' },
  { id: 'cost', name: 'Cost', plain: 'What it costs to make, per chapter.' },
]

export interface SynergyPair {
  /** The AKP that continues into the next phase. */
  carried: AkpDriver
  /** Its partner, which the plan drops at the phase change. */
  dropped: AkpDriver
  together: number[]
  /** Both AKPs' modelled points per chapter when used together. */
  jointPerChapter: number
  from: Layer
  to: Layer
  /** The next phase's first chapters, where the judge would try the pair. */
  proposeFor: number[]
}

/**
 * Synergy candidates from the attribution: pairs used together whose joint
 * modelled points per chapter are highest, where the plan keeps one of the two
 * into the next phase and drops the other. The judge would try the pair again
 * in the next phase's first three chapters and keep it if check-ins rise.
 * At most two pairs per phase change and each dropped AKP once; the top three.
 */
export function synergyPairs(limit = 3): SynergyPair[] {
  const ds = akpDrivers()
  const byId = new Map(ds.map((d) => [d.id, d]))
  const chs = attributedChapters()
  const spans = phaseSpans()
  const out: SynergyPair[] = []
  for (const e of akpNetwork().edges) {
    if (e.chapters.length < 2) continue
    const lastTogether = Math.max(...e.chapters)
    const ph = chs[lastTogether - 1].phase
    const next = PHASES[PHASES.indexOf(ph) + 1]
    if (!next || lastTogether !== spans[ph].last) continue
    const a = byId.get(e.a)!
    const b = byId.get(e.b)!
    const goesOn = (d: AkpDriver) => d.chapters.includes(spans[next].first)
    if (goesOn(a) === goesOn(b)) continue
    const [carried, dropped] = goesOn(a) ? [a, b] : [b, a]
    const joint = e.chapters.reduce((t, k) => t + chs[k - 1].parts.filter((p) => p.id === a.id || p.id === b.id).reduce((s, p) => s + p.points, 0), 0) / e.chapters.length
    out.push({ carried, dropped, together: e.chapters, jointPerChapter: joint, from: ph, to: next, proposeFor: [0, 1, 2].map((i) => spans[next].first + i) })
  }
  out.sort((x, y) => y.jointPerChapter - x.jointPerChapter || x.dropped.id.localeCompare(y.dropped.id) || x.carried.id.localeCompare(y.carried.id))
  const picked: SynergyPair[] = []
  for (const p of out) {
    if (picked.length >= limit) break
    if (picked.filter((q) => q.from === p.from).length >= 2) continue
    if (picked.some((q) => q.dropped.id === p.dropped.id)) continue
    picked.push(p)
  }
  return picked
}
