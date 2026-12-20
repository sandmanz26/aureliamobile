import { RULE_SIGNALS } from '../sourceImpact'
import { SOURCE_FEATURES, areasForRule, featureChain, type WellnessArea } from '../sourceFeatures'
import { DATA_SOURCES, sourceById } from '../sourceRegistry'
import { ruleById } from '../signalRules'
import type { Chapter, Goal, LogEntry, SimData } from './simulation'
import type { NeedAcross } from './iterationCompare'

/**
 * Simulation Board → Results → Feature needs (U314, J421). The product owner: "From Iteration 4 onwards, when an
 * iteration runs, the system can analyse which features are needed or must be built. Put it on the Results page."
 *
 * A pure analyser over an iteration's own output (the same JSON the board reads): it never re-runs or changes the run,
 * so every existing number stays byte-identical, and any later iteration gets it by declaring the `featureNeeds`
 * module. Twelve fixed detectors scan the run for evidence of a product gap. Each need names the feature, its status
 * in the code (exists / partial / missing, with the file checked; `featureNeeds.test.ts` re-checks every file and
 * token), the evidence (counts, people, chapters, real persona lines quoted verbatim from the run), the metric it would
 * move, a priority from the formula below, a confidence and a suggested next step. Proposals only: nothing is built
 * from this automatically.
 *
 * PRIORITY (written before the ranking was computed; not tuned afterwards):
 *   priority = round(100 × reach × severity ÷ 3 × confidence)
 *   reach      = people with evidence ÷ people in the run (0…1)
 *   severity   = 3 safety, or a person stopping · 2 what a person gets (a missed or mismatched chapter, an unanswered
 *                message, a practice choice) · 1 what we measure or pay (cost, unread signals, untested rules)
 *   confidence = high 1 · medium 0.6 · low 0.3, where
 *                level = high if 3+ people, medium if 2 people or 5+ instances, low otherwise; then capped by basis:
 *                `system` (a fact of what the product did or did not do) → up to high; `run` (rests on simulated people
 *                and labelled assumptions such as A-life) → up to medium; `rule` (the effect is one of our own persona
 *                rules, so the evidence is partly circular) → low.
 *   Ties: missing before partial before exists, then the order below.
 * The detectors and their thresholds were chosen after reading the run's data shape, before any ranking was computed.
 * Simulated people only: every need is "From simulation — confirm with real users". Safety needs go to the clinical
 * lead; nothing here is a medical claim.
 */

export type NeedStatus = 'exists' | 'partial' | 'missing'
export type NeedMetric = 'People' | 'AI' | 'Cost' | 'Safety'
export type NeedStep = 'build' | 'design' | 'research' | 'clinical review'
export type Confidence = 'high' | 'medium' | 'low'
export type Basis = 'system' | 'run' | 'rule'
export type Severity = 1 | 2 | 3

/** Where the status was checked: the file, a token it must contain (`has`) or must not (`lacks`), and what it shows. */
export interface CodeRef { path: string; has?: string; lacks?: string; note: string }
export interface Quote { who: string; ch: number; text: string }

export interface NeedEvidence {
  /** Persona ids with evidence (reach). */
  people: string[]
  /** Moments, chapters or rows counted. */
  instances: number
  /** One line for the card. */
  line: string
  /** The rest, behind the ⓘ. */
  detail: string[]
  /** Real persona lines from the run, verbatim (never invented). */
  quotes: Quote[]
}

interface NeedDef {
  id: string
  name: string
  /** J428: why it matters, one plain line (no numbers: the counts come from the run). */
  why: string
  status: NeedStatus
  statusNote: string
  code: CodeRef[]
  metrics: NeedMetric[]
  severity: Severity
  basis: Basis
  step: NeedStep
  /** Who must review it before anything is built. */
  review?: 'Clinical lead' | 'Wellness reviewer'
  /** What the evidence rests on, in plain words (our rules and assumptions). */
  restsOn: string
  detect: (d: SimData) => NeedEvidence | null
}

export interface FeatureNeed extends Omit<NeedDef, 'detect'>, NeedEvidence {
  reach: number
  confidence: Confidence
  priority: number
  /** Thin evidence, said plainly. */
  thin: boolean
  /** J430: when the run carries every seed, the need's spread over them (reach and priority above are then the means). */
  across?: AcrossNote
}
/** J430: a need over every seed of the run: seen in `seen` of `seeds`; `seedPriority` = the formula on seed iter1 alone. */
export interface AcrossNote { seen: number; seeds: number; rankMin: number | null; rankMedian: number | null; rankMax: number | null; seedPriority: number | null }

export interface FeatureNeedsReport {
  needs: FeatureNeed[]
  /** Detectors that found nothing in this run, and why. */
  checked: { id: string; name: string; why: string }[]
  /** Persona messages read, by intent. */
  messages: { total: number; byIntent: Record<MessageIntent, number> }
  people: number
}

