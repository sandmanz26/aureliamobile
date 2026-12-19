import { z } from 'zod'
import { thompson, type Weight } from '../../../brain/akpWeights'
import { metric } from '../../../brain/metrics'
import type { CodeRecord, PilotData } from '../../../api/pilot'
import { FACES, WORDS, bandOf, pilotEvent, type CheckinFormat, type PilotEvent } from '../../../pilot/shape'
import { median, rankRows, signTest, type RankRow } from '../simulation/learning'
import { RESP_MOOD, RESP_SHARED, learnRun } from '../simulation/learningLoop'
import type { Chapter, LogEntry } from '../simulation/simulation'
import { RULE } from '../simulation/verdict'
import { PILOT_PLAN } from './pilotPlan'

/**
 * Admin → Real check-in pilot (U317, J424): the model over what /api/pilot returns. Pure, no React, no network.
 *
 *  - `pilotStats`: participants, check-ins per day, completion, formats used, safety flags (counts only).
 *  - `toSimRuns`: each participant as the simulator's persona shape (chapters with a play and a rating log entry,
 *    the lead AKP, the check-in's format and values), so the export and the learning loop read real data exactly
 *    as they read a simulated iteration.
 *  - `feedLearning`: the existing learning loop (learningLoop.ts learnRun, lead-only credit, akpWeights.ts Beta
 *    weights, Thompson sampling) run read-only over the real runs. Nothing it computes reaches the app.
 *  - `PILOT_PLAN`: the pre-registered thresholds and rules (the same numbers as docs/pilot/REAL-CHECKIN-PILOT.md,
 *    checked by pilot.test.ts). Until the thresholds are met the page says "n = X check-ins, too few to rank".
 *
 * Only pseudonymous ids (`p-…`) ever appear: there is nothing else to show.
 */

export { PILOT_PLAN } from './pilotPlan'

/* ------------------------------------------------------------ reading what the server returns */

const meta = z.object({ code: z.string(), t: z.string() })
export type Stored = PilotEvent & z.infer<typeof meta>
export interface Participant { pid: string; code: string | null; events: Stored[]; dropped: number }

/** One stored row: the event (strict, as the server accepted it) plus the code and server time. */
function storedOf(row: Record<string, unknown>): Stored | null {
  const { code, t, ...rest } = row
  const m = meta.safeParse({ code, t })
  const e = pilotEvent.safeParse(rest)
  return m.success && e.success ? { ...e.data, ...m.data } : null
}

/** Each participant's events, valid ones only, in time order. A malformed row is counted, never shown. */
export function participantsOf(d: Pick<PilotData, 'participants'>): Participant[] {
  return d.participants.map((p) => {
    const ok = p.events.map(storedOf).filter((e): e is Stored => e !== null)
    ok.sort((a, b) => a.at - b.at)
    return { pid: p.pid, code: ok.find((e) => e.type === 'consent')?.code ?? ok[0]?.code ?? null, events: ok, dropped: p.events.length - ok.length }
  })
}

const DAY = 86_400_000
const dateOf = (at: number) => new Date(at).toISOString().slice(0, 10)
type Ck = Extract<Stored, { type: 'checkin' }>
type Chap = Extract<Stored, { type: 'chapter' }>
const checkins = (p: Participant) => p.events.filter((e): e is Ck => e.type === 'checkin')
const chapters = (p: Participant) => p.events.filter((e): e is Chap => e.type === 'chapter')
const consentAt = (p: Participant) => p.events.find((e) => e.type === 'consent')?.at ?? p.events[0]?.at ?? 0

/* ------------------------------------------------------------ stats */

export interface PilotStats {
  participants: number
  /** Played at least one chapter. */
  started: number
  /** Did something in the last 7 days. */
  active7: number
  chapters: number
  checkins: number
  /** Check-ins ÷ chapters played (a skipped check-in counts against it). */
  completion: number | null
  perDay: { date: string; checkins: number; chapters: number }[]
  formats: Record<CheckinFormat, number>
  notes: number
  safety: { crisis: number; care: number }
  perCode: { code: string; label?: string; revoked: boolean; people: number }[]
  /** The board's metrics where a real pilot can measure them (names and targets from the brain's metric registry). */
  metrics: { id: string; label: string; target: number | null; value: number | null; n: string }[]
  felt: { up: number; down: number; same: number; median: number | null; p: number; verdict: 'better' | 'worse' | 'unclear' | 'early' | 'none' }
  firstConsent: number | null
  dropped: number
}

const share = (k: number, n: number) => (n ? Math.round((k / n) * 1000) / 1000 : null)

