/**
 * Champions (A50): the AKP tournament's winners. Pure, deterministic, no React.
 *
 * The business owner's prototype showed "127 champions, 94% effectiveness".
 * This is the honest version: a champion is the AKP that wins its slot in the
 * AKP tournament, the best evidence-weighted simulated uplift for one slot
 * (practice, voice, music, image) of one StateFlip's chapters. Every number
 * here is SIMULATED until pilot check-ins exist.
 *
 * It adds no second model. It reads:
 *   - the candidate rule the Wellness simulator uses (Wellness AKPs that serve
 *     the StateFlip, with a media slot, never dormant): wellnessSim.ts;
 *   - the AKP 3.0 tier and evidence fields: akp3.ts;
 *   - the sleep chapter uplifts and the role shares that split them among a
 *     chapter's AKPs: akpInsights.ts (`attributedChapters`, `ROLE_SHARE`).
 *
 * Ours (assumptions, labelled on the page): the fit factors, the evidence
 * weights and the trial noise below.
 */
import { baseAkps, type Akp } from './akps'
import { akp3ByLegacy, type Evidence, type Tier } from './akp3/akp3'
import { ROLE_SHARE, attributedChapters, totalLift } from './akpInsights'
import { stateFlips } from './stateFlips'
import { UNFIT } from './flipPlans'
import type { Slot } from './wellnessSim'

export const CHAMPION_SLOTS: Slot[] = ['practice', 'voice', 'music', 'image']
export const SLOT_NAME: Record<Slot, string> = { practice: 'Practice', voice: 'Voice', music: 'Music', image: 'Image' }

/** How much the evidence behind an AKP counts (ours): a draft's uplift is believed less. */
export const EVIDENCE_WEIGHT: Record<Evidence, number> = { 'evidence-backed': 1, 'practice-based': 0.8, draft: 0.6 }
/** Fit factors on the slot's base uplift (ours). */
export const TIER_FIT: Record<Exclude<Tier, 'dormant'>, number> = { core: 1, extended: 0.85 }
export const PLANNED_FIT = 1.1
/** A specialist (serves few StateFlips) is assumed to fit its StateFlip better: 1 + 0.15 ÷ StateFlips served. */
export const SPECIALIST_BONUS = 0.15
/** Simulated sessions per slot, and the spread of one session's outcome (ours). */
export const TRIALS = 400
export const NOISE_BASE = 0.15
export const NOISE_PER_DOUBT = 0.5

export const CHAMPION_RULE =
  'A champion is the AKP with the best evidence-weighted simulated uplift in its slot of a StateFlip. Uplift = the slot’s share of an average sleep chapter’s uplift × fit (core or extended, in a planned chapter, specialist). Evidence weight: evidence-backed 1, practice-based 0.8, draft 0.6. Effectiveness = the share of 400 simulated sessions in which the champion beats its closest challenger (win rate against the whole field shown beside it); draft AKPs vary more from session to session. Simulated until pilot check-ins exist.'

/** The slot's share of a chapter's uplift: the mean over phases of the role shares (practice = the lead). */
export function slotShare(slot: Slot): number {
  const role = slot === 'practice' ? 'Leads' : slot === 'voice' ? 'Voice' : slot === 'music' ? 'Music' : 'Image'
  const phases = Object.values(ROLE_SHARE)
  return phases.reduce((s, p) => s + p[role], 0) / phases.length
}

/** Mean uplift of one sleep chapter, in score points (from the model). */
export function meanChapterUplift(): number {
  return totalLift() / attributedChapters().length
}

export interface Contender {
  /** 3.0 id. */
  id: string
  legacyId: string
  name: string
  tier: Tier
  evidence: Evidence
  /** Simulated uplift in score points per chapter, before evidence weighting. */
  uplift: number
  /** Evidence-weighted uplift: the tournament score. */
  score: number
  /** Share of trials this contender came out on top. */
  winRate: number
}

export interface Champion extends Contender {
  flip: string
  flipTitle: string
  dimension: string
  slot: Slot
  /** Everyone else in the slot, best first. */
  challengers: Contender[]
  /** Share of simulated sessions in which it beats the runner-up (1 when uncontested): its effectiveness. */
  headToHead: number
  /** Score lead over the runner-up, in points (0 when uncontested). */
  margin: number
  contested: boolean
}

const slotOf = (a: Akp): Slot | null => (!a.media ? null : a.media === 'script' ? 'practice' : a.media === 'video' ? null : a.media)

/** Deterministic PRNG (mulberry32) and a string hash, so every run gives the same tournament. */
function rng(seed: number) {
  let t = seed >>> 0
  return () => {
    t = (t + 0x6d2b79f5) >>> 0
    let x = Math.imul(t ^ (t >>> 15), 1 | t)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}
function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
/** Standard normal from two uniforms (Box–Muller). */
const normal = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())

interface Raw { id: string; legacyId: string; name: string; tier: Tier; evidence: Evidence; uplift: number; score: number; sd: number }