export const SEVERITY_LABEL: Record<Severity, string> = { 3: 'safety, or a person stopping', 2: 'what a person gets', 1: 'what we measure or pay' }
export const CONFIDENCE_WEIGHT: Record<Confidence, number> = { high: 1, medium: 0.6, low: 0.3 }
export const BASIS_CAP: Record<Basis, Confidence> = { system: 'high', run: 'medium', rule: 'low' }
export const PRIORITY_FORMULA = 'priority = round(100 × reach × severity ÷ 3 × confidence)'
export const PRIORITY_TIP = `${PRIORITY_FORMULA}. Reach = people with evidence ÷ people in the run. Severity 3 = safety or a person stopping, 2 = what a person gets, 1 = what we measure or pay. Confidence high 1, medium 0.6, low 0.3: high needs 3+ people, medium 2 people or 5+ instances, else low; capped at medium when the evidence rests on simulated people or a labelled assumption, and at low when it is one of our own persona rules. Written before the ranking was computed.`
export const FROM_SIMULATION = 'From simulation — confirm with real users'

const RANK: Record<Confidence, number> = { low: 0, medium: 1, high: 2 }
const STATUS_ORDER: Record<NeedStatus, number> = { missing: 0, partial: 1, exists: 2 }

export function confidenceOf(people: number, instances: number, basis: Basis): Confidence {
  const level: Confidence = people >= 3 ? 'high' : people >= 2 || instances >= 5 ? 'medium' : 'low'
  const cap = BASIS_CAP[basis]
  return RANK[level] <= RANK[cap] ? level : cap
}
export const priorityOf = (reach: number, severity: Severity, c: Confidence) => Math.round(100 * reach * (severity / 3) * CONFIDENCE_WEIGHT[c])

/**
 * J428: the priority as a word on the Next iteration tab. Cut-offs from the formula's own anchors, not fitted to a list:
 * High = 30 or more, as urgent as a severity-3 problem for 3 of 10 people at high confidence (100 × 0.3 × 3 ÷ 3 × 1);
 * Medium = 15 to 29, half that; Low = under 15. The number stays behind the ⓘ.
 */
export type PriorityLevel = 'High' | 'Medium' | 'Low'
export const PRIORITY_CUTS = { high: 30, medium: 15 } as const
export const levelOf = (p: number): PriorityLevel => (p >= PRIORITY_CUTS.high ? 'High' : p >= PRIORITY_CUTS.medium ? 'Medium' : 'Low')
export const LEVEL_TIP = `High = priority ${PRIORITY_CUTS.high} or more: as urgent as a safety problem for 3 of 10 people, with high confidence. Medium = ${PRIORITY_CUTS.medium} to ${PRIORITY_CUTS.high - 1}, half that. Low = under ${PRIORITY_CUTS.medium}.`
/** J428: who picks it up first, from the need's next step and review. */
export type Owner = 'Product' | 'Design' | 'Clinical lead'
export const ownerOf = (n: { review?: string; step: NeedStep }): Owner => (n.review === 'Clinical lead' ? 'Clinical lead' : n.step === 'design' ? 'Design' : 'Product')

/* ------------------------------------------------------------ reading the run */

const nameOf = (d: SimData, id: string) => d.personas.find((p) => p.id === id)?.name ?? id
const names = (d: SimData, ids: string[]) => ids.map((x) => nameOf(d, x)).join(', ')
const isMerged = (e: LogEntry) => !!e.reply?.rule?.startsWith('merged')
const missed = (c: Chapter) => c.play.attempts.some((a) => !a.ok)
const span = (ns: number[]) => (ns.length === 1 ? `ch ${ns[0]}` : ns.every((n, i) => i === 0 || n === ns[i - 1] + 1) ? `ch ${ns[0]}–${ns[ns.length - 1]}` : `ch ${ns.join(', ')}`)
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export type MessageIntent = 'answer' | 'question back' | 'life context' | 'not now'
export interface PersonaMessage { who: string; ch: number; text: string; intent: MessageIntent; unprompted: boolean; e: LogEntry; next?: LogEntry }