export function pilotStats(d: Pick<PilotData, 'participants' | 'codes'>, now = Date.now()): PilotStats {
  const ps = participantsOf(d)
  const cks = ps.flatMap(checkins)
  const chs = ps.flatMap(chapters)
  const days = new Map<string, { checkins: number; chapters: number }>()
  const firstConsent = ps.length ? Math.min(...ps.map(consentAt)) : null
  // Every day from the first consent to today, so a quiet day shows as a gap rather than disappearing.
  if (firstConsent) for (let t = firstConsent; t <= now + 1; t += DAY) days.set(dateOf(t), { checkins: 0, chapters: 0 })
  const day = (at: number) => { const k = dateOf(at); const v = days.get(k) ?? { checkins: 0, chapters: 0 }; days.set(k, v); return v }
  for (const c of cks) day(c.at).checkins++
  for (const c of chs) day(c.at).chapters++
  const formats: Record<CheckinFormat, number> = { face: 0, word: 0, number: 0 }
  for (const c of cks) formats[c.format]++
  const deltas = cks.map((c) => c.after - c.before)
  const up = deltas.filter((x) => x > 0).length, down = deltas.filter((x) => x < 0).length
  const p = signTest(up, down)
  const md = deltas.length ? median(deltas) : null
  const verdict = !deltas.length ? 'none' : deltas.length < PILOT_PLAN.feltFrom ? 'early' : up > down && (md ?? 0) > 0 && p < RULE.p ? 'better' : down > up && (md ?? 0) < 0 && p < RULE.p ? 'worse' : 'unclear'

  const played = (q: Participant) => chapters(q).map((c) => Math.floor((c.at - consentAt(q)) / DAY) + 1)
  const startedPs = ps.filter((q) => chapters(q).length > 0)
  const act = ps.filter((q) => played(q).includes(1)).length
  const d7 = ps.filter((q) => played(q).some((x) => x >= 8)).length
  const eligibleD7 = ps.filter((q) => now - consentAt(q) >= 8 * DAY).length
  const perWeek = startedPs.map((q) => { const ds = played(q); return ds.length / Math.max(1, Math.ceil(Math.max(...ds) / 7)) })
  const m = (id: string) => metric(id)
  const row = (id: string, value: number | null, n: string) => ({ id, label: m(id)?.name ?? id, target: typeof m(id)?.target === 'number' ? (m(id)!.target as number) : null, value, n })

  return {
    participants: ps.length,
    started: startedPs.length,
    active7: ps.filter((q) => q.events.some((e) => e.at >= now - 7 * DAY && e.type !== 'consent')).length,
    chapters: chs.length,
    checkins: cks.length,
    completion: share(cks.length, chs.length),
    perDay: [...days].sort(([a], [b]) => a.localeCompare(b)).map(([date, v]) => ({ date, ...v })),
    formats,
    notes: cks.filter((c) => c.note).length,
    safety: { crisis: cks.filter((c) => c.safety === 'crisis').length, care: cks.filter((c) => c.safety === 'care').length },
    perCode: d.codes.map((c: CodeRecord) => ({ code: c.code, label: c.label, revoked: !!c.revokedAt, people: ps.filter((q) => q.code === c.code).length })),
    metrics: [
      row('felt', share(up, deltas.length), `${up}/${deltas.length} check-ins`),
      row('activation', share(act, ps.length), `${act}/${ps.length} people`),
      row('d7', share(d7, eligibleD7), `${d7}/${eligibleD7} people 8+ days in`),
      row('chapters-week', perWeek.length ? Math.round(median(perWeek) * 10) / 10 : null, `${perWeek.length} people`),
    ],
    felt: { up, down, same: deltas.length - up - down, median: md, p, verdict },
    firstConsent,
    dropped: ps.reduce((s, q) => s + q.dropped, 0),
  }
}

/* ------------------------------------------------------------ the simulator's shape */

const shown = (format: CheckinFormat, v: number) => (format === 'face' ? FACES[bandOf(v)] : format === 'word' ? WORDS[bandOf(v)] : `${v}`)

export interface PilotRun {
  id: string
  name: string
  flip: string
  source: 'real'
  chapters: Chapter[]
}

/**
 * One participant as the simulator's persona: each chapter played is a Chapter with a play (confirm) entry and a
 * rating entry, answered with the check-in or not (skipped). Days count from consent (day 1). The lead AKP is the
 * chapter's lead practice from the app's plan table (v15 kickstart), by name; 'unknown' when the chapter was not part
 * of a StateFlip. Fields the real pilot has no value for are neutral and labelled `real pilot` in `sys` / `rule`.
 */