function contenders(flip: string, slot: Slot, list: readonly Akp[], base: number): Raw[] {
  const out: Raw[] = []
  for (const a of list) {
    if (!a.flips.includes(flip) || a.uFunction !== 'Wellness' || slotOf(a) !== slot) continue
    // U260: an AKP marked unfit for this StateFlip (e.g. an arousal practice for anxiety) does not compete.
    if (UNFIT[flip]?.[a.id]) continue
    const r = akp3ByLegacy(a.id)
    const tier = r?.tier ?? 'extended'
    if (tier === 'dormant') continue
    const evidence = r?.evidence ?? 'draft'
    const fit = TIER_FIT[tier] * ((r?.chapters ?? 0) > 0 ? PLANNED_FIT : 1) * (1 + SPECIALIST_BONUS / Math.max(1, a.flips.length))
    const uplift = base * fit
    const ew = EVIDENCE_WEIGHT[evidence]
    out.push({ id: r?.id ?? a.uId ?? a.id, legacyId: a.id, name: r?.name ?? a.name, tier, evidence, uplift, score: uplift * ew, sd: NOISE_BASE + (1 - ew) * NOISE_PER_DOUBT })
  }
  return out.sort((p, q) => q.score - p.score || p.legacyId.localeCompare(q.legacyId))
}

/** Win rates over seeded simulated sessions: each session draws score × (1 + sd × z) per contender. */
function winRates(flip: string, slot: Slot, raw: Raw[]): { rates: number[]; headToHead: number } {
  if (raw.length === 1) return { rates: [1], headToHead: 1 }
  const wins = new Array<number>(raw.length).fill(0)
  let h2h = 0
  const r = rng(hash(`${flip}:${slot}`))
  for (let t = 0; t < TRIALS; t++) {
    let best = -Infinity
    let at = 0
    const draws: number[] = []
    for (let i = 0; i < raw.length; i++) {
      const v = raw[i].score * (1 + raw[i].sd * normal(r))
      draws.push(v)
      if (v > best) {
        best = v
        at = i
      }
    }
    wins[at]++
    if (draws[0] > draws[1]) h2h++
  }
  return { rates: wins.map((w) => w / TRIALS), headToHead: h2h / TRIALS }
}

let CACHE: Champion[] | undefined

/** One champion per StateFlip slot that has at least one candidate, in StateFlip order then slot order. */
export function champions(list: readonly Akp[] = baseAkps()): Champion[] {
  if (CACHE && list === baseAkps()) return CACHE
  const mean = meanChapterUplift()
  const out: Champion[] = []
  for (const f of stateFlips()) {
    for (const slot of CHAMPION_SLOTS) {
      const raw = contenders(f.id, slot, list, mean * slotShare(slot))
      if (!raw.length) continue
      const { rates, headToHead } = winRates(f.id, slot, raw)
      const all: Contender[] = raw.map((x, i) => ({ id: x.id, legacyId: x.legacyId, name: x.name, tier: x.tier, evidence: x.evidence, uplift: x.uplift, score: x.score, winRate: rates[i] }))
      const [top, ...rest] = all
      out.push({ ...top, flip: f.id, flipTitle: f.title, dimension: f.dimension, slot, challengers: rest, margin: rest.length ? top.score - rest[0].score : 0, headToHead, contested: rest.length > 0 })
    }
  }
  if (list === baseAkps()) CACHE = out
  return out
}

/** The champion of one slot, if the slot has candidates. */
export function championFor(flip: string, slot: Slot): Champion | undefined {
  return champions().find((c) => c.flip === flip && c.slot === slot)
}

/** legacy AKP id → its slots won for one StateFlip (what the simulator badges). */
export function championIdsFor(flip: string): Map<string, Champion> {
  return new Map(champions().filter((c) => c.flip === flip).map((c) => [c.legacyId, c]))
}

export interface ChampionSummary {
  /** Slot wins (one per StateFlip slot with candidates). */
  champions: number
  /** Distinct AKPs that hold at least one slot. */
  distinctAkps: number
  contested: number
  uncontested: number
  /** StateFlip slots with no candidate at all. */
  emptySlots: number
  flipsWithChampion: number
  flips: number
  /** Effectiveness: mean head-to-head win rate against the runner-up, over contested slots (an uncontested slot always "wins"). */
  avgEffectiveness: number
  /** Mean share of sessions won against the whole field, over contested slots. */
  avgWinVsField: number
  avgUplift: number
  bySlot: { slot: Slot; champions: number; contested: number; avgEffectiveness: number; top: Champion[] }[]
  byEvidence: Record<Evidence, number>
}

export function championSummary(list: Champion[] = champions()): ChampionSummary {
  const flips = stateFlips().length
  const contested = list.filter((c) => c.contested)
  const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0)
  const byEvidence: Record<Evidence, number> = { 'evidence-backed': 0, 'practice-based': 0, draft: 0 }
  for (const c of list) byEvidence[c.evidence]++
  return {
    champions: list.length,
    distinctAkps: new Set(list.map((c) => c.legacyId)).size,
    contested: contested.length,
    uncontested: list.length - contested.length,
    emptySlots: flips * CHAMPION_SLOTS.length - list.length,
    flipsWithChampion: new Set(list.map((c) => c.flip)).size,
    flips,
    avgEffectiveness: mean(contested.map((c) => c.headToHead)),
    avgWinVsField: mean(contested.map((c) => c.winRate)),
    avgUplift: mean(list.map((c) => c.uplift)),
    bySlot: CHAMPION_SLOTS.map((slot) => {
      const s = list.filter((c) => c.slot === slot)
      const sc = s.filter((c) => c.contested)
      return {
        slot,
        champions: s.length,
        contested: sc.length,
        avgEffectiveness: mean(sc.map((c) => c.headToHead)),
        top: [...sc].sort((p, q) => q.headToHead - p.headToHead || q.score - p.score || p.flip.localeCompare(q.flip)).slice(0, 5),
      }
    }),
    byEvidence,
  }
}

/** The prototype's figures, shown beside ours and never tuned to. */
export const PROTOTYPE_CHAMPIONS = { champions: 127, effectiveness: 0.94, akps: 4590 } as const