/** What the person wrote in their own words: typed answers and unprompted messages (taps are not words). */
export function personaMessages(d: SimData): PersonaMessage[] {
  const out: PersonaMessage[] = []
  for (const p of d.personas) for (const c of p.chapters) c.log.forEach((e, i) => {
    const next = c.log[i + 1]
    // J429: a message the person writes first is a life event, a question of their own, a "not today", or an update.
    if (e.said) out.push({ who: p.id, ch: c.n, text: e.said, intent: e.said.includes('?') || ASKS.test(e.said) ? 'question back' : e.event ? 'life context' : CANT_FIRST.test(e.said) ? 'not now' : 'life context', unprompted: true, e, next })
    const t = e.reply?.kind === 'typed' ? e.reply.t : null
    if (t) out.push({ who: p.id, ch: c.n, text: t, intent: classify(t, e), unprompted: false, e, next })
    // J422 audit: the words a person adds to a check-in ("low → ok · bit lighter. …") are theirs too; U314 missed them.
    const note = e.ui === 'rating' && e.reply?.t?.includes(' · ') ? e.reply.t.split(' · ').slice(1).join(' · ') : null
    if (note) out.push({ who: p.id, ch: c.n, text: note, intent: classify(note, e), unprompted: false, e, next })
  })
  return out
}
const CANT_FIRST = /\b(cant|can.t|not today|not tonight|not this|skip|skipping|too (tired|late|much|wrecked)|busy|no time|later|tomorrow|leave it)\b/i
const NOT_NOW = /^(not now|pass|idk|no idea|later|that is for another day|done for today)/i
/** A question without its mark, as people type in a hurry ("is it weird that …"); "am I …" is left out (a label, not a question). */
const ASKS = /(^|[.!]\s+)(is it|is that|should i|can i|do i|how do i|what if i)\b/i
function classify(t: string, e: LogEntry): MessageIntent {
  if (t.includes('?') || ASKS.test(t)) return 'question back'
  if (e.reply?.style === 'deflect' || NOT_NOW.test(t.trim())) return 'not now'
  if (e.reply?.style === 'aside') return 'life context'
  return 'answer'
}

const GOAL_AREA: Record<Goal, WellnessArea> = { sleep: 'Sleep', stress: 'Stress', anxiety: 'Anxiety', 'low-mood': 'Low mood' }

/* ------------------------------------------------------------ the detectors */