export function toSimRuns(d: Pick<PilotData, 'participants'>): PilotRun[] {
  return participantsOf(d).map((p) => {
    const start = consentAt(p)
    const cks = checkins(p)
    const chs = chapters(p)
    const out: Chapter[] = chs.map((c) => {
      const day = Math.floor((c.at - start) / DAY) + 1
      const ck = cks.find((x) => x.ch === c.ch)
      const play: LogEntry = { id: `${c.ch}-play`, slot: 0, window: 'Before', agent: 'Arc & Pacing', ui: 'confirm', text: '', akps: [c.lead], reply: { t: null, kind: 'tap', rule: 'real pilot: played' }, sys: `real pilot · played ${Math.round(c.listened / 60)} of ${c.minutes} min` }
      const rating: LogEntry = {
        id: `${c.ch}-rating`, slot: 1, window: 'After', agent: 'Flip Evaluator', ui: 'rating', text: '', akps: [],
        ...(ck ? { format: ck.format, checkin: { before: ck.before, after: ck.after, format: ck.format } } : {}),
        reply: ck
          ? { t: `${shown(ck.format, ck.before)} → ${shown(ck.format, ck.after)}${ck.note ? ` · ${ck.note}` : ''}`, kind: 'tap', rule: ck.safety ? `real pilot: answered; note not kept (${ck.safety} flag)` : 'real pilot: answered' }
          : { t: null, kind: 'none', rule: 'real pilot: skipped' },
        sys: 'real pilot',
      }
      return {
        n: c.ch,
        brain: { lead: c.lead, minutes: c.minutes, kind: 'real', day, layer: '', revisits: 0 },
        steered: { lead: null, minutes: null },
        bo: { bo: 0, repeat: false, why: 'real pilot: no business-owner chapter' },
        boTitle: '',
        akps: c.lead === 'unknown' ? [] : [{ dim: 'Script', id: c.lead, name: c.lead, src: 'lead' }],
        log: [play, rating],
        reminders: [],
        play: { attempts: [{ day, p: 1, roll: 0, ok: true }], ok: true, rule: 'real pilot: played', p: 1, minutes: c.minutes },
        steer: null,
        asked: 1,
        answered: ck ? 1 : 0,
        cont: true,
      }
    })
    return { id: p.pid, name: p.pid, flip: chs.at(-1)?.flip ?? 'none', source: 'real' as const, chapters: out }
  })
}

export function exportJson(d: PilotData, now = new Date()) {
  return {
    source: 'real-checkin-pilot',
    generated: now.toISOString(),
    scope: d.scope ?? null,
    note: 'Real pilot participants, pseudonymous ids only. Each chapter has the simulator’s Chapter shape (src/admin/data/simulation/simulation.ts); fields a real run has no value for are neutral and marked “real pilot”.',
    plan: PILOT_PLAN.doc,
    deleted: d.deleted,
    personas: toSimRuns(d),
  }
}

/* ------------------------------------------------------------ the learning loop, read-only */

export interface LeadRow { id: string; flips: string[]; checkins: number; people: number; meanDelta: number; rankable: boolean; row: RankRow | null }
export interface LearningFeed {
  /** Answered check-ins with a known lead AKP. */
  n: number
  people: number
  days: number
  met: { checkins: boolean; people: boolean; days: boolean; all: boolean }
  leads: LeadRow[]
  /** Ranked leads (only when `met.all`, and only those meeting the per-lead threshold). */
  ranking: RankRow[]
  /** If the loop chose a lead now, per StateFlip: one Thompson draw among its rankable leads (seeded, for illustration). */
  draws: { flip: string; pick: string; draws: { id: string; weight: number; draw: number }[] }[]
  /** Real person × lead spread against what assumption A-resp assumed (mood points). */
  aResp: { assumedSd: number; realSd: number | null; pairs: number }
  line: string
}

/** A-resp (learningLoop.ts): r = 0.5·(2u−1) + 0.5·(2v−1), mood + RESP_MOOD·r; sd of r = √(RESP_SHARED²/3 + (1−RESP_SHARED)²/3). */
export const ASSUMED_SD = Math.round(RESP_MOOD * Math.sqrt(RESP_SHARED ** 2 / 3 + (1 - RESP_SHARED) ** 2 / 3) * 100) / 100

const seeded = (s: string): [number, number] => {
  let h = 2166136261
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const a = ((h >>> 0) % 10007) / 10007
  const b = ((Math.imul(h, 2654435761) >>> 0) % 10009) / 10009
  return [a, b]
}