export const NEED_DEFS: NeedDef[] = [
  {
    id: 'band-hides-drop',
    name: 'See a drop in a face or word check-in',
    why: 'Faces and words can make a mood drop look smaller.',
    status: 'partial',
    statusNote: 'The app’s check-in is five faces and the referral rule reads the number it gives. Nothing compares a face or a word with the size of a drop.',
    code: [
      { path: 'src/components/wellness/ChapterCheckIn.tsx', has: 'FACES', note: 'Check-in: five faces' },
      { path: 'src/admin/data/checkInSteer.ts', has: "'referral'", note: 'Referral rule reads the check-in value' },
    ],
    metrics: ['Safety'], severity: 3, basis: 'system', step: 'clinical review', review: 'Clinical lead',
    restsOn: 'What people felt (simulated) against what the brain read from the face or word (the product’s band).',
    detect: (d) => {
      let n = 0, differ = 0
      const hits: { who: string; ch: number; f: string; r: string; low: boolean }[] = []
      for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) {
        const k = e.checkin
        if (e.ui !== 'rating' || !k?.felt || isMerged(e)) continue
        n++
        const f = k.felt
        if (f.before !== k.before || f.after !== k.after) differ++
        const hidden = f.after - f.before < 0 && k.after - k.before > f.after - f.before
        const low = f.after <= 2 && k.after > 2
        if (hidden || low) hits.push({ who: p.id, ch: c.n, f: `${f.before} → ${f.after}`, r: `${k.before} → ${k.after}`, low })
      }
      if (!hits.length) return null
      const people = [...new Set(hits.map((h) => h.who))]
      return {
        people, instances: hits.length,
        line: `${plural(hits.length, 'drop')} read smaller than felt (${hits.map((h) => `${nameOf(d, h.who)} ch ${h.ch}`).join(', ')}); ${differ} of ${n} face or word check-ins read differently.`,
        detail: [...hits.map((h) => `${nameOf(d, h.who)} ch ${h.ch}: felt ${h.f}, read ${h.r}${h.low ? ' (felt 2 or lower)' : ''}`), 'A smaller drop can delay the referral rule, which counts falls.'],
        quotes: [],
      }
    },
  },
  {
    id: 'referral-size',
    name: 'Referral that weighs the size of a dip',
    why: 'Safety pauses fire on tiny dips, not only real drops.',
    status: 'partial',
    statusNote: 'The referral rule pauses after three falling check-ins of any size; the AI’s own idea “referral on small dips” proposes weighing size, not built. Safety & Scope is on the roster but speaks only when a rule fires.',
    code: [
      { path: 'src/admin/data/checkInSteer.ts', has: "'referral'", note: 'Referral after three falls' },
      { path: 'src/brain/ideas.ts', has: "'referral-noise'", note: 'Proposal: weigh dip size (not built)' },
      { path: 'src/admin/data/simulation/predictionLoop.ts', has: 'Safety & Scope', note: 'Roster: Safety & Scope' },
    ],
    metrics: ['Safety', 'People'], severity: 3, basis: 'system', step: 'clinical review', review: 'Clinical lead',
    restsOn: 'The run’s referral reasons and the agents that wrote each message.',
    detect: (d) => {
      const care = d.personas.filter((p) => p.end.outcome === 'care')
      const small: { who: string; seq: string }[] = []
      for (const p of care) {
        const m = /falling three check-ins running \(([^)]+)\)/.exec(p.end.rule)
        if (!m) continue
        const v = m[1].split('→').map((x) => Number(x.trim()))
        if (v.length > 1 && v.every((x, i) => i === 0 || v[i - 1] - x <= 1) && v[v.length - 1] >= 4) small.push({ who: p.id, seq: m[1] })
      }
      let rows = 0, ss = 0
      for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) { rows++; if (e.agent === 'Safety & Scope') ss++ }
      if (!small.length) return null
      return {
        people: small.map((s) => s.who), instances: small.length,
        line: `${small.length} of ${care.length} safety pauses came after 1-point dips that stayed at 4 or above (${small.map((s) => `${nameOf(d, s.who)} ${s.seq}`).join(', ')}).`,
        detail: [`Safety & Scope wrote ${ss} of ${rows} messages.`, ...care.map((p) => `${p.name}: ${p.end.rule.replace(/^brain steer\(\) referral: /, '')} (ch ${p.end.ch})`)],
        quotes: [],
      }
    },
  },
  {
    id: 'chat-cost',
    name: 'Price chat turns in the cost model',
    why: 'Chat messages cost money, but the cost model leaves them out.',
    status: 'missing',
    statusNote: 'The cost model prices a chapter’s media (script, voice, music, image) at its minutes; no price for a chat turn.',
    code: [{ path: 'src/admin/data/chapters.ts', has: 'export function mediaCostAt', lacks: 'chat', note: 'Cost model: media only' }],
    metrics: ['Cost'], severity: 1, basis: 'system', step: 'research',
    restsOn: 'Message counts of the run and the cost model’s code.',
    detect: (d) => {
      let ai = 0, built = 0
      for (const p of d.personas) for (const c of p.chapters) { built++; ai += c.log.length }
      const own = personaMessages(d).length
      if (!ai) return null
      const people = d.personas.filter((p) => p.chapters.some((c) => c.log.length)).map((p) => p.id)
      return {
        people, instances: ai + own,
        line: `${ai} coach messages and ${own} written replies, none priced; the cost counts ${built} chapter builds.`,
        detail: ['Every AI cost on the board is a floor until a chat turn has a price.'],
        quotes: [],
      }
    },
  },
  {
    id: 'event-span',
    name: 'Keep a known life event in view for its whole span',
    why: 'The coach reacts on the first day of an event, then forgets.',
    status: 'partial',
    statusNote: 'The app reads the calendar for late evenings only; the coach’s moments do not know about life events. In the simulation the Insight agent acts on the first day of a known event and not after.',
    code: [
      { path: 'src/admin/data/signalRules.ts', has: "'late-events'", note: 'Calendar: late evenings only' },
      { path: 'src/v15/coach.ts', lacks: 'event', note: 'Coach moments: no life events' },
    ],
    metrics: ['People'], severity: 2, basis: 'run', step: 'design',
    restsOn: 'Life events and their effects are assumption A-life (ours, set before looking).',
    detect: (d) => {
      const rows: { who: string; type: string; label: string; later: number[]; missedLater: number }[] = []
      const quotes: Quote[] = []
      for (const p of d.personas) {
        const known = new Map<string, { type: string; label: string; first: number; said?: string }>()
        for (const c of p.chapters) for (const e of c.log) if (e.event && !known.has(`${e.event.type}|${e.event.from}`)) known.set(`${e.event.type}|${e.event.from}`, { type: e.event.type, label: e.event.label, first: c.n, said: e.said })
        for (const [key, ev] of known) {
          const from = Number(key.split('|')[1])
          const chs = p.chapters.filter((c) => c.n > ev.first && (c.life ?? []).some((l) => l.type === ev.type && l.from === from))
          const later = chs.filter((c) => !(c.agent ?? []).some((a) => a.event === ev.type))
          if (later.length) {
            rows.push({ who: p.id, type: ev.type, label: ev.label, later: later.map((c) => c.n), missedLater: later.filter(missed).length })
            if (ev.said && quotes.length < 2) quotes.push({ who: p.name, ch: ev.first, text: ev.said })
          }
        }
      }
      if (!rows.length) return null
      const n = rows.reduce((s, r) => s + r.later.length, 0)
      return {
        people: [...new Set(rows.map((r) => r.who))], instances: n,
        line: `${plural(n, 'chapter')} on later days of a known event got no change (${rows.slice(0, 3).map((r) => `${nameOf(d, r.who)} ${r.label.toLowerCase()} ${span(r.later)}`).join(', ')}${rows.length > 3 ? ', …' : ''}).`,
        detail: rows.map((r) => `${nameOf(d, r.who)} · ${r.label}: ${span(r.later)} without an event action${r.missedLater ? `, ${r.missedLater} with a missed day` : ''}`),
        quotes,
      }
    },
  },
  {
    id: 'untold-event',
    name: 'Notice a hard time nobody told us about',
    why: 'Hard days nobody mentioned went unnoticed.',
    status: 'missing',
    statusNote: 'Nothing in the app picks up a hard day the person did not mention and the calendar does not show. Closest: the “welcome back” moment after two missed days.',
    code: [{ path: 'src/v15/coach.ts', has: "kind: 'missed'", note: 'Closest: welcome back after 2+ days' }],
    metrics: ['People', 'Safety'], severity: 2, basis: 'run', step: 'research',
    restsOn: 'Life events are assumption A-life; whether the app could have known is the open question.',
    detect: (d) => {
      const rows: { who: string; label: string; chs: number[]; missed: number }[] = []
      for (const p of d.personas) {
        const told = new Set(p.chapters.flatMap((c) => c.log.filter((e) => e.event).map((e) => `${e.event!.type}|${e.event!.from}`)))
        const byEv = new Map<string, { label: string; chs: Chapter[] }>()
        for (const c of p.chapters) for (const l of c.life ?? []) {
          const k = `${l.type}|${l.from}`
          if (told.has(k)) continue
          const x = byEv.get(k) ?? { label: l.label, chs: [] }
          x.chs.push(c)
          byEv.set(k, x)
        }
        for (const x of byEv.values()) rows.push({ who: p.id, label: x.label, chs: x.chs.map((c) => c.n), missed: x.chs.filter(missed).length })
      }
      if (!rows.length) return null
      const n = rows.reduce((s, r) => s + r.chs.length, 0), m = rows.reduce((s, r) => s + r.missed, 0)
      return {
        people: [...new Set(rows.map((r) => r.who))], instances: n,
        line: `${plural(n, 'chapter')} fell in a hard time the app never heard of (${rows.map((r) => `${nameOf(d, r.who)}: ${r.label.toLowerCase()} ${span(r.chs)}`).join(', ')}); ${m} had a missed day.`,
        detail: [...rows.map((r) => `${nameOf(d, r.who)} · ${r.label}: ${span(r.chs)}, not told, not in the calendar${r.missed ? `, ${r.missed} missed` : ''}`), 'Association only: the run cannot say the event caused the miss.'],
        quotes: [],
      }
    },
  },
  {
    id: 'win-back',
    name: 'A different way back after missed days',
    why: 'People who missed days got the same reminder, then stopped.',
    status: 'partial',
    statusNote: 'The app’s “welcome back” moment fires after two missed days and offers the same chapter at the same length; in the run the same reminder line repeats each missed day until the journey ends.',
    code: [{ path: 'src/v15/coach.ts', has: "kind: 'missed'", note: 'Welcome back: same length' }],
    metrics: ['People'], severity: 3, basis: 'run', step: 'design',
    restsOn: 'Play chances and the 3-missed-days stop are our persona rules; the reminders are the product’s.',
    detect: (d) => {
      const gone = d.personas.filter((p) => p.end.outcome === 'drop' && /missed \d+ days/.test(p.end.rule))
      if (!gone.length) return null
      const why = { question: 0, long: 0, life: 0, shift: 0 }
      const lines = new Set<string>()
      for (const p of gone) {
        const c = p.chapters.find((x) => x.n === p.end.ch) ?? p.chapters[p.chapters.length - 1]
        const r = c.play.rule
        if (/unanswered/.test(r)) why.question++
        if (/min > \d+ min/.test(r)) why.long++
        if (/life event/.test(r)) why.life++
        if (/night-shift/.test(r)) why.shift++
        for (const x of c.reminders) lines.add(x.text.replace(/\s*\(.*\)\s*$/, ''))
      }
      const before = [why.question && `an unanswered question ${why.question}`, why.long && `a chapter longer than they like ${why.long}`, why.shift && `night shifts ${why.shift}`, why.life && `a life event ${why.life}`].filter(Boolean).join(', ')
      return {
        people: gone.map((p) => p.id), instances: gone.reduce((s, p) => s + (p.chapters.find((x) => x.n === p.end.ch)?.play.attempts.filter((a) => !a.ok).length ?? 0), 0),
        line: `${gone.length} of ${d.personas.length} stopped after missed days (${gone.map((p) => `${p.name} ch ${p.end.ch}`).join(', ')}); each got the same reminder line.`,
        detail: [`Just before the stop: ${before || 'nothing else in the rule'}.`, `Reminder lines sent: ${[...lines].map((x) => `“${x}”`).join(' · ')}`],
        quotes: [],
      }
    },
  },
  {
    id: 'tap-first',
    name: 'Tap to answer first, typing optional',
    why: 'Typed questions go unanswered more often than taps.',
    status: 'partial',
    statusNote: 'The app already asks by taps in places (the kickstart’s two questions, chips in chat); the chapter playbook still opens with a typed question.',
    code: [
      { path: 'src/v15/KickstartV15.tsx', has: 'data-v15-kick-goal', note: 'Kickstart: tap answers' },
      { path: 'docs/simulation/board/v4/bo-actions.json', has: '"001"', note: 'Playbook 001: typed first question' },
    ],
    metrics: ['People'], severity: 2, basis: 'rule', step: 'design',
    restsOn: 'Our persona rule lowers the play chance by 0.10 per unanswered question, so this evidence is partly circular.',
    detect: (d) => {
      let asked = 0, ok = 0
      const chs: { who: string; ch: number }[] = []
      for (const p of d.personas) for (const c of p.chapters) {
        for (const e of c.log) if (e.ui === 'typed') { asked++; if (e.reply?.t) ok++ }
        if (missed(c) && /unanswered before-chapter question/.test(c.play.rule)) chs.push({ who: p.id, ch: c.n })
      }
      if (!asked || !chs.length) return null
      const people = [...new Set(chs.map((x) => x.who))]
      const quotes = personaMessages(d).filter((m) => m.intent === 'not now' && m.e.ui === 'typed').slice(0, 2).map((m) => ({ who: nameOf(d, m.who), ch: m.ch, text: m.text }))
      return {
        people, instances: chs.length,
        line: `Typed questions answered ${ok} of ${asked}; ${plural(chs.length, 'chapter')} with a missed day followed an unanswered question (${names(d, people)}).`,
        detail: [`Chapters: ${chs.map((x) => `${nameOf(d, x.who)} ch ${x.ch}`).join(', ')}`],
        quotes,
      }
    },
  },
  {
    id: 'answer-back',
    name: 'Answer a question the person asks back',
    why: 'Questions people ask back have no step that answers them.',
    status: 'partial',
    statusNote: 'People can type to Aurelia (the ask bar), but the chat is mock. Since J423 the simulation’s coach answers from a short written bank (simulation only); the product has no such step.',
    code: [
      { path: 'src/v14/askDock.ts', has: 'ASK_DOCK', note: 'Ask bar: a place to ask' },
      { path: 'docs/simulation/board/series-b/iteration1/compose.mjs', has: 'const ANSWER_BACK', note: 'Simulation only: written answers to questions back (J423)' },
    ],
    metrics: ['People', 'AI'], severity: 2, basis: 'run', step: 'design',
    restsOn: 'Persona lines from the run’s answer banks.',
    detect: (d) => {
      const qs = personaMessages(d).filter((m) => m.intent === 'question back')
      if (!qs.length) return null
      const bank = qs.filter((m) => !!m.next?.answersBack || (m.next?.reply?.rule ?? '').includes('answers what the person said'))
      const open = qs.filter((m) => !bank.includes(m))
      return {
        people: [...new Set(qs.map((m) => m.who))], instances: qs.length,
        line: `${plural(qs.length, 'question')} back: ${bank.length} answered by the simulation’s written bank, ${open.length} not answered; the product has no step that answers them.`,
        detail: qs.map((m) => `${nameOf(d, m.who)} ch ${m.ch}: next message “${m.next?.text ?? '—'}”${bank.includes(m) ? ' (written answer)' : ''}`),
        quotes: qs.slice(0, 2).map((m) => ({ who: nameOf(d, m.who), ch: m.ch, text: m.text })),
      }
    },
  },
  {
    id: 'pattern-persists',
    name: 'Offer a change when the same pattern keeps showing',
    why: 'The same pattern kept showing, and the plan stayed the same.',
    status: 'partial',
    statusNote: 'An insight shows once and is held while unchanged; the app’s “stall” moment proposes a change only for flat check-ins, not for a data pattern that keeps firing.',
    code: [
      { path: 'docs/simulation/board/series-b/iteration1/simulate.mjs', has: 'export const isFresh', note: 'Insight once (held while unchanged)' },
      { path: 'src/v15/coach.ts', has: 'export function isStalled', note: 'Stall: check-ins only' },
    ],
    metrics: ['AI', 'People'], severity: 2, basis: 'system', step: 'design',
    restsOn: 'The brain’s own decisions in the run (fired, shown, held).',
    detect: (d) => {
      const by = new Map<string, { who: string; rule: string; fired: number; held: number }>()
      for (const p of d.personas) for (const c of p.chapters) for (const x of c.data?.decisions ?? []) {
        if (x.type !== 'insight') continue
        const k = `${p.id}|${x.rule}`
        const r = by.get(k) ?? { who: p.id, rule: x.rule, fired: 0, held: 0 }
        r.fired++
        if (x.held) r.held++
        by.set(k, r)
      }
      const rows = [...by.values()].filter((r) => r.held >= 3)
      if (!rows.length) return null
      return {
        people: [...new Set(rows.map((r) => r.who))], instances: rows.reduce((s, r) => s + r.held, 0),
        line: rows.map((r) => `${nameOf(d, r.who)}: “${ruleById(r.rule)?.label ?? r.rule}” held ${r.held} of ${r.fired} times`).join('; ') + '; the plan did not change.',
        detail: ['Held = the same insight fired again unchanged, so it was not shown again (Iteration 3rd’s “insight once”).'],
        quotes: [],
      }
    },
  },
  {
    id: 'unread-signals',
    name: 'Use the signals people already connect',
    why: 'Connected apps send signals we never read.',
    status: 'partial',
    statusNote: 'The source catalogue lists what each platform gives; several are marked “No rule yet” or “Not read yet”.',
    code: [{ path: 'src/admin/data/sourceFeatures.ts', has: 'No rule yet', note: 'Features without a rule' }],
    metrics: ['AI'], severity: 1, basis: 'run', step: 'design',
    restsOn: 'Which persona has which source is our assumption table; the unread list is the product’s.',
    detect: (d) => {
      const rows: { src: string; feats: string[]; people: string[] }[] = []
      const ids = [...new Set(d.personas.flatMap((p) => p.sources ?? []))]
      for (const id of ids) {
        const feats = (SOURCE_FEATURES[id] ?? []).filter((f) => !f.never && ['collected', 'not-used'].includes(featureChain(f).state) && f.note && !/sensitive/i.test(f.note)).map((f) => f.name)
        if (feats.length) rows.push({ src: sourceById(id)?.name ?? id, feats, people: d.personas.filter((p) => p.sources?.includes(id)).map((p) => p.id) })
      }
      if (!rows.length) return null
      return {
        people: [...new Set(rows.flatMap((r) => r.people))], instances: rows.reduce((s, r) => s + r.feats.length * r.people.length, 0),
        line: rows.map((r) => `${r.src} (${names(d, r.people)}): ${r.feats.join(', ')} given, not read`).join('; ') + '.',
        detail: ['Only features with a known reason are listed (“No rule yet”, a caveat); sensitive ones we never read are left out.'],
        quotes: [],
      }
    },
  },
  {
    id: 'untested-rules',
    name: 'Test the stress and energy rules on someone',
    why: 'No one connects a source for the stress and energy rules.',
    status: 'exists',
    statusNote: 'The rules exist, but no person in the run connects a source that gives their signals, so they never fired.',
    code: [{ path: 'src/admin/data/signalRules.ts', has: "'high-stress'", note: 'Rules exist' }],
    metrics: ['AI'], severity: 1, basis: 'run', step: 'research',
    restsOn: 'Which persona has which source is our assumption table.',
    detect: (d) => {
      const fired = new Set(d.personas.flatMap((p) => p.chapters.flatMap((c) => (c.data?.decisions ?? []).map((x) => x.rule))))
      const have = new Set(d.personas.flatMap((p) => p.sources ?? []))
      const never = Object.entries(RULE_SIGNALS).filter(([id, sig]) => !fired.has(id) && !DATA_SOURCES.some((s) => have.has(s.id) && s.signals.some((x) => sig.includes(x))))
      if (!never.length) return null
      const areas = new Set(never.flatMap(([id]) => areasForRule(id)))
      const people = d.personas.filter((p) => areas.has('Any area') || areas.has(GOAL_AREA[p.flip])).map((p) => p.id)
      const givers = (sig: string[]) => DATA_SOURCES.filter((s) => s.signals.some((x) => sig.includes(x))).map((s) => s.name)
      return {
        people, instances: never.length,
        line: `Never fired: ${never.map(([id]) => ruleById(id)?.label ?? id).join(', ')}; no one connects ${[...new Set(never.flatMap(([, s]) => givers(s)))].slice(0, 3).join(' or ')}.`,
        detail: [...never.map(([id, s]) => `${ruleById(id)?.label ?? id}: reads ${s.join(', ')}; given by ${givers(s).join(', ') || 'no source'}`), `Reach = people whose StateFlip the rules speak to (${names(d, people)}).`],
        quotes: [],
      }
    },
  },
  {
    id: 'thin-catalogue',
    name: 'More practices where the catalogue is thin',
    why: 'Some stages have too few practices to choose from.',
    status: 'partial',
    statusNote: 'The catalogue has Wellness practices for every StateFlip area and stage, but some stages have fewer than the learner’s shortlist.',
    code: [{ path: 'docs/simulation/board/series-b/iteration4/simulate.mjs', has: 'POOL', note: 'Pool rule over the catalogue' }],
    metrics: ['AI'], severity: 2, basis: 'system', step: 'research', review: 'Wellness reviewer',
    restsOn: 'Catalogue counts per StateFlip area and stage (the iteration’s pool table).',
    detect: (d) => {
      const it = d.iteration
      const wide = it?.attempts?.[0]?.pool ?? it?.pool
      const short = it?.pool?.shortlist
      if (!wide || !short) return null
      const thin = wide.rows.filter((r) => r.size < short)
      if (!thin.length) return null
      const sizes = wide.rows.filter((r) => r.size >= short).map((r) => r.size)
      const keys = new Set(thin.map((r) => r.plan))
      const people = d.personas.filter((p) => keys.has(p.plan.key)).map((p) => p.id)
      const label = (plan: string) => plan.split('|').map((x) => x.replace('-', ' ')).join(' · ')
      return {
        people, instances: thin.length,
        line: `${[...new Set(thin.map((r) => `${r.plan.split('|')[0].replace('-', ' ')} · ${r.stage}: ${r.size}`))].join('; ')} practices in the whole catalogue, under the shortlist of ${short} (others ${Math.min(...sizes)}–${Math.max(...sizes)}).`,
        detail: [...thin.map((r) => `${label(r.plan)} · ${r.stage}: ${r.size} candidates, ${r.own} from the plan`), `People on those plans: ${names(d, people)}.`],
        quotes: [],
      }
    },
  },
]