export function feedLearning(d: Pick<PilotData, 'participants'>, now = Date.now()): LearningFeed {
  const ps = participantsOf(d)
  const runs = toSimRuns(d)
  const known = ps.flatMap((p) => checkins(p).map((c) => ({ p, c, lead: chapters(p).find((x) => x.ch === c.ch) }))).filter((x) => x.lead && x.lead.lead !== 'unknown')
  const perPerson = new Map<string, number>()
  for (const k of known) perPerson.set(k.p.pid, (perPerson.get(k.p.pid) ?? 0) + 1)
  const people = [...perPerson.values()].filter((n) => n >= PILOT_PLAN.rank.perPerson).length
  const first = ps.length ? Math.min(...ps.map(consentAt)) : now
  const days = ps.length ? Math.floor((now - first) / DAY) : 0
  const met = { checkins: known.length >= PILOT_PLAN.rank.checkins, people: people >= PILOT_PLAN.rank.people, days: days >= PILOT_PLAN.rank.days, all: false }
  met.all = met.checkins && met.people && met.days

  const learner = learnRun(runs)
  const weights = new Map(learner.akps.all().map((w) => [w.id, w]))
  interface Acc { flips: Set<string>; deltas: number[]; people: Set<string>; perPerson: Map<string, number[]> }
  const byLead = new Map<string, Acc>()
  for (const k of known) {
    const id = k.lead!.lead
    const e: Acc = byLead.get(id) ?? { flips: new Set(), deltas: [], people: new Set(), perPerson: new Map() }
    e.flips.add(k.lead!.flip)
    e.deltas.push(k.c.after - k.c.before)
    e.people.add(k.p.pid)
    e.perPerson.set(k.p.pid, [...(e.perPerson.get(k.p.pid) ?? []), k.c.after - k.c.before])
    byLead.set(id, e)
  }
  const ranked = rankRows([...weights.values()])
  const leads: LeadRow[] = [...byLead].map(([id, e]) => {
    const rankable = met.all && e.deltas.length >= PILOT_PLAN.perLead.checkins && e.people.size >= PILOT_PLAN.perLead.people
    return {
      id,
      flips: [...e.flips],
      checkins: e.deltas.length,
      people: e.people.size,
      meanDelta: Math.round((e.deltas.reduce((s, x) => s + x, 0) / e.deltas.length) * 100) / 100,
      rankable,
      row: rankable ? ranked.find((r) => r.id === id) ?? null : null,
    }
  }).sort((a, b) => b.checkins - a.checkins || a.id.localeCompare(b.id))
  const ranking = leads.filter((l) => l.row).map((l) => l.row!).sort((a, b) => b.weight - a.weight).map((r, i) => ({ ...r, rank: i + 1 }))

  const draws = met.all
    ? [...new Set(leads.flatMap((l) => l.flips))].flatMap((flip) => {
        const cands = leads.filter((l) => l.rankable && l.flips.includes(flip)).map((l) => weights.get(l.id)).filter((w): w is Weight => !!w)
        if (!cands.length) return []
        const t = thompson(cands, (id) => seeded(`${flip}|${id}`))
        return [{ flip, pick: t.pick.id, draws: t.draws.map((x) => ({ id: x.id, weight: x.weight, draw: x.draw })) }]
      })
    : []

  // Person × lead mean mood changes with ≥ 2 check-ins each: their spread is the real counterpart of A-resp's.
  const cell = [...byLead.values()].flatMap((e) => [...e.perPerson.values()].filter((xs) => xs.length >= 2).map((xs) => xs.reduce((s, x) => s + x, 0) / xs.length))
  const mu = cell.length ? cell.reduce((s, x) => s + x, 0) / cell.length : 0
  const realSd = cell.length >= 5 ? Math.round(Math.sqrt(cell.reduce((s, x) => s + (x - mu) ** 2, 0) / (cell.length - 1)) * 100) / 100 : null

  return {
    n: known.length,
    people,
    days,
    met,
    leads,
    ranking,
    draws,
    aResp: { assumedSd: ASSUMED_SD, realSd, pairs: cell.length },
    line: met.all ? `n = ${known.length} check-ins from ${people} people: ranked (pre-registered thresholds met)` : `n = ${known.length} check-ins, too few to rank`,
  }
}

/** A ranked weight with its 90% band, for the ranking's title. */
export const weightLine = (r: Pick<RankRow, 'weight' | 'band' | 'sd' | 'n'>) => `${r.weight} (90%: ${r.band[0]}–${r.band[1]}, sd ${r.sd}, ${r.n} updates)`