/** The analysis: every detector over the run, then the pre-written priority. */
export function featureNeeds(d: SimData): FeatureNeedsReport {
  const people = d.personas.length
  const needs: FeatureNeed[] = []
  const checked: FeatureNeedsReport['checked'] = []
  for (const def of NEED_DEFS) {
    const { detect, ...meta } = def
    const ev = detect(d)
    if (!ev) { checked.push({ id: def.id, name: def.name, why: 'No evidence in this run' }); continue }
    const reach = people ? ev.people.length / people : 0
    const confidence = confidenceOf(ev.people.length, ev.instances, def.basis)
    needs.push({ ...meta, ...ev, reach, confidence, priority: priorityOf(reach, def.severity, confidence), thin: ev.people.length < 2 && ev.instances < 5 })
  }
  const ac = d.iteration?.needsAcross
  if (ac) applyAcross(needs, checked, ac.feature, ac.seeds, (id) => { const { detect: _d, ...m } = NEED_DEFS.find((x) => x.id === id)!; void _d; return { ...m, people: [], instances: 0, line: '', detail: [], quotes: [], reach: 0, confidence: 'low' as Confidence, priority: 0, thin: true } })
  needs.sort((a, b) => b.priority - a.priority || STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || NEED_DEFS.findIndex((x) => x.id === a.id) - NEED_DEFS.findIndex((x) => x.id === b.id))
  const msgs = personaMessages(d)
  const byIntent: Record<MessageIntent, number> = { answer: 0, 'question back': 0, 'life context': 0, 'not now': 0 }
  for (const m of msgs) byIntent[m.intent]++
  return { needs, checked, messages: { total: msgs.length, byIntent }, people }
}

/**
 * J430 (the review: "ranked from one seed"): when the run carries every seed (`needsAcross`, computed by the generator
 * with this same function on each seed), a need's reach and priority become the means over all seeds (0 where a seed
 * did not show it) and it carries how many seeds showed it. The evidence, quotes and confidence stay seed iter1's; a need
 * not seen at iter1 but seen elsewhere is listed with that said. A need seen in no seed stays under "checked".
 */
export function applyAcross<N extends { id: string; reach: number; priority: number; across?: AcrossNote; line: string; detail: string[] }>(needs: N[], checked: { id: string; why: string }[], rows: NeedAcross[], seeds: number, fresh: (id: string) => N): void {
  for (const n of needs) {
    const a = rows.find((x) => x.id === n.id)
    n.across = { seen: a?.seen ?? 0, seeds, rankMin: a?.rankMin ?? null, rankMedian: a?.rankMedian ?? null, rankMax: a?.rankMax ?? null, seedPriority: n.priority }
    n.reach = a?.reach ?? 0
    n.priority = Math.round(a?.priority ?? 0)
  }
  for (const a of rows) {
    if (needs.some((n) => n.id === a.id) || !a.seen) continue
    const i = checked.findIndex((c) => c.id === a.id)
    if (i < 0) continue
    checked.splice(i, 1)
    const n = fresh(a.id)
    n.reach = a.reach
    n.priority = Math.round(a.priority)
    n.line = `Not in seed iter1; found in ${a.seen} of ${seeds} seeds.`
    n.detail = [`Seen in ${a.seen} of ${seeds} seeds of this run; no example at seed iter1, so no quote.`]
    n.across = { seen: a.seen, seeds, rankMin: a.rankMin, rankMedian: a.rankMedian, rankMax: a.rankMax, seedPriority: null }
    needs.push(n)
  }
}

/** J428: Next iteration → Features to build: the needs that are missing or partial, in priority order. */
export const toBuild = (needs: FeatureNeed[]) => needs.filter((n) => n.status !== 'exists')
/**
 * J428: how many cards of a priority-ordered list go on top of the Next tab: every High and Medium one; if there is
 * none, the first 3 (up to the list's length). The rest sit behind See all. The tab's summary counts the same set.
 */
export const onTop = (levels: PriorityLevel[]) => { const n = levels.filter((l) => l !== 'Low').length; return n || Math.min(3, levels.length) }

/** One line: "3 missing, 5 partial — top need: …". */
export function needsSummary(r: FeatureNeedsReport): string {
  const c = (s: NeedStatus) => r.needs.filter((n) => n.status === s).length
  const parts = [c('missing') && `${c('missing')} missing`, c('partial') && `${c('partial')} partial`, c('exists') && `${c('exists')} exist${c('exists') === 1 ? 's' : ''}`].filter(Boolean).join(', ')
  return r.needs.length ? `${parts} — top need: ${r.needs[0].name}` : 'No feature need found in this run'
}


