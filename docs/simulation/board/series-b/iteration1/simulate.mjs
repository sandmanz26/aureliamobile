// Simulation board, Series B · Iteration 1 (baseline, J-entry in docs/WORK-JOURNAL.md): the restart of the
// iterations. Same 10 personas, engine, rules and seed ("iter1") as Series A (../../iteration2/simulate.mjs), with:
//   - the plan per persona from the brain's planForBadState (explicit bad state, iteration 2's pairing table);
//   - the business owner's ORIGINAL playbook (slot 1 is a typed question; no chips change: this is a baseline);
//   - data sources as the new input: each persona's connected sources (./sources.mjs, an assumption), a seeded signal
//     series from src/admin/data/simulation/personaSignals.ts, and the brain's decideFromSignals
//     (src/admin/data/signalRules.ts) run every chapter on the recent signals, under the persona's consent.
// The brain's decisions enter ONLY where it says so: insight cards carry its insight text; a dose-down shortens the
// chapter (so the existing chapter-length vs persona-limit play rule sees it); its reminder time moves the reminder
// (so the existing reminder-clash rule sees it); missing data adds a typed ask. Persona response rules are unchanged.
// A control (same everything, no data sources) is run for attribution; it must equal Series A iteration 2's control.
// Deterministic: seeded rolls, written rules, no AI playing personas. Run from the repo root:
//   node docs/simulation/board/series-b/iteration1/simulate.mjs           (writes)
//   node docs/simulation/board/series-b/iteration1/simulate.mjs --check   (reruns and compares, writes nothing)
//   -> docs/simulation/board/series-b/iteration1/sim.json, control.json and src/admin/data/simulation/seriesB-iteration1.json
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { T, AGENTS, slotOf } from '../../v4/templates.mjs'
import { PERSONAS } from '../../v4/personas.mjs'
import { BAD_STATES } from '../../iteration2/badStates.mjs'
import { SOURCES } from './sources.mjs'
import { VOICES, ANSWERS, INTENT_OF, REALISM, pickLine } from './voices.mjs'
import { MORE, LONG, STORY, QMORE, lengthOf, joinLine } from './lengths.mjs'
// Iteration 3rd (J418): life events (assumption A-life) and how people really answer; used only under the 3rd's switches.
import { lifeOf, activeOn, TELL_EXTRA, TELL_MAX } from '../iteration3/life.mjs'
import { STYLE, DEFLECT, ASIDE, EVENT_MSG, typo, FORMATS, FACES, WORDS, bandOf, READING, ASK } from '../iteration3/voices3.mjs'
// J423 / U316: the coach's turn composer (MODE.compose).
import * as CK from './compose.mjs'
// J428: the natural layer (MODE.natural): the coach's words (./coach.mjs) and the person's texting (./natural.mjs).
import * as CO from './coach.mjs'
import * as NAT from './natural.mjs'
import { FEEL_MEMORY } from './natural.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const v4 = resolve(here, '../../v4')
const root = resolve(here, '../../../../..')
const brain = JSON.parse(readFileSync(resolve(v4, 'brain.json'), 'utf8'))
const BO = JSON.parse(readFileSync(resolve(v4, 'bo-actions.json'), 'utf8'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const { steer } = await server.ssrLoadModule('/src/admin/data/checkInSteer.ts')
const { TOLERANCE_DAYS } = await server.ssrLoadModule('/src/admin/data/chapterRepetition.ts')
const { flipFacts } = await server.ssrLoadModule('/src/v14/proto/scenarioGraph.ts')
const { planForBadState } = await server.ssrLoadModule('/src/admin/data/badStatePlan.ts')
const { akps, norm, akpsForFlip } = await server.ssrLoadModule('/src/admin/data/akps.ts')
const { simulatedSignals } = await server.ssrLoadModule('/src/admin/data/simulation/personaSignals.ts')
const { decideFromSignals, ruleById } = await server.ssrLoadModule('/src/admin/data/signalRules.ts')
const { routineOf, clashes, hhmm } = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
// U308: the pipelined evaluation loop (learned weights, Thompson choice) for the learned-weights variant.
const { Learner, RESP_MOOD, RESP_PLAY, RESP_SHARED, SUPPORT_SHARE, CREDIT_LABEL, responsiveness } = await server.ssrLoadModule('/src/admin/data/simulation/learningLoop.ts')
// U309: the board's own measures, run per seed here so the multi-seed table is computed once and committed.
const LM = await server.ssrLoadModule('/src/admin/data/simulation/learning.ts')
const AW = await server.ssrLoadModule('/src/brain/akpWeights.ts')
const FAM = { script: 'Script', voice: 'Voice', music: 'Music', image: 'Image' }
const byNorm = new Map()
for (const a of akps()) if (!byNorm.has(norm(a.name))) byNorm.set(norm(a.name), a)
// J423: a practice's name by id, for the brain's steer sentence (the wide pool's leads are not in the plan's own list).
const byId = new Map(akps().map((a) => [a.id, a]))
const leadAkpOf = (name) => { const a = byNorm.get(norm(name)); return a ? { id: a.id, name: a.name, family: a.family, dim: FAM[a.family] ?? a.family } : null }

/* ---------- the plan of each bad state (from the brain) ---------- */
const shapeKey = (b) => `${b.goal}|${b.severity}|${b.trigger}`
const PLANS = {}
for (const b of Object.values(BAD_STATES)) {
  const key = shapeKey(b)
  if (PLANS[key]) continue
  const f = flipFacts(b.goal, { severity: b.severity, trigger: b.trigger })
  const bp = planForBadState({ flipId: b.flipId, severity: b.severity, trigger: b.trigger })
  if (bp.flipChapter !== f.flipChapter) throw new Error(`flip chapter disagrees for ${key}`)
  const leadAkps = {}
  for (const c of f.chapters) leadAkps[c.lead] = leadAkpOf(c.lead)
  PLANS[key] = {
    ...f, key, goal: b.goal, severity: b.severity, trigger: b.trigger, triggerLabel: bp.trigger?.label ?? null,
    start: bp.start, difficulty: bp.difficulty, planStages: bp.stages,
    leadsByLayer: Object.fromEntries(Object.entries(bp.leads).map(([l, xs]) => [l, xs.map((x) => x.name)])),
    leadAkps, kit: brain.plans[b.goal].kit,
    // The change sheet's experiment pool (J408): Voice/Music/Image AKPs that serve this StateFlip in the catalogue
    // (akpsForFlip), plus the brain's sleep chapter-1 graph for a sleep plan. Kit items and brain tweaks are left out.
    expPool: (() => {
      const tw = new Set(brain.tweaks.map((t) => t.id))
      const kit = new Set(brain.plans[b.goal].kit.map((k) => k.id))
      const out = []
      for (const a of akpsForFlip(f.flip)) if (FAM[a.family] && a.family !== 'script') out.push({ id: a.id, name: a.name, dim: FAM[a.family], from: `serves ${f.flip} in the AKP catalogue` })
      if (b.goal === 'sleep') for (const n of brain.sleepCh1.nodes) if (n.dim !== 'Script') out.push({ id: n.id, name: n.name, dim: n.dim, from: 'in the brain’s sleep chapter-1 graph' })
      const seen = new Set()
      return out.filter((x) => !tw.has(x.id) && !kit.has(x.id) && !seen.has(x.id) && seen.add(x.id))
    })(),
  }
}
await server.close()

/* ---------- seeded rolls (identical to iteration 1, seed "iter1") ---------- */
// U309: the seed is a variable so the learned-weights variant can be re-run under other seeds (multi-seed). Every
// committed file is written with SEED = 'iter1'; only the multi-seed block at the end sets another and puts it back.
let SEED = 'iter1'
// Iteration 2nd (J416 / U310): this engine is shared with ../iteration2/simulate.mjs, which imports it. Two switches, both
// off for Iteration 1st (so every file it writes stays byte-identical):
//   MODE.every       the one change of Iteration 2nd: when the brain has insights in a chapter and no playbook card
//                    carries them, that chapter's After window opens with an insight card that does.
//   MODE.cardEffect  ASSUMPTION A-card (set on 18 Dec 2026 before Iteration 2nd was ever run, hidden from the brain, never
//                    tuned): no persona rule reads a card, so this labelled rule is the only way a card can matter.
//                    After a played chapter whose cards showed an insight the person had not seen before, the next
//                    chapter's play chance is CARD_NEW higher; if every insight shown was one they had seen, CARD_REPEAT.
let MODE = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false, compose: true, natural: true, nb: { chipPref: false, typedYes: false, memoryFeel: false, convo: false } }
// J428 (the product owner: "a simulation should be like a person talking with an agent"):
//   natural   ON for every Series B run with data sources (both arms, 20 seeds, the variants, the power check); OFF with
//             the composer for the Series A reproduction checks. Words and timing only (Phase A): the coach listens,
//             remembers, fits the person and the hour (./coach.mjs, ./reflect.mjs); the person texts like themselves
//             (./natural.mjs: case, bubbles, typos and fixes, think and typing time, writing first where the outcome
//             is already decided). New roll keys only (`|nx…`); docs/simulation/board/series-b/audit/strip-compare.mjs
//             proves every outcome, verdict and power number is unchanged.
//   nb        Phase B, each pre-registered in docs/requests/J428-simulator-natural-conversation.md and switched on one at a time; these may move
//             numbers: chipPref (B1), typedYes (B2), memoryFeel (B3), convo (B4).
// J423 / U316 (the product owner: "completely unreasonable and not natural"):
//   compose   ON for every Series B run from J423 (all four iterations and the power check were regenerated with it).
//             The coach's turn composer (./compose.mjs): one consent per chapter, last; at most two bubbles and one
//             question per turn; the branch follows the answer; agents merged by priority; the chapter named naturally;
//             a question the person asks back is answered. OFF only for the Series A reproduction checks below, which
//             prove the engine without it is unchanged byte for byte.
// Iteration 3rd (J418 / U311): six more switches, all off for Iterations 1st and 2nd (their files stay byte-identical).
//   life      ASSUMPTION A-life (../iteration3/life.mjs, set before the first run): seeded life events per person that
//             move the play chance, the mood before and the typed-answer chance on the days they are on. Reality: the
//             control gets it too.
//   real      how people really answer (../iteration3/voices3.mjs): non-answers, answering a different thing on event
//             days, rare typos, late replies, and an unprompted message when an event starts. Content and timing only:
//             new roll keys, no play or answer roll moves. Reality: the control gets it too.
//   formats   the check-in asked in rotating formats (face, word, now and then a number); the brain reads a band.
//   variety   AI replies as varied as the app's chat: a plan card, a weekly data card, ranking bars, titled insight
//             cards, Apply / Review changes on the change message.
//   once      an insight card shows an insight once, and again only when it changed (Iteration 2nd's lesson).
//   agent     the Insight agent owns insights and known life events: card or hold, a shorter chapter, a reminder shift.
export const CHANGED_BY = 2
export const CARD_NEW = 0.04
export const CARD_REPEAT = -0.02
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
function roll(key) { let t = (hash(SEED + '|' + key) + 0x6d2b79f5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return Math.round((((t ^ (t >>> 14)) >>> 0) / 4294967296) * 1000) / 1000 }
const r2 = (x) => Math.round(x * 100) / 100
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

/* ---------- mapping: business-owner chapters (1-20) onto N brain chapters ----------
 * Iteration 1's rule, generalised to any N per stage:
 *  - a stage with no brain chapters (a mild start begins past it) hands its business-owner chapters to the next stage;
 *  - n >= m (brain chapters >= business-owner chapters): iteration 1's rule unchanged (extra chapters repeat the one
 *    before: deloads first, then the most revisited, earliest on a tie; never a stage's first or last chapter);
 *  - n < m: brain chapter i takes business-owner chapters floor(i·m/n) .. floor((i+1)·m/n)−1 ("merge"), in order.
 * Every business-owner chapter therefore lands on at least one brain chapter, and chapter 20 on the flip chapter. */
const BO_STAGE = { mood: [1, 7], habit: [8, 14], skill: [15, 20] }
export function mapPlan(plan) {
  const map = {}
  let carry = []
  for (const layer of ['mood', 'habit', 'skill']) {
    const chs = plan.chapters.filter((c) => c.layer === layer)
    const [a, b] = BO_STAGE[layer]
    const bos = [...carry, ...Array.from({ length: b - a + 1 }, (_, i) => a + i)]
    if (!chs.length) { carry = bos; continue }
    carry = []
    const m = bos.length, n = chs.length
    if (n >= m) {
      const k = n - m
      const cand = chs.slice(1, -1).map((c, i) => ({ c, i })).sort((x, y) => (y.c.kind === 'deload') - (x.c.kind === 'deload') || y.c.revisits - x.c.revisits || x.c.n - y.c.n)
      const rep = new Set(cand.slice(0, k).map((x) => x.c.n))
      let i = -1
      for (const c of chs) { const r = rep.has(c.n); if (!r) i++; map[c.n] = { bo: bos[i], repeat: r, why: r ? (c.kind === 'deload' ? 'deload' : 'revisit') : 'advance' } }
    } else {
      chs.forEach((c, i) => {
        const group = bos.slice(Math.floor((i * m) / n), Math.floor(((i + 1) * m) / n))
        map[c.n] = group.length > 1 ? { bo: group[0], bos: group, repeat: false, why: 'merge' } : { bo: group[0], repeat: false, why: 'advance' }
      })
    }
  }
  if (carry.length) throw new Error('business-owner chapters left without a brain chapter')
  return map
}
const bosOf = (m) => m.bos ?? [m.bo]
/** J423: a log entry reaches a playbook action when it is that action or carries it merged or folded into it. */
export const reaches = (e, id) => e.id === id || !!e.merged?.includes(id) || !!e.folded?.includes(id)

/* ---------- AKPs (unchanged) ---------- */
const TW = Object.fromEntries(brain.tweaks.map((t) => [t.label, t]))
function offerTweaks(flip, applied) {
  const want = flip === 'sleep' || flip === 'anxiety' ? ['Fewer words, slower voice', 'Slower music', 'Softer bed: pink noise', 'Longer exhale, no holds', 'Warmer, lower voice'] : ['Fewer words, slower voice', 'Steadier pulse', 'Softer bed: felt piano', 'Warmer, lower voice', 'Clearer voice']
  return want.filter((l) => !applied.some((a) => a.label === l)).slice(0, 3).map((l) => TW[l])
}
function chapterAkps(plan, ch, lead, tweaks) {
  const out = []
  const la = plan.leadAkps[lead]
  out.push(la ? { dim: 'Script', id: la.id, name: la.name, src: 'lead' } : { dim: 'Script', id: null, name: lead, src: 'missing' })
  for (const k of plan.kit.filter((x) => x.dim !== 'Script')) {
    const t = [...tweaks].reverse().find((x) => x.dim === k.dim && k.dim !== 'Script')
    out.push(t ? { dim: t.dim, id: t.id, name: t.name, src: 'tweak', replaced: k.id } : { ...k, src: 'kit' })
  }
  for (const t of tweaks.filter((x) => x.dim === 'Script')) out.push({ dim: 'Script', id: t.id, name: t.name, src: 'tweak' })
  if ((plan.goal ?? plan.key) === 'sleep' && ch === 1) for (const n of brain.sleepCh1.nodes) if (!out.some((o) => o.id === n.id)) out.push({ dim: n.dim, id: n.id, name: n.name, src: 'ch1graph' })
  return out
}

function render(tpl, v, flip) {
  return tpl.replace(/\[\[(.*?)\|\|(.*?)\]\]/g, (_, s, o) => (flip === 'sleep' ? s : o)).replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? `{${k}}`)).replace(/^./, (c) => c.toUpperCase())
}
const mood = (h) => (h.length ? h[h.length - 1] : null)

/* ---------- the brain's data-source decisions for one chapter ---------- */
// Journey day 1 is Monday 5 Jan 2026 (the board's own assumption in toThread.ts).
const DAY1 = Date.UTC(2026, 0, 5)
const dateOf = (dayN) => new Date(DAY1 + (dayN - 1) * 86400000).toISOString().slice(0, 10)
const dayNOf = (date) => Math.round((Date.parse(`${date}T00:00:00Z`) - DAY1) / 86400000) + 1
// The signals each rule reads (from signalRules.ts), so Behind the scenes can show the values that caused it.
const RULE_SIGNALS = {
  'late-workout': ['training.late_workout', 'sleep.latency'], 'late-tasks': ['tasks.late_open', 'tasks.overdue'], 'late-events': ['calendar.late_events'],
  'high-stress': ['stress.level'], 'low-energy': ['energy.bodyBattery'], 'poor-recovery': ['hrv.rmssd', 'hr.resting'], 'dose-down': ['energy.bodyBattery', 'hrv.rmssd', 'hr.resting'],
  'already-ok': ['sleep.duration', 'sleep.latency'], missing: [],
}
function brainDecide(P, data, dayN, minutes, history) {
  const today = dateOf(dayN)
  const r = routineOf(P)
  const lastH = mood(history)
  // "I'm already ok": the person's own last after-chapter score of 7 or more counts as saying they feel ok (our reading).
  const selfReport = lastH && lastH.after >= 7 ? { feeling: 'ok' } : undefined
  const readings = data.readings.filter((x) => x.day <= today)
  const dec = decideFromSignals({ now: `${today}T${hhmm(r.chat)}:00`, readings, consent: data.consent, badState: data.badState, selfReport, nextChapterMinutes: minutes, usualReminder: r.reminder })
  const t0 = Date.parse(`${today}T00:00:00Z`)
  const usable = readings.filter((x) => data.consent[x.source] === 'connected' && t0 - Date.parse(`${x.day}T00:00:00Z`) < 7 * 86400000)
  const vals = (ids) => usable.filter((x) => ids.includes(x.signal)).map((x) => ({ signal: x.signal, source: x.source, day: x.day, value: x.value, ...(x.clock === undefined ? {} : { clock: hhmm(x.clock) }) }))
  const decisions = []
  for (const i of dec.insights) decisions.push({ type: 'insight', rule: i.rule, label: ruleById(i.rule).label, text: i.text, trigger: i.triggerLabel, effect: '', values: vals(RULE_SIGNALS[i.rule] ?? []) })
  if (dec.adjustment.doseDown) decisions.push({ type: 'dose-down', rule: 'dose-down', label: ruleById('dose-down').label, text: `Next chapter shorter: ${dec.adjustment.reasons.join(', ')}.`, effect: `${minutes} → ${dec.adjustment.minutes} min`, values: vals(RULE_SIGNALS['dose-down']) })
  if (dec.reminder.at !== r.reminder) {
    const late = /late commitments/.test(dec.reminder.why)
    decisions.push({ type: 'reminder', rule: 'reminder', label: ruleById('reminder').label, text: dec.reminder.why, effect: `Reminder at ${hhmm(dec.reminder.at)} instead of ${hhmm(r.reminder)}`, values: vals(late ? ['calendar.late_events'] : ['sleep.duration']).filter((x) => x.clock) })
  }
  if (dec.missing.action === 'ask') decisions.push({ type: 'missing', rule: 'missing', label: ruleById('missing').label, text: dec.missing.text, effect: 'A typed ask added before the chapter', values: [], stale: dec.missing.staleSources })
  if (dec.alreadyOk) decisions.push({ type: 'already-ok', rule: 'already-ok', label: ruleById('already-ok').label, text: dec.alreadyOk.text, effect: `Signals ${dec.alreadyOk.signals} → ${dec.alreadyOk.action} (a statement; no persona rule picks maintenance, so the plan continues)`, values: vals(RULE_SIGNALS['already-ok']), selfReport: `last after-chapter score ${lastH.after}` })
  return { day: dayN, date: today, used: dec.usedSources, ignored: dec.ignoredSources, decisions, reminderAt: dec.reminder.at, insights: dec.insights, doseDown: dec.adjustment.doseDown ? dec.adjustment.minutes : null, missing: dec.missing.action === 'ask' ? dec.missing.text : null, alreadyOk: dec.alreadyOk?.text ?? null, summary: dataSummary(usable) }
}
const avg = (xs) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null)
function dataSummary(usable) {
  const lines = []
  const sleep = usable.filter((x) => x.signal === 'sleep.duration').map((x) => x.value)
  if (sleep.length) lines.push(`Sleep, last ${sleep.length} nights: ${Math.floor(avg(sleep) / 60)} h ${avg(sleep) % 60} min on average`)
  const ev = usable.filter((x) => x.signal === 'calendar.late_events').reduce((t, x) => t + x.value, 0)
  if (usable.some((x) => x.signal === 'calendar.late_events')) lines.push(`Calendar: ${ev} commitment${ev === 1 ? '' : 's'} past 21:00 this week`)
  const lo = usable.filter((x) => x.signal === 'tasks.late_open' && x.value >= 1).length
  if (usable.some((x) => x.signal === 'tasks.late_open')) lines.push(`Todoist: tasks open at 23:00 on ${lo} night${lo === 1 ? '' : 's'}`)
  return lines
}

/* ---------- the change sheet (J408): the business owner's "+" sheet, filled from this chapter's context ----------
 * "Based on your diagnosis" = the brain tweaks the playbook already offers here (brain.json tweaks for this goal), each
 * shown against the AKP it would replace in THIS chapter's build. "Experiments" = up to 2 AKPs from the plan's pool
 * (expPool) in a dimension this chapter has not changed yet, rotated by chapter number (our assumption). No expected %:
 * the brain holds no measured effect for these AKPs, so none is shown. */
function sheetOf(plan, ch, lead, akpsNow, offer) {
  const now = akpsNow.filter((k) => k.src !== 'ch1graph')
  const cur = (dim) => now.find((k) => k.dim === dim && k.src !== 'lead') ?? null
  const diagnosis = offer.map((t) => { const r = cur(t.dim); return { id: t.id, name: t.name, dim: t.dim, label: t.label, replaces: r ? { id: r.id, name: r.name } : null, basis: `brain tweak for ${plan.goal}` } })
  const have = new Set(now.map((k) => k.id))
  const pool = plan.expPool.filter((x) => !have.has(x.id))
  const fresh = pool.filter((x) => (cur(x.dim)?.src ?? 'kit') === 'kit')
  const base = fresh.length ? fresh : pool
  const experiments = []
  for (let i = 0; i < base.length && experiments.length < 2; i++) { const x = base[(ch + i) % base.length]; if (!experiments.some((y) => y.id === x.id)) experiments.push(x) }
  return { ch, lead, context: `${plan.bad} → ${plan.good}${plan.triggerLabel ? ` · ${plan.triggerLabel}` : ''} · chapter ${ch}: ${lead}`, diagnosis, experiments, expected: null }
}

/* ---------- one persona; `data` is null (no data sources: the control) or the persona's consent and signal series ---------- */
// `lab` (U308, J414) is only set by the learned-weights variant and its control below: `choose` picks the lead AKP
// (the variant's Thompson choice; absent = the playbook), `resp` is the assumed responsiveness r (−1…+1) of this person
// to a lead AKP (hidden from the brain), and `learn` is called after each chapter (predict → score → update weights).
// Without `lab` every line below behaves exactly as before (the --check proves it byte for byte).
function run(P, plan, playbook, data = null, lab = null) {
  const map = mapPlan(plan)
  const st = { tweaks: [], history: [], played: 0, day: 0, nextMinutes: null, nextLead: null, seen: new Set(), cardBoost: 0, told: new Set(), shown: new Map(), ci: 0, week: 0, lastLayer: null, ranked: 0, asked: new Map(), frames: new Set(), used: { consent: new Map(), revisit: new Map(), week: new Map(), insight: new Map(), ack: new Map(), missing: new Map(), ok: new Map(), rating: new Map(), ack2: new Map(), note: new Map() }, ratingN: new Map(), rankDue: false }
  // Iteration 3rd: this person's life events under this seed (none unless MODE.life).
  const LIFE = MODE.life ? lifeOf(P.id, roll) : []
  // J428: the natural layer, for a run with data sources (the persona types from voices.mjs).
  const NX = MODE.natural && MODE.compose && !!data
  const NB = MODE.nb ?? {}
  const FP = NAT.FINGERPRINT[P.id]
  const nx = { used: new Map(), q: new Map(), facts: [], teaser: null, lastBand: null, talk: 0, toks: new Map(), tok: 0, cue: null, lastWords: null }
  const routine = routineOf(P)
  const evening = P.id !== 'lina' && (routine.play >= 17 * 60 || routine.play < 4 * 60)
  const dayFit = (bank) => { if (evening) return bank; const b = bank.filter((x) => !CO.EVENING_WORDS.test(typeof x === 'string' ? x : x.t)); return b.length ? b : bank }
  const say1 = (bank, salt, vals) => CO.pick(dayFit(bank), P.id, nx.used, salt, (t) => (vals ? CO.fill(t, { flip: P.flip, ...vals }) : t))
  /** A token the post-pass turns into what the coach says back to an answer (C1). */
  const ackTok = (e) => { const k = ++nx.tok; nx.toks.set(k, e); return `\u0002${k}\u0002` }
  // Persona voice (J411 / U305, standing rule): with data sources (this run) the persona types from ./voices.mjs; the
  // control keeps Series A's two-line bank so it still equals iteration 2's control byte for byte. Same roll values,
  // so only words change; the note after a mood chip has its own roll key and changes no other roll.
  const V = data ? VOICES[P.id] : null
  const used = new Map()
  // J413 / U307: the bank is picked by what the question asks (INTENT_OF), then by mood; same roll value r.
  const bankOf = (id, sent) => {
    const intent = INTENT_OF[id]
    if (!intent) throw new Error(`typed question ${id} has no intent`)
    return intent === 'feel' ? (NX && NB.memoryFeel ? FEEL_MEMORY[P.id][sent] : V.typed[sent]) : ANSWERS[P.id][intent][sent]
  }
  const typedLine = (id, sent, r) => V ? pickLine(bankOf(id, sent), r, used) : P.bank.typed[sent][Math.floor(r * 2)]
  // U313 (J420, ./lengths.mjs): how long the message is. Mostly the short answer alone; sometimes a sentence or two more,
  // now and then a long one (a vent, some context, a small story), by the person, their mood and a life event that is on.
  // Own roll keys (`|len`, `|lentxt`), content only: the short answer is unchanged and comes first.
  const addOn = (key, { mood, evNow = [], kind = 'typed' }) => {
    if (!V) return null
    const evType = evNow.map((ev) => ev.type).find((t) => STORY[P.id]?.[t])
    const len = lengthOf(P.id, { mood, event: !!evType, kind, r: roll(`${key}|len`) })
    if (len === 'short') return null
    const bank = kind === 'q' ? QMORE[P.id] : kind === 'told' ? (evType ? STORY[P.id][evType] : null) : len === 'long' ? LONG[P.id][mood] : MORE[P.id][mood]
    if (!bank?.length) return null
    return pickLine(bank, roll(`${key}|lentxt`), used)
  }
  const sizeOf = (t) => (t.split(/\s+/).length >= 40 ? 'long' : 'medium')
  // Iteration 3rd (MODE.real): a typed answer the way people really answer: a non-answer, something else that is going
  // on (event days only), or the answer; then a rare typo and maybe a late reply. Own roll keys: nothing else moves.
  const realTyped = (id, sent, r, key, evNow) => {
    // A "name it" question (label, cue, boundary) gets at most a second thought; a feel or data question may run on.
    const qKind = ['feel', 'data'].includes(INTENT_OF[id]) ? 'typed' : 'q'
    if (!MODE.real) { const core = typedLine(id, sent, r), add = addOn(key, { mood: sent, kind: qKind }); return add ? { t: joinLine(core, add), core, len: sizeOf(joinLine(core, add)) } : { t: core } }
    const S = STYLE[P.id]
    const rs = roll(`${key}|style`)
    const aside = evNow.map((ev) => ASIDE[P.id]?.[ev.type]).find(Boolean)
    let style = 'bank', t
    if (rs < S.deflect) { style = 'deflect'; t = pickLine(DEFLECT[P.id], roll(`${key}|styletxt`), used) }
    else if (aside && rs < S.deflect + S.aside) { style = 'aside'; t = pickLine(aside, roll(`${key}|styletxt`), used) }
    else t = typedLine(id, sent, r)
    const out = { t, ...(style !== 'bank' ? { style } : {}) }
    if (roll(`${key}|typo`) < S.typo) { const ty = typo(t, roll(`${key}|typopos`)); if (ty !== t) { out.base = t; out.t = ty } }
    // U313: a non-answer stays short; an answer or an aside may run on (the typo stays in the short part).
    const add = style === 'deflect' ? null : addOn(key, { mood: sent, evNow, kind: style === 'aside' ? 'typed' : qKind })
    if (add) { out.core = t; out.t = joinLine(out.t, add); if (out.base) out.base = joinLine(out.base, add); out.len = sizeOf(out.t) }
    return { ...out, ...lateOf(key) }
  }
  const lateOf = (key) => (MODE.real && roll(`${key}|late`) < STYLE[P.id].late ? { late: 15 + Math.floor(roll(`${key}|latemin`) * 226) } : {})
  const ratingReply = (b, aft, d, key, chip = `${b} → ${aft}`, evNow = []) => {
    const k = d >= 1 ? 'pos' : d <= -1 ? 'neg' : 'neu'
    if (!V) return `${chip} · ${P.bank.note[k]}`
    if (!(roll(`${key}|note`) < V.noteRate)) return chip
    const note = pickLine(V.note[k], roll(`${key}|notetxt`), used)
    const add = addOn(`${key}|note`, { mood: k, evNow, kind: 'note' })
    return `${chip} · ${add ? joinLine(note, add) : note}`
  }
  // Iteration 3rd (A-life): the typed-answer chance on an event day.
  const talkNow = (evNow) => (MODE.life && evNow.length ? r2(P.talk * evNow.reduce((t, ev) => t * ev.talk, 1)) : P.talk)
  // Iteration 3rd (MODE.once): what each insight rule last showed, so a card shows it again only when it changed.
  const markShown = (cd) => { for (const b of cd.brain ?? []) { const t = cd.lines.find((l) => insightNum(l) !== null) ?? cd.lines[0]; st.shown.set(b.rule, insightNum(t) ?? t) } }
  const chapters = []
  let end = null
  for (const c of plan.chapters) {
    const ch = c.n
    const next = plan.chapters.find((x) => x.n === ch + 1)
    const choice = lab?.choose ? lab.choose(P, plan, c, chapters) : null
    const lead = choice ? choice.lead : st.nextLead ?? c.lead
    // Iteration 4th: a chosen lead from the wider pool is not in the plan's own leads; this chapter sees it as one.
    const planC = choice?.akp ? { ...plan, leadAkps: { ...plan.leadAkps, [choice.lead]: choice.akp } } : plan
    let minutes = st.nextMinutes ?? c.minutes
    const brainFacts = { lead: c.lead, minutes: c.minutes, kind: c.kind, day: c.day, layer: c.layer, revisits: c.revisits }
    // Data sources (Series B): the brain decides on the recent signals before the chapter is offered.
    const bd = data ? brainDecide(P, data, c.day + st.day, minutes, st.history) : null
    if (bd && bd.doseDown !== null) minutes = bd.doseDown
    const remAt = bd ? bd.reminderAt : null
    // Iteration 3rd: life events on the day this chapter is offered; whether the brain knows (told, or in a connected
    // calendar); the Insight agent's answer (MODE.agent): a shorter chapter and, after a miss, a morning reminder.
    const evNow = MODE.life ? activeOn(LIFE, c.day + st.day) : []
    const evLog = []
    const agentActs = []
    let morning = false
    if (evNow.length) {
      for (const ev of evNow) {
        if (st.told.has(ev.i)) continue
        st.told.add(ev.i)
        const calSeen = ev.cal && data?.consent?.['google-calendar'] === 'connected'
        let said = null
        if (MODE.real) {
          const thrT = Math.min(TELL_MAX, r2(P.talk + TELL_EXTRA))
          const rt = roll(`${P.id}|${ch}|evmsg|${ev.i}`)
          if (rt < thrT) said = pickLine(EVENT_MSG[P.id][ev.type], roll(`${P.id}|${ch}|evmsg|${ev.i}|txt`), used)
          // U313: sometimes the message says more about what is going on (./lengths.mjs STORY).
          const add = said ? addOn(`${P.id}|${ch}|evmsg|${ev.i}`, { mood: 'neu', evNow: [ev], kind: 'told' }) : null
          if (add) said = joinLine(said, add)
        }
        if (!said && !calSeen) continue
        const before = minutes
        if (MODE.agent && ev.type !== 'good') {
          minutes = Math.min(minutes, Math.max(3, Math.round(minutes / 2)))
          agentActs.push({ action: 'plan', event: ev.type, why: `${said ? 'told' : 'in the calendar'}: ${ev.what}`, effect: before === minutes ? `already ${minutes} min` : `${before} → ${minutes} min` })
          if (ev.type !== 'good' && ev.type !== 'deadline') { morning = true; agentActs.push({ action: 'reminder', event: ev.type, why: ev.what, effect: 'a reminder after a miss comes next morning, not in the evening' }) }
        }
        const ack = ev.type === 'good'
          ? `That sounds nice. Your chapter is here if you want it today.`
          : MODE.agent
          ? (MODE.compose
            ? (said ? CK.EVENT_ACK[CK.pickLeast(CK.EVENT_ACK, st.used.ack, ch)] : `Your calendar looks full this week (${ev.what.toLowerCase()}), so today’s is a shorter one.`)
            : said ? `Got it. Today’s is shorter, ${minutes} min, and it can wait if it needs to.` : `Your calendar looks full this week (${ev.what.toLowerCase()}), so today’s is shorter: ${minutes} min.`)
          : `Got it. Your chapter will be here when you are.`
        // J428 (C1): the coach says back what they told it, then what it did.
        const natAck = NX && said ? (() => {
          const base = said.split(/(?<=[.!?])\s+/)[0]
          const head = EVENT_MSG[P.id]?.[ev.type]?.find((x) => said.startsWith(x)) ?? null
          const add = head && said.length > head.length ? said.slice(head.length).replace(/^\.?\s+/, '') : null
          const r = CO.reflectionOf(add) ?? CO.reflectionOf(head) ?? CO.reflectionOf(said)
          const tail = ev.type === 'good' ? say1(CO.EVENT_GOOD, ch) : MODE.agent ? say1(CO.EVENT_PLAN, ch) : say1(CO.EVENT_GOOD, ch)
          return CK.joinText(r ?? `${base.replace(/[.!?]$/, '')}.`, tail)
        })() : null
        evLog.push({ id: 'EV', slot: 1, window: 'Before', agent: MODE.agent ? 'Insight agent' : AGENTS.FC, ui: 'say', text: natAck ?? ack, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: the coach answers what the person said.' }, sys: `life event ${ev.type} (${said ? 'told' : 'calendar'})${MODE.agent ? ` → Insight agent: ${before} → ${minutes} min` : ''}`, event: { type: ev.type, what: ev.what, label: ev.label, from: ev.from, to: ev.to, known: said ? 'told' : 'calendar' }, ...(said ? { said, userFirst: true } : {}) })
      }
    }
    // The clash penalty stays a persona trait (Siti attends to nothing in the kids' bedtime); the brain's reminder time decides whether the reminder lands in it.
    const clash = (bd ? !!P.clash && clashes(routineOf(P), remAt) : !!P.clash) && !morning
    const steered = { lead: lead !== c.lead ? lead : null, minutes: minutes !== c.minutes ? minutes : null }
    st.nextLead = null; st.nextMinutes = null
    const m = map[ch]
    const group = bosOf(m)
    // A merged chapter runs every Before action of its business-owner chapters in order, then every After action.
    const inGroup = BO.filter((a) => group.includes(a.chapter))
    const acts = group.length > 1 ? [...inGroup.filter((a) => a.window === 'Before'), ...inGroup.filter((a) => a.window !== 'Before')] : inGroup
    const akps = chapterAkps(planC, ch, lead, st.tweaks)
    const last = mood(st.history)
    const sent = last ? (last.after - last.before >= 1 ? 'pos' : last.after - last.before <= -1 ? 'neg' : 'neu') : 'neu'
    const v = { name: P.name, ch, lead, min: minutes, kind: c.kind, nch: next ? next.n : ch, nlead: next ? next.lead : 'maintenance', nmin: next ? next.minutes : '', bad: plan.bad.toLowerCase(), good: plan.good.toLowerCase() }
    const log = []
    // J423: what to undo when the composer makes a card wait for the next chapter.
    const undo = new Map()
    let asks = 0, unansweredBefore = 0
    let pl = null
    let checkin = null
    const playDecide = () => {
      let p = P.play - 0.1 * unansweredBefore - (minutes > P.maxMin ? 0.12 : 0) + (c.kind === 'deload' ? 0.05 : 0)
      const respPlay = lab && st.lastLeadId ? r2(lab.RESP_PLAY * lab.resp(P, st.lastLeadId)) : 0
      p += respPlay
      const cardP = MODE.cardEffect ? st.cardBoost : 0
      p += cardP
      const shiftWeek = P.shifts && Math.floor((c.day - 1) / 7) % 2 === 1
      if (shiftWeek) p -= 0.15
      p = r2(clamp(p, 0.05, 0.97))
      const attempts = []
      // Iteration 3rd (A-life): an event on the day of an attempt moves that attempt's chance.
      const evP = (dayN) => (MODE.life ? r2(activeOn(LIFE, dayN).reduce((t, ev) => t + ev.play, 0)) : 0)
      for (let i = 0; i <= TOLERANCE_DAYS; i++) {
        const ep = evP(c.day + st.day + i)
        const pi = i === 0 ? (ep ? r2(clamp(p + ep, 0.05, 0.97)) : p) : r2(clamp(p + 0.05 - (clash ? 0.1 : 0) + ep, 0.05, 0.97))
        const r = roll(`${P.id}|${ch}|play|${i}`)
        attempts.push({ day: c.day + st.day + i, p: pi, roll: r, ok: r < pi })
        if (r < pi) break
      }
      const ok = attempts.at(-1).ok
      st.day += attempts.length - 1
      const parts = [`base play ${P.play}`]
      if (unansweredBefore) parts.push(`−0.10 × ${unansweredBefore} unanswered before-chapter question(s)`)
      if (minutes > P.maxMin) parts.push(`−0.12 (${minutes} min > ${P.maxMin} min)`)
      if (c.kind === 'deload') parts.push('+0.05 deload')
      if (shiftWeek) parts.push('−0.15 night-shift week')
      if (respPlay) parts.push(`${respPlay > 0 ? '+' : '−'}${Math.abs(respPlay).toFixed(2)} assumed response to the last chapter’s practice`)
      if (MODE.life && LIFE.some((ev) => attempts.some((x) => x.day >= ev.from && x.day <= ev.to))) parts.push(`life event on an attempt day (A-life): ${LIFE.filter((ev) => attempts.some((x) => x.day >= ev.from && x.day <= ev.to)).map((ev) => `${ev.label} ${ev.play > 0 ? '+' : '−'}${Math.abs(ev.play).toFixed(2)}`).join(', ')}`)
      if (cardP) parts.push(`${cardP > 0 ? '+' : '−'}${Math.abs(cardP).toFixed(2)} assumed (A-card): ${cardP > 0 ? 'saw a new insight on a card' : 'saw only insights already seen'} last chapter`)
      return { p, attempts, ok, rule: parts.join(', ') + ` = ${p}; after a miss, a reminder next day at p ${clash ? '+0.05 −0.10 (reminder at kids’ bedtime)' : '+0.05'}${bd && P.clash && !clash ? ` (the brain moved the reminder to ${hhmm(remAt)}, outside the kids’ bedtime, so no clash)` : ''}; more than ${TOLERANCE_DAYS} missed days in a row (brain TOLERANCE_DAYS) ends the journey` }
    }
    log.push(...evLog)
    if (MODE.variety) {
      // A plan card on the first chapter and when a new stage starts (from the plan itself), and a weekly card from the
      // person's own connected sources once a journey week (example readings, simulated), before the chapter.
      if (ch === 1 || (st.lastLayer && c.layer !== st.lastLayer)) log.push({ id: ch === 1 ? 'AI-plan' : 'AI-stage', slot: 1, window: 'Before', agent: AGENTS.AP, ui: 'plan', text: ch === 1 ? (NX ? CO.OPENER[P.id] : 'Here’s the plan I made for you.') : NX && CO.STAGE[c.layer] ? say1(CO.STAGE[c.layer], ch) : MODE.compose ? CK.STAGE_TEXT[c.layer] ?? `New stage from today: ${c.layer}.` : `New stage from today: ${c.layer}.`, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }, sys: `plan card (${ch === 1 ? 'start' : `stage ${c.layer}`})`, card: planCard(plan, ch === 1 ? null : c.layer) })
      const wk = Math.floor((c.day + st.day - 1) / 7) + 1
      if (data && wk > st.week && wk >= 2) {
        const wc = weeklyCard(data, c.day + st.day)
        const wasWeek = st.week
        if (wc) {
          const we = { id: 'AI-week', slot: 1, window: 'Before', agent: AGENTS.SC, ui: 'data', text: NX ? say1(CO.WEEK_INTRO, wk) : MODE.compose ? CK.WEEK_INTRO[CK.pickLeast(CK.WEEK_INTRO, st.used.week, wk)] : 'Here’s your week.', akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }, sys: `weekly data card (week ${wk - 1})`, card: wc }
          log.push(we)
          // J423: a full turn makes the weekly card wait for the next chapter (the composer calls this).
          undo.set(we, () => { st.week = wasWeek })
        }
        st.week = wk
      }
    }
    st.lastLayer = c.layer
    if (bd?.alreadyOk) log.push({ id: 'DS-ok', slot: 1, window: 'Before', agent: AGENTS.SC ?? 'State & Context', ui: 'say', text: NX ? say1(/^Your nights agree/.test(bd.alreadyOk) ? CO.OK_GOOD : /not enough readings/.test(bd.alreadyOk) ? (nx.lastBand !== null && nx.lastBand >= 2 ? CO.OK_SAID : CO.OK_NEUTRAL) : [bd.alreadyOk], ch) : MODE.compose ? CK.okText(bd.alreadyOk, st.used.ok, ch) : bd.alreadyOk, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement from the brain’s “I’m already ok” check.' }, sys: 'data already-ok', brain: 'already-ok' })
    if (bd?.missing) {
      // Missing data adds a typed ask (the brain's rule); the persona answers it by the existing typed-question rule.
      asks++
      const r = roll(`${P.id}|${ch}|missing`)
      const talkM = talkNow(evNow)
      const ok = r < talkM
      const e = { id: 'DS-missing', slot: 1, window: 'Before', agent: 'State & Context', ui: 'typed', text: NX ? say1(CO.MISSING_Q, ch) : MODE.compose ? CK.MISSING_ASK[CK.pickLeast(CK.MISSING_ASK, st.used.missing, ch)] : bd.missing, akps: [], brain: 'missing' }
      const ruleM = `typed question (data ask): answers if roll < talk ${talkM === P.talk ? P.talk : `${P.talk} × life event = ${talkM}`}`
      e.reply = ok ? { ...realTyped('DS-missing', sent, roll(`${P.id}|${ch}|missing|txt`), `${P.id}|${ch}|missing`, evNow), kind: 'typed', rule: ruleM, roll: r, thr: talkM } : { t: null, kind: 'none', rule: ruleM, roll: r, thr: talkM }
      e.sys = `data missing → typed ask → ${ok ? 'answered' : 'no reply'}`
      if (!ok) unansweredBefore++
      log.push(e)
    }
    // J423 / U316: one ask (typed, chips, rating, change) with the legacy loop's own rule and roll keys, for the composer.
    const askAct = (a, e, ui, opts, slot, fmt = null) => {
      const sayMore = false
      asks++
      const r = roll(`${P.id}|${ch}|${a.id}`)
      let thr, ruleTxt, reply = null, more = null
      if (ui === 'typed') { thr = talkNow(evNow); ruleTxt = `typed question: answers if roll < talk ${thr === P.talk ? P.talk : `${P.talk} × life event = ${thr}`}` }
      else if (ui === 'chips') { thr = r2(clamp(P.tap - 0.07 * (asks - 1), 0.05, 0.97)); ruleTxt = `chips: answers if roll < tap ${P.tap} − 0.07 × ${asks - 1} earlier question(s) this chapter = ${thr}` }
      else if (ui === 'rating') { thr = P.tap; ruleTxt = `rating card: answers if roll < tap ${P.tap}` }
      else if (ui === 'change') { thr = P.tap; ruleTxt = `change sheet (max 3): taps if roll < tap ${P.tap}; which one: “Fewer words” if the persona prefers it and it is offered, else the option at index floor(roll2 × 4) (index 3 = keep as is)` }
      if (sayMore) ruleTxt += `; then “say more” (optional, never waited on): types if roll3 < talk ${P.talk}`
      if (ui === 'rating' && MODE.formats) {
        // Iteration 3rd: a merged chapter asks its one check-in once, answered or not; the playbook's later check-in
        // actions fold into it (listed on the first, so they still count as reached) instead of asking again.
        const first = log.find((x) => x.ui === 'rating')
        if (first) { (first.folded ??= []).push(a.id); asks--; return null }
      }
      if (ui === 'rating' && checkin) {
        // A merged chapter's later rating card shows the chapter's one check-in (the brain takes one per chapter).
        e.checkin = checkin
        e.reply = { t: `${checkin.before} → ${checkin.after}`, kind: 'tap', rule: 'merged chapter: the brain takes one check-in per chapter; this card shows it (no new roll)' }
        e.sys = `rating a${a.id} → same check-in`
        return e
      }
      const ok = r < thr
      let real = null
      if (ui === 'typed' && ok) { real = realTyped(a.id, sent, roll(`${P.id}|${ch}|${a.id}|txt`), `${P.id}|${ch}|${a.id}`, evNow); reply = real.t }
      else if (ok) real = lateOf(`${P.id}|${ch}|${a.id}`)
      if (ui === 'chips' && ok) reply = NX && NB.chipPref ? NAT.pickChip(opts, roll(`${P.id}|${ch}|${a.id}|opt`), NAT.CHIP_PREF[P.id]) : opts[Math.floor(roll(`${P.id}|${ch}|${a.id}|opt`) * opts.length)]
      if (sayMore && ok) {
        const r3 = roll(`${P.id}|${ch}|${a.id}|more`)
        if (r3 < P.talk) more = P.bank.typed[sent][Math.floor(roll(`${P.id}|${ch}|${a.id}|txt`) * 2)]
        e.more = { roll: r3, thr: P.talk, typed: !!more }
      }
      if (ui === 'change') {
        const offer = offerTweaks(P.flip, st.tweaks)
        e.offer = offer.map((t) => ({ label: t.label, id: t.id, name: t.name, dim: t.dim }))
        e.akps = offer.map((t) => t.id)
        if (ok) {
          const r2b = roll(`${P.id}|${ch}|${a.id}|pick`)
          const pick = P.fewerWords && offer.find((t) => t.label.startsWith('Fewer words')) ? offer.find((t) => t.label.startsWith('Fewer words')) : offer[Math.floor(r2b * 4)]
          if (pick) { st.tweaks.push({ ...pick, ch }); reply = pick.label; e.swap = { id: pick.id, name: pick.name, dim: pick.dim } } else reply = 'Keep as is'
        }
        if (data) {
          // The sheet (Series B only, so the engine and control checks stay exact). Diagnosis picks = the existing tap roll's
          // pick. Experiments: each added if roll < tap × 0.5 (ASSUMPTION: an untested change is taken half as often as a
          // tap), only when the person picked a change (keep-as-is adds nothing). Experiments go into this build only.
          const sh = sheetOf(plan, ch, lead, akps, offer)
          const thrX = r2(P.tap * 0.5)
          const picked = ok && e.swap
          const rolls = sh.experiments.map((x, i) => { const rr = roll(`${P.id}|${ch}|${a.id}|exp|${i}`); return { id: x.id, roll: rr, thr: thrX, added: !!picked && rr < thrX } })
          sh.added = { diagnosis: picked ? [e.swap.id] : [], experiments: rolls.filter((x) => x.added).map((x) => x.id) }
          sh.rolls = rolls
          sh.opened = ok
          sh.rule = ok ? (picked ? `opened (roll ${r} < tap ${P.tap}); diagnosis pick by the existing change rule; each experiment added if roll < tap ${P.tap} × 0.5 = ${thrX} (assumption)` : `opened (roll ${r} < tap ${P.tap}) and kept as is, so nothing added`) : `not opened (roll ${r} ≥ tap ${P.tap})`
          e.sheet = sh
          if (sh.added.experiments.length) {
            e.trial = sh.experiments.filter((x) => sh.added.experiments.includes(x.id)).map((x) => ({ dim: x.dim, id: x.id, name: x.name }))
            if (reply) reply = `${reply} + ${e.trial.map((x) => x.name).join(', ')}`
          }
        }
      }
      if (ui === 'rating' && ok) {
        const evMood = MODE.life ? activeOn(LIFE, c.day + st.day).reduce((t, ev) => t + ev.mood, 0) : 0
        const b = clamp(Math.round(P.mood0 + P.gain * st.played + (roll(`${P.id}|${ch}|b`) - 0.5) * 2) + evMood, 0, 10)
        const respMood = lab ? lab.RESP_MOOD * lab.resp(P, planC.leadAkps[lead]?.id ?? lead) : 0
        const aft = clamp(Math.round(b + P.lift + respMood + (roll(`${P.id}|${ch}|d`) - 0.5) * 3), 0, 10)
        const d = aft - b
        if (fmt) {
          // The brain records what was tapped: a number as is, a face or a word as its band's reading.
          const rb = fmt === 'number' ? b : READING[bandOf(b)], ra = fmt === 'number' ? aft : READING[bandOf(aft)]
          e.checkin = checkin = { before: rb, after: ra, format: fmt, felt: { before: b, after: aft } }
          const shown = (x) => (fmt === 'face' ? FACES[bandOf(x)] : fmt === 'word' ? WORDS[bandOf(x)] : `${x}`)
          reply = ratingReply(b, aft, d, `${P.id}|${ch}|${a.id}`, `${shown(b)} → ${shown(aft)}`, evNow)
          st.history.push({ chapter: ch, before: rb, after: ra, lead: planC.leadAkps[lead]?.id ?? lead })
        } else {
          e.checkin = checkin = { before: b, after: aft }
          reply = ratingReply(b, aft, d, `${P.id}|${ch}|${a.id}`, undefined, evNow)
          st.history.push({ chapter: ch, before: b, after: aft, lead: planC.leadAkps[lead]?.id ?? lead })
        }
      }
      if (ui === 'chips' && ok && a.id === '100') reply = opts[0]
      e.reply = ok ? { t: more ? `${reply} · “${more}”` : reply, kind: ui === 'typed' ? 'typed' : 'tap', rule: ruleTxt, roll: r, thr, ...(real ? Object.fromEntries(Object.entries(real).filter(([k]) => k !== 't')) : {}) } : { t: null, kind: 'none', rule: ruleTxt, roll: r, thr }
      e.sys = `${ui}${sayMore ? '+say more' : ''} a${a.id} → ${ok ? (more ? 'answered + said more' : 'answered') : 'no reply'}`
      if (!ok && slot <= 2) unansweredBefore++
      return e
    }
    // J423 / U316: the coach's turn composer (./compose.mjs). Builds the chapter's Before window as turns of at most two
    // bubbles and one question, one consent last, the branch following the answer; and its After window as one check-in
    // and the next morning's messages merged by priority (packed again once the steer is known, below).
    const composeActs = () => {
      const R = NX ? CO.chapterRef(P.id, P.flip, minutes, routine.play, c.kind) : CK.refOf({ flip: P.flip, minutes, kind: c.kind, playAt: routineOf(P).play })
      const vv = { ...v, When: R.When, when: R.when, badEvent: CK.BAD_EVENT[P.flip] ?? 'it' }
      // J428: the natural words for a playbook line (questions, frames, the change sheet), daypart and register fitted.
      const nv = NX ? { ...R, noun: R.noun, night: P.flip === 'sleep' ? 'night' : 'day', short: P.flip === 'sleep' ? 'short night' : 'rough day' } : null
      const natTxt = (id) => {
        const key = id === '021' && !evening ? '021d' : id === '041' && !evening ? '041d' : id === '051' && P.flip !== 'sleep' ? '051o' : id === '012' && !evening ? '012d' : id === '017' && !evening && P.flip === 'sleep' ? '017d' : id
        const bank = id === '001' ? [FIRST_Q_OF()] : CO.CHIP_Q[key] ?? CO.TYPED_Q[key] ?? CO.FRAME[key] ?? CO.CHANGE[key]
        if (!bank) return null
        const b = id === '037' ? bank.filter((x) => !x.needs || (x.needs === 'cue' && (nx.cue || answers['036']))) : bank
        return say1(b, ch, nv)
      }
      const FIRST_Q_OF = () => ({ t: CO.FIRST_Q[P.id], tone: 'any' })
      const txt = (id) => (NX ? natTxt(id) : null) ?? render(CK.CT[id] ?? T[id][2], vv, P.flip)
      const mk = (a, text) => { const [ag, ui] = T[a.id]; return { id: a.id, slot: slotOf(a.id), window: a.window, agent: AGENTS[ag], ui, text, akps: [] } }
      const say = (e, sys) => { e.reply = { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }; e.sys = sys; return e }
      const answers = {}
      let prefix = null
      const take = (t) => { const x = prefix; prefix = null; return CK.joinText(x, t) }
      const contra = (id) => Object.entries(CK.CONTRA).some(([q, by]) => answers[q] && by[answers[q]]?.includes(id))
      const alt = (id) => {
        const q = CK.DEPENDS[id]
        const x = q && answers[q] ? CK.FRAME_BY_ANSWER[q]?.[answers[q]] : null
        if (NX && x) {
          // J428: the natural alternative for the person's answer (C5, C6), and "Nothing" eats into it (C5).
          if (/^\d{3}$/.test(x)) return txt(x)
          if (q === '046') return say1(CO.FRAME.bigger, ch, nv)
          if (q === '061') return say1(CO.CHANGE['062n'], ch, nv)
        }
        if (NX && id === '042' && answers['041'] === 'Nothing') return `${say1(CO.NOTHING, ch, nv)} If you’d like a small change anyway, pick one, or keep it as is:`
        return x ? (/^\d{3}$/.test(x) ? txt(x) : x) : null
      }
      const salt = ch * 7 + P.id.length
      const dm = log.find((x) => x.id === 'DS-missing')
      let nQ = dm ? 1 : 0
      let stopped = !!dm && dm.reply.kind === 'none'
      if (dm && !stopped) prefix = NX ? ackTok(dm) : CK.ackOf(dm.reply.t, st.used.ack2, ch)
      const before = acts.filter((a) => a.window === 'Before')
      const after = acts.filter((a) => a.window !== 'Before')
      // J428 B4: a conversation-first chapter. Engaged today (roll below the person's own talk rate: persona reality,
      // never the brain) and with something new to say: 2–4 exchanges in words before the playbook's steps. Not a
      // playbook ask and not an engagement the brain scores (ui 'talk'); the coach's last reflection leads what follows.
      if (NX && NB.convo && !stopped && roll(`${P.id}|${ch}|nxengage`) < P.talk) {
        const threads = NAT.TALK[P.id] ?? []
        const th = threads[nx.talk]
        if (th) {
          nx.talk++
          const n = Math.min(th.length, 2 + Math.floor(roll(`${P.id}|${ch}|nxtalklen`) * 3))
          for (let k = 0; k < n; k++) {
            const x = th[k]
            const lead = k === 0 ? take(x.q) : `${th[k - 1].r} ${x.q}`
            log.push({ id: 'NX-talk', slot: 1, window: 'Before', agent: AGENTS.FC, ui: 'talk', text: lead, akps: [], reply: { t: x.a, kind: 'typed', rule: `conversation (B4): engaged today (roll < talk ${P.talk}); not a playbook ask, not scored` }, sys: `conversation ${k + 1} of ${n}` })
          }
          prefix = th[n - 1].r
        }
      }
      // Questions: in the playbook's order, at most two (a data ask counts), none after one goes unanswered, none that
      // contradicts an answer, none the person already answered (one left unanswered is asked once more at most).
      for (const a of before) {
        const ui = T[a.id][1]
        if ((ui !== 'typed' && ui !== 'chips') || stopped || nQ >= 2 || contra(a.id)) continue
        const prior = st.asked.get(a.id)
        if (prior && (prior.answered || prior.n >= 2)) continue
        let qt = txt(a.id)
        // The first chapter's greeting goes on the plan card when there is one, so "Hi" comes first.
        const plan1 = a.id === '001' ? log.find((x) => x.id === 'AI-plan') : null
        if (plan1 && qt.startsWith(`Hi ${P.name}. `)) { plan1.text = `Hi ${P.name}. ${plan1.text}`; qt = qt.slice(`Hi ${P.name}. `.length) }
        if (NX && plan1) plan1.text = CO.OPENER[P.id]
        const e = mk(a, take(qt))
        if (ui === 'chips') e.opts = T[a.id][3]
        askAct(a, e, ui, T[a.id][3], slotOf(a.id))
        log.push(e)
        nQ++
        const ok = e.reply.kind !== 'none'
        st.asked.set(a.id, { n: (prior?.n ?? 0) + 1, answered: ok })
        if (!ok) stopped = true
        else { answers[a.id] = e.reply.t; prefix = NX ? ackTok(e) : CK.ackOf(e.reply.t, st.used.ack2, ch + nQ) }
      }
      // The framing line: the first that fits the answers; a line this person already had becomes a revisit line.
      const fa = before.find((a) => ['say', 'data'].includes(T[a.id][1]) && slotOf(a.id) <= 2 && !contra(a.id))
      let frame = null
      if (fa) {
        if (st.frames.has(fa.id)) frame = say({ id: fa.id, slot: slotOf(fa.id), window: 'Before', agent: AGENTS.FC, ui: 'say', text: NX ? say1(CO.REVISIT, salt, nv) : CK.revisitText(R, st.used.revisit, salt), akps: [] }, `revisit: ${fa.id} said before`)
        else {
          frame = say(mk(fa, alt(fa.id) ?? txt(fa.id)), `${T[fa.id][1]} a${fa.id}`)
          if (frame.ui === 'data') { frame.card = card(st, planC, 'data', bd); if (frame.card?.brain) markShown(frame.card) }
          st.frames.add(fa.id)
        }
      } else {
        // Nothing to frame and every question already asked: a chapter that repeats one the person has had.
        if (m.repeat || nQ === 0) frame = say({ id: 'AI-revisit', slot: 2, window: 'Before', agent: AGENTS.FC, ui: 'say', text: NX ? say1(CO.REVISIT, salt, nv) : CK.revisitText(R, st.used.revisit, salt), akps: [] }, 'revisit line')
      }
      // The change sheet: one per chapter.
      const ca = stopped ? null : before.find((a) => T[a.id][1] === 'change')
      let change = null
      if (ca) {
        change = mk(ca, alt(ca.id) ?? txt(ca.id))
        if (MODE.variety) change.apply = true
        askAct(ca, change, 'change', T[ca.id][3], slotOf(ca.id))
      }
      // The consent: once, last. A question when nothing else waits for an answer in the turn, else a statement.
      const confirms = before.filter((a) => slotOf(a.id) === 3)
      const changeOpen = change && change.reply.kind === 'none'
      const asQ = !stopped && !changeOpen
      const ce = mk(confirms[0], NX ? say1(ch === 1 ? (asQ ? CO.FIRST_CONSENT_Q : CO.FIRST_CONSENT_S) : asQ ? CO.CONSENT_Q : CO.CONSENT_S, salt, nv) : CK.consentText({ R, ch, asQuestion: asQ, used: st.used.consent, salt }))
      if (confirms.length > 1) ce.merged = confirms.slice(1).map((x) => x.id)
      ce.akps = akps.filter((k) => k.src !== 'ch1graph').map((k) => k.id ?? k.name)
      ce.sys = `confirm ch${ch} lead=${lead} min=${minutes} kind=${c.kind}${bd && bd.doseDown !== null ? ' (brain dose-down)' : ''}`
      ce.opts = T[confirms[0].id][3]
      pl = playDecide()
      const first = pl.attempts[0]
      ce.reply = first.ok ? { t: 'Ready', kind: 'tap', rule: `play rule: ${pl.rule}`, roll: first.roll, thr: first.p } : { t: null, kind: 'none', rule: `play rule: ${pl.rule}`, roll: first.roll, thr: first.p }
      if (NX && first.ok) {
        ce.reply.consent = true
        // J428 B2: the yes typed in the person's words at their rate (the same play roll decided it).
        const Y = NAT.TYPED_YES[P.id]
        if (NB.typedYes && Y && NAT.quota(nx.q, 'yes', Y.rate)) { ce.reply.t = pickLine(Y.lines, roll(`${P.id}|${ch}|nxyes`), used); ce.reply.kind = 'typed' }
      }
      // The last turn: [frame, change] then [consent]; or [frame, consent]. A frame card does not fit beside an
      // unanswered question or an open change sheet, so it goes; a frame line joins the next bubble then.
      if (frame && frame.card && (stopped || changeOpen)) frame = null
      if (stopped) {
        ce.text = CK.joinText(frame && !frame.card ? frame.text : null, ce.text)
        if (frame && !frame.card) (ce.merged ??= []).push(frame.id)
        ce.text = take(ce.text)
        log.push(ce)
      } else if (change) {
        if (frame && !frame.card) { change.text = take(CK.joinText(frame.text, change.text)); (change.merged ??= []).push(frame.id) }
        else { if (frame) { frame.text = take(frame.text); log.push(frame) } else change.text = take(change.text) }
        log.push(change)
        log.push(ce)
      } else {
        if (frame) { frame.text = take(frame.text); log.push(frame) } else ce.text = take(ce.text)
        log.push(ce)
      }
      packBefore()
      if (!pl.ok) return
      // After the chapter: one check-in (the playbook's later check-ins fold into it), its statements and cards, the
      // last "next" line only, and the closing question on the last chapter.
      let rating = null
      for (const a of after) {
        const [, ui] = T[a.id]
        if (ui === 'rating') {
          if (rating) { (rating.folded ??= []).push(a.id); continue }
          const e = mk(a, txt(a.id))
          // A check-in this person has had twice gets other words, so the same question does not come round again.
          const seenN = st.ratingN.get(a.id) ?? 0
          st.ratingN.set(a.id, seenN + 1)
          if (seenN >= 2) e.text = e.text.replace(/^.*?\?(?=\s)/, CK.RATING_ALT[CK.pickLeast(CK.RATING_ALT, st.used.rating, ch)])
          let fmt = null
          if (MODE.formats) {
            fmt = FORMATS[st.ci % FORMATS.length]
            st.ci++
            e.text = e.text.replace(/Mood 0–10, before and after\./, CK.ASK_S[fmt])
            e.format = fmt
            if (fmt !== 'number') e.opts = fmt === 'face' ? FACES : WORDS
          }
          // J428 (C4): one neutral question; the format is the caption over the chips; the playbook's evaluative
          // question ("Did the cue feel natural?") is dropped (option a of the spec).
          if (NX) { e.text = say1(CO.CHECKIN, ch, nv); e.hint = CO.HINT[fmt ?? 'number'] }
          askAct(a, e, 'rating', T[a.id][3], slotOf(a.id), fmt)
          rating = e
          log.push(e)
        } else if (ui === 'insight' || ui === 'data') {
          const e = say(mk(a, txt(a.id)), `${ui} a${a.id}`)
          e.card = card(st, planC, ui, bd)
          // The card carries the brain's insight, so the line introduces that, not the person's check-ins.
          if (e.card?.brain) { markShown(e.card); e.text = NX ? say1(CO.INSIGHT_INTRO, ch, nv) : CK.INSIGHT_INTRO[CK.pickLeast(CK.INSIGHT_INTRO, st.used.insight, ch)] }
          log.push(e)
        } else if (ui === 'flip') log.push(say(mk(a, NX ? say1([{ t: 'Your check-ins say you’ve made the shift you came for. These skills are yours now.', tone: 'any' }, { t: 'You’ve made the shift you came for. It’s yours.', tone: 'short' }, { t: 'Your check-ins say you’ve made the change you came for. These skills are yours to keep.', tone: 'warm' }], ch, nv) : txt(a.id)), `flip ${plan.flip} at ch${ch}`))
        else if (ui === 'chips') {
          const e = mk(a, txt(a.id))
          e.opts = T[a.id][3]
          askAct(a, e, 'chips', T[a.id][3], slotOf(a.id))
          log.push(e)
        }
      }
      const na = [...after].reverse().find((a) => T[a.id][1] === 'next')
      if (na && next && ch !== plan.flipChapter) {
        const e = say(mk(na, NX ? '\u0001' : txt(na.id)), `queue ch${v.nch} lead=${v.nlead} min=${v.nmin}`)
        // J428 (C9): the "next" line is said as the next chapter's opener, never alone the next morning.
        if (NX) { e.tease = na.id; nx.teaseNow = na.id }
        e.akps = [plan.leadAkps[next.lead]?.id ?? next.lead]
        const others = after.filter((a) => T[a.id][1] === 'next' && a.id !== na.id).map((a) => a.id)
        if (others.length) e.merged = others
        log.push(e)
      }
      const ab = rating && rating.reply.kind !== 'none' && rating.checkin ? (NX ? (rating.reply.t.includes(' · ') ? ackTok(rating) : null) : CK.noteAck(rating.reply.t, rating.checkin.after - rating.checkin.before, st.used.note, ch)) : null
      if (ab) log.splice(log.indexOf(rating) + 1, 0, say({ id: 'AI-answer', slot: 4, window: 'After', agent: AGENTS.FC, ui: 'say', text: ab, akps: [] }, 'answers what the person wrote with their check-in'))
    }
    // Turns of the Before window: a turn ends with an answered question; a message the person wrote first starts one.
    const isAskE = (e) => !!e.reply && e.reply.kind !== 'n/a'
    const textOnly = (e) => !isAskE(e) && !e.card
    const packTurn = (t, budget) => {
      t = [...t]
      const keep = (e) => e.userFirst || isAskE(e) || e.card?.brain || e.ui === 'flip'
      while (t.length > budget) {
        // 1. A line on its own joins the next bubble (said first), or the bubble before it when that is not a card.
        const iOk = t.findIndex((e, k) => textOnly(e) && !e.userFirst && (t[k + 1] || (t[k - 1] && !t[k - 1].card)))
        if (iOk >= 0) {
          const from = t[iOk], nx = t[iOk + 1]
          const into = nx ?? t[iOk - 1]
          into.text = nx ? CK.joinText(from.text, into.text) : CK.joinText(into.text, from.text)
          ;(into.merged ??= []).push(from.id, ...(from.merged ?? []))
          t.splice(iOk, 1)
          continue
        }
        // 2. A card that can wait, or go: the weekly card waits a chapter; a stage card says its line; a playbook card
        //    goes; the ranking waits; a line no bubble can take goes.
        const pick = (f) => t.findIndex((e) => !keep(e) && f(e))
        let j = pick((e) => e.id === 'AI-week')
        if (j >= 0) { const u = undo.get(t[j]); if (u) u(); t.splice(j, 1); continue }
        j = pick((e) => e.id === 'AI-stage' && e.card)
        if (j >= 0) { delete t[j].card; continue }
        j = pick((e) => e.id === 'AI-rank')
        if (j >= 0) { st.rankDue = true; t.splice(j, 1); continue }
        // 3. A consent after a question that went unanswered is not sent when the turn is full (the chapter is simply
        //    there; the play moment stays in the data, `quiet`, and the phone shows the chapter card and the player).
        const q = t.findIndex((e) => e.ui === 'confirm' && !e.quiet && t.some((x) => x !== e && isAskE(x) && x.reply.kind === 'none'))
        if (q >= 0) { t[q].quiet = true; budget++; continue }
        // 4. Then a playbook card goes, then a line no bubble can take, and last the first chapter's plan card.
        j = pick((e) => !!e.card && e.id !== 'AI-plan')
        if (j < 0) j = pick((e) => textOnly(e))
        if (j < 0) j = pick((e) => e.id === 'AI-plan')
        if (j >= 0) { t.splice(j, 1); continue }
        break
      }
      return t
    }
    const packBefore = () => {
      const turns = []
      let cur = []
      for (const e of log) {
        if (e.userFirst && cur.length) { turns.push(cur); cur = [] }
        cur.push(e)
        if (isAskE(e) && e.reply.kind !== 'none') { turns.push(cur); cur = [] }
      }
      if (cur.length) turns.push(cur)
      log.length = 0
      for (const t of turns) log.push(...packTurn(t, 2))
    }
    if (MODE.compose) composeActs()
    else for (const a of acts) {
      const slot = slotOf(a.id)
      let [ag, ui, tpl, opts] = T[a.id]
      const sayMore = false // Series B · Iteration 1 is a baseline: the original playbook, slot 1 stays typed.
      const e = { id: a.id, slot, window: a.window, agent: AGENTS[ag], ui, text: render(tpl, v, P.flip), akps: [] }
      // Iteration 3rd (MODE.formats): the check-in asked in a rotating format instead of "Mood 0–10, before and after".
      let fmt = null
      if (MODE.formats && ui === 'rating' && !log.some((x) => x.ui === 'rating')) {
        fmt = FORMATS[st.ci % FORMATS.length]
        st.ci++
        e.text = e.text.replace(/Mood 0–10, before and after\./, ASK[fmt])
        e.format = fmt
        if (fmt !== 'number') e.opts = fmt === 'face' ? FACES : WORDS
      }
      if (MODE.variety && ui === 'change') e.apply = true
      if (slot === 3) {
        e.akps = akps.filter((k) => k.src !== 'ch1graph').map((k) => k.id ?? k.name)
        e.sys = `confirm ch${ch} lead=${lead} min=${minutes} kind=${c.kind}${bd && bd.doseDown !== null ? ' (brain dose-down)' : ''}`
        e.opts = opts
        if (pl) {
          // A merged chapter's later confirm: the chapter is already decided, so no new roll.
          e.reply = pl.attempts[0].ok ? { t: 'Ready', kind: 'tap', rule: 'merged chapter: same play decision as its first confirm (no new roll)' } : { t: null, kind: 'none', rule: 'merged chapter: same play decision as its first confirm (no new roll)' }
          log.push(e); continue
        }
        pl = playDecide()
        const first = pl.attempts[0]
        e.reply = first.ok ? { t: 'Ready', kind: 'tap', rule: `play rule: ${pl.rule}`, roll: first.roll, thr: first.p } : { t: null, kind: 'none', rule: `play rule: ${pl.rule}`, roll: first.roll, thr: first.p }
        log.push(e); continue
      }
      if (['say', 'next', 'insight', 'data', 'flip'].includes(ui)) {
        e.reply = { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }
        if (ui === 'next') { e.akps = next ? [plan.leadAkps[next.lead]?.id ?? next.lead] : []; e.sys = `queue ch${v.nch} lead=${v.nlead} min=${v.nmin}` }
        if (ui === 'insight' || ui === 'data') e.card = card(st, planC, ui, bd)
        if (e.card?.brain) markShown(e.card)
        if (ui === 'flip') e.sys = `flip ${plan.flip} at ch${ch}`
        if (!e.sys) e.sys = `${ui} a${a.id}`
        if (slot >= 4 && pl && !pl.ok) continue
        log.push(e); continue
      }
      if (slot >= 4 && pl && !pl.ok) continue
      asks++
      const r = roll(`${P.id}|${ch}|${a.id}`)
      let thr, ruleTxt, reply = null, more = null
      if (ui === 'typed') { thr = talkNow(evNow); ruleTxt = `typed question: answers if roll < talk ${thr === P.talk ? P.talk : `${P.talk} × life event = ${thr}`}` }
      else if (ui === 'chips') { thr = r2(clamp(P.tap - 0.07 * (asks - 1), 0.05, 0.97)); ruleTxt = `chips: answers if roll < tap ${P.tap} − 0.07 × ${asks - 1} earlier question(s) this chapter = ${thr}` }
      else if (ui === 'rating') { thr = P.tap; ruleTxt = `rating card: answers if roll < tap ${P.tap}` }
      else if (ui === 'change') { thr = P.tap; ruleTxt = `change sheet (max 3): taps if roll < tap ${P.tap}; which one: “Fewer words” if the persona prefers it and it is offered, else the option at index floor(roll2 × 4) (index 3 = keep as is)` }
      if (sayMore) ruleTxt += `; then “say more” (optional, never waited on): types if roll3 < talk ${P.talk}`
      if (ui === 'rating' && MODE.formats) {
        // Iteration 3rd: a merged chapter asks its one check-in once, answered or not; the playbook's later check-in
        // actions fold into it (listed on the first, so they still count as reached) instead of asking again.
        const first = log.find((x) => x.ui === 'rating')
        if (first) { (first.folded ??= []).push(a.id); asks--; continue }
      }
      if (ui === 'rating' && checkin) {
        // A merged chapter's later rating card shows the chapter's one check-in (the brain takes one per chapter).
        e.checkin = checkin
        e.reply = { t: `${checkin.before} → ${checkin.after}`, kind: 'tap', rule: 'merged chapter: the brain takes one check-in per chapter; this card shows it (no new roll)' }
        e.sys = `rating a${a.id} → same check-in`
        log.push(e); continue
      }
      const ok = r < thr
      let real = null
      if (ui === 'typed' && ok) { real = realTyped(a.id, sent, roll(`${P.id}|${ch}|${a.id}|txt`), `${P.id}|${ch}|${a.id}`, evNow); reply = real.t }
      else if (ok) real = lateOf(`${P.id}|${ch}|${a.id}`)
      if (ui === 'chips' && ok) reply = NX && NB.chipPref ? NAT.pickChip(opts, roll(`${P.id}|${ch}|${a.id}|opt`), NAT.CHIP_PREF[P.id]) : opts[Math.floor(roll(`${P.id}|${ch}|${a.id}|opt`) * opts.length)]
      if (sayMore && ok) {
        const r3 = roll(`${P.id}|${ch}|${a.id}|more`)
        if (r3 < P.talk) more = P.bank.typed[sent][Math.floor(roll(`${P.id}|${ch}|${a.id}|txt`) * 2)]
        e.more = { roll: r3, thr: P.talk, typed: !!more }
      }
      if (ui === 'change') {
        const offer = offerTweaks(P.flip, st.tweaks)
        e.offer = offer.map((t) => ({ label: t.label, id: t.id, name: t.name, dim: t.dim }))
        e.akps = offer.map((t) => t.id)
        if (ok) {
          const r2b = roll(`${P.id}|${ch}|${a.id}|pick`)
          const pick = P.fewerWords && offer.find((t) => t.label.startsWith('Fewer words')) ? offer.find((t) => t.label.startsWith('Fewer words')) : offer[Math.floor(r2b * 4)]
          if (pick) { st.tweaks.push({ ...pick, ch }); reply = pick.label; e.swap = { id: pick.id, name: pick.name, dim: pick.dim } } else reply = 'Keep as is'
        }
        if (data) {
          // The sheet (Series B only, so the engine and control checks stay exact). Diagnosis picks = the existing tap roll's
          // pick. Experiments: each added if roll < tap × 0.5 (ASSUMPTION: an untested change is taken half as often as a
          // tap), only when the person picked a change (keep-as-is adds nothing). Experiments go into this build only.
          const sh = sheetOf(plan, ch, lead, akps, offer)
          const thrX = r2(P.tap * 0.5)
          const picked = ok && e.swap
          const rolls = sh.experiments.map((x, i) => { const rr = roll(`${P.id}|${ch}|${a.id}|exp|${i}`); return { id: x.id, roll: rr, thr: thrX, added: !!picked && rr < thrX } })
          sh.added = { diagnosis: picked ? [e.swap.id] : [], experiments: rolls.filter((x) => x.added).map((x) => x.id) }
          sh.rolls = rolls
          sh.opened = ok
          sh.rule = ok ? (picked ? `opened (roll ${r} < tap ${P.tap}); diagnosis pick by the existing change rule; each experiment added if roll < tap ${P.tap} × 0.5 = ${thrX} (assumption)` : `opened (roll ${r} < tap ${P.tap}) and kept as is, so nothing added`) : `not opened (roll ${r} ≥ tap ${P.tap})`
          e.sheet = sh
          if (sh.added.experiments.length) {
            e.trial = sh.experiments.filter((x) => sh.added.experiments.includes(x.id)).map((x) => ({ dim: x.dim, id: x.id, name: x.name }))
            if (reply) reply = `${reply} + ${e.trial.map((x) => x.name).join(', ')}`
          }
        }
      }
      if (ui === 'rating' && ok) {
        const evMood = MODE.life ? activeOn(LIFE, c.day + st.day).reduce((t, ev) => t + ev.mood, 0) : 0
        const b = clamp(Math.round(P.mood0 + P.gain * st.played + (roll(`${P.id}|${ch}|b`) - 0.5) * 2) + evMood, 0, 10)
        const respMood = lab ? lab.RESP_MOOD * lab.resp(P, planC.leadAkps[lead]?.id ?? lead) : 0
        const aft = clamp(Math.round(b + P.lift + respMood + (roll(`${P.id}|${ch}|d`) - 0.5) * 3), 0, 10)
        const d = aft - b
        if (fmt) {
          // The brain records what was tapped: a number as is, a face or a word as its band's reading.
          const rb = fmt === 'number' ? b : READING[bandOf(b)], ra = fmt === 'number' ? aft : READING[bandOf(aft)]
          e.checkin = checkin = { before: rb, after: ra, format: fmt, felt: { before: b, after: aft } }
          const shown = (x) => (fmt === 'face' ? FACES[bandOf(x)] : fmt === 'word' ? WORDS[bandOf(x)] : `${x}`)
          reply = ratingReply(b, aft, d, `${P.id}|${ch}|${a.id}`, `${shown(b)} → ${shown(aft)}`, evNow)
          st.history.push({ chapter: ch, before: rb, after: ra, lead: planC.leadAkps[lead]?.id ?? lead })
        } else {
          e.checkin = checkin = { before: b, after: aft }
          reply = ratingReply(b, aft, d, `${P.id}|${ch}|${a.id}`, undefined, evNow)
          st.history.push({ chapter: ch, before: b, after: aft, lead: planC.leadAkps[lead]?.id ?? lead })
        }
      }
      if (ui === 'chips' && ok && a.id === '100') reply = opts[0]
      e.reply = ok ? { t: more ? `${reply} · “${more}”` : reply, kind: ui === 'typed' ? 'typed' : 'tap', rule: ruleTxt, roll: r, thr, ...(real ? Object.fromEntries(Object.entries(real).filter(([k]) => k !== 't')) : {}) } : { t: null, kind: 'none', rule: ruleTxt, roll: r, thr }
      e.sys = `${ui}${sayMore ? '+say more' : ''} a${a.id} → ${ok ? (more ? 'answered + said more' : 'answered') : 'no reply'}`
      if (!ok && slot <= 2) unansweredBefore++
      log.push(e)
    }
    // Iteration 2nd (MODE.every): the brain's insights reach a card in the chapter they fire in, after the chapter.
    const held = []
    if (MODE.every && pl.ok && bd?.insights.length && !log.some((e) => e.card?.brain)) {
      // MODE.once: an insight shows once, and again only when its number moved by CHANGED_BY or more (set before looking).
      const fresh = MODE.once ? bd.insights.filter((i) => isFresh(st.shown, i)) : bd.insights
      for (const i of bd.insights) if (!fresh.includes(i)) held.push(i.rule)
      if (MODE.agent) { for (const i of fresh) agentActs.push({ action: 'card', rule: i.rule, why: st.shown.has(i.rule) ? 'changed since it was last shown' : 'new' }); for (const r of held) agentActs.push({ action: 'hold', rule: r, why: 'shown before and unchanged' }) }
      if (fresh.length) {
        const e = { id: 'DS-insight', slot: 4, window: 'After', agent: MODE.agent ? 'Insight agent' : AGENTS.FE, ui: 'insight', text: NX ? say1(CO.INSIGHT_INTRO, ch + 3) : MODE.compose ? CK.INSIGHT_INTRO[CK.pickLeast(CK.INSIGHT_INTRO, st.used.insight, ch)] : 'Something your data shows:', akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }, sys: MODE.once ? `data insight → card (Iteration 3rd: new or changed only${held.length ? `; held ${held.join(', ')}` : ''})` : 'data insight → card (Iteration 2nd: every new insight on a card)', brain: 'insight' }
        e.card = { kind: 'insight', lines: fresh.map((i) => i.text), brain: fresh.map((i) => ({ rule: i.rule, trigger: i.triggerLabel, sources: i.sources })), ...(MODE.variety ? { title: titleOf(fresh[0].rule) } : {}) }
        markShown(e.card)
        // J423: with the composer the card comes after the check-in (the next morning), not before it.
        const at = MODE.compose ? log.findIndex((x) => x.window === 'After' && x.ui !== 'rating' && x.id !== 'AI-answer') : log.findIndex((x) => x.window === 'After')
        if (at < 0) log.push(e); else log.splice(at, 0, e)
      }
    }
    // MODE.variety: "What helps you most" bars after every sixth check-in, from the person's own check-ins (2+ leads).
    if (MODE.variety && pl.ok && st.history.length >= 6 && (st.history.length % 6 === 0 || st.rankDue) && st.history.length !== st.ranked) {
      const cb = cardBase(st, planC, 'insight')
      if (rankRows(cb.rows).length >= 2) {
        st.ranked = st.history.length
        st.rankDue = false
        log.push({ id: 'AI-rank', slot: 4, window: 'After', agent: AGENTS.FE, ui: 'insight', text: NX ? say1(CO.RANK_INTRO, ch) : 'From your own check-ins so far:', akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }, sys: `ranking card after ${st.history.length} check-ins`, card: { ...cb, rows: rankRows(cb.rows), kind: 'ranking', title: 'What helps you most' } })
      }
    }
    // ASSUMPTION A-card (MODE.cardEffect only): what the person saw this chapter sets next chapter's nudge.
    const seenNow = [...new Set(log.flatMap((e) => e.card?.brain?.map((b) => b.rule) ?? []))]
    st.cardBoost = seenNow.some((r) => !st.seen.has(r)) ? CARD_NEW : seenNow.length ? CARD_REPEAT : 0
    for (const r of seenNow) st.seen.add(r)
    const play = { attempts: pl.attempts, ok: pl.ok, rule: pl.rule, p: pl.p, minutes }
    let steerOut = null
    if (pl.ok) {
      st.played++
      const ci = log.find((x) => x.checkin)
      if (ci && next) {
        const alternates = [...new Set(plan.chapters.filter((x) => x.layer === c.layer).map((x) => plan.leadAkps[x.lead]?.id ?? x.lead))]
        const nameOf = (id) => Object.values(plan.leadAkps).find((x) => x && x.id === id)?.name ?? (MODE.compose ? Object.values(planC.leadAkps).find((x) => x && x.id === id)?.name ?? byId.get(id)?.name ?? id : id)
        const s = steer(st.history, { next: { chapter: next.n, minutes: next.minutes, lead: plan.leadAkps[next.lead]?.id ?? next.lead, skipRepeat: false }, alternates, leadName: nameOf })
        steerOut = { change: s.change, sentence: s.sentence, rule: s.rule }
        if (s.change === 'dose-down') st.nextMinutes = s.next.minutes
        if (s.change === 'swap') st.nextLead = Object.keys(plan.leadAkps).find((k) => plan.leadAkps[k]?.id === s.next.lead) ?? next.lead
        if (s.change === 'referral') {
          const H = st.history, L = H.at(-1), Pv = H.at(-2)
          const why = Pv && Pv.after <= 2 && L.after <= 2 ? `after-chapter mood ≤ 2 twice in a row (${Pv.after}, ${L.after})` : `after-chapter mood falling three check-ins running (${H.slice(-3).map((x) => x.after).join(' → ')})`
          steerOut.why = why
          end = { outcome: 'care', ch, rule: `brain steer() referral: ${why}` }
        }
      } else if (!ci) steerOut = { change: 'none', sentence: 'No check-in answered, so the brain has nothing to steer on; the plan holds.', rule: 'no check-in' }
    } else {
      end = { outcome: 'drop', ch, rule: `missed ${pl.attempts.length} days in a row (> brain TOLERANCE_DAYS ${TOLERANCE_DAYS}); ${pl.rule.split(';')[0]}` }
    }
    // J423 / U316: the next morning's messages, packed now that the steer is known. A steer that changes the next
    // chapter (shorter, another practice, a referral) replaces the "next" line, and so does the end of the journey.
    if (MODE.compose && pl.ok) {
      const visible = !!steerOut && steerOut.change !== 'none' && steerOut.change !== 'keep'
      const dropNext = (steerOut && ['dose-down', 'swap', 'referral'].includes(steerOut.change)) || !!end
      // The answer to what the person wrote with the check-in leads the next turn and counts in it (a late reply lands
      // next to the morning's messages).
      const isHead = (x) => x.window !== 'After' || x.ui === 'rating'
      const head = log.filter(isHead)
      const morn = log.filter((x) => !isHead(x) && !(dropNext && x.ui === 'next'))
      // An unanswered check-in can sit in the same turn as the morning's messages (two chapters on one day), so it counts.
      const silentCheckin = head.some((x) => x.window === 'After' && x.ui === 'rating' && x.reply?.kind === 'none')
      log.length = 0
      log.push(...head, ...packTurn(morn, Math.max(1, 2 - (visible ? 1 : 0) - (silentCheckin ? 1 : 0))))
    }
    // J423: mark the message that answers a question the person asked back (featureNeeds reads it).
    if (MODE.compose) {
      let ab = null
      for (const e of log) {
        if (ab && e.text.startsWith(ab)) e.answersBack = true
        ab = e.reply && e.reply.kind !== 'n/a' && e.reply.kind !== 'none' && e.ui !== 'confirm' ? (NX ? CO.answerBack(e.reply.t) : CK.answerBack(e.reply.t)) : null
      }
    }
    const reminders = pl.attempts.slice(1).map((x, i) => ({ agent: AGENTS.RM, text: morning ? `No rush. It’s here when you’re ready. (sent at 08:00, day ${x.day})` : bd ? `Your chapter is waiting whenever you are. (sent at ${hhmm(remAt)}, day ${x.day})` : P.clash ? `Your chapter is waiting whenever you are. (sent at 21:00, day ${x.day})` : `Your chapter is waiting whenever you are. (day ${x.day})`, day: x.day, n: i + 1 }))
    const asked = log.filter((x) => x.reply && x.reply.kind !== 'n/a' && x.ui !== 'talk')
    const answered = asked.filter((x) => x.reply.kind !== 'none')
    // J428: the natural layer's post-pass (words and timing only; every roll above is already spent).
    if (NX) naturalize({ log, reminders, steerOut, pl, end, next, evNow, minutes, kind: c.kind, layer: c.layer })
    const boTitle = [...new Set(group.map((g) => BO.find((x) => x.chapter === g).chapterTitle))].join(' + ')
    const dataOut = bd ? { day: bd.day, date: bd.date, used: bd.used, ignored: bd.ignored, decisions: bd.decisions.map((x) => {
      if (x.type === 'insight') {
        const shown = log.some((e) => e.card?.brain?.some((b) => b.rule === x.rule))
        const viaNew = log.some((e) => e.id === 'DS-insight' && e.card.brain.some((b) => b.rule === x.rule))
        return { ...x, shown, effect: shown ? (viaNew ? 'Shown on an insight card after the chapter (Iteration 2nd)' : 'Shown on this chapter’s insight card') : held.includes(x.rule) ? 'Held: shown before and unchanged (Iteration 3rd: once, again only when it changes)' : MODE.every ? 'Not shown: the chapter was not played' : 'Not shown: the playbook has no insight card in this chapter', ...(held.includes(x.rule) ? { held: true } : {}) }
      }
      if (x.type === 'reminder') return { ...x, shown: reminders.length > 0, effect: `${x.effect}${reminders.length ? ` (${reminders.length} reminder${reminders.length === 1 ? '' : 's'} sent)` : ' (no reminder needed this chapter)'}` }
      return { ...x, shown: true }
    }) } : undefined
    chapters.push({ n: ch, brain: brainFacts, steered, bo: m, boTitle, akps, log, reminders, play, steer: steerOut, asked: asked.length, answered: answered.length, cont: !end && ch < plan.flipChapter, ...(dataOut ? { data: dataOut } : {}), ...(choice ? { choice: choice.record } : {}), ...(evNow.length ? { life: evNow.map((ev) => ({ type: ev.type, what: ev.what, label: ev.label, from: ev.from, to: ev.to })) } : {}), ...(agentActs.length ? { agent: agentActs } : {}) })
    if (pl.ok) st.lastLeadId = planC.leadAkps[lead]?.id ?? lead
    if (lab?.learn) lab.learn(P, chapters)
    if (end) break
    if (ch === plan.flipChapter) { end = { outcome: 'flip', ch, rule: `played the brain plan's StateFlip chapter (${plan.flipChapter})` }; break }
  }
  return { chapters, end, tweaks: st.tweaks }
}

function card(st, plan, ui, bd = null) {
  // Series B: an insight card carries the brain's insight text when the signals gave one; a data card adds the signal summary.
  if (ui === 'insight' && bd?.insights.length) return { kind: 'insight', lines: bd.insights.map((i) => i.text), brain: bd.insights.map((i) => ({ rule: i.rule, trigger: i.triggerLabel, sources: i.sources })), ...(MODE.variety ? { title: titleOf(bd.insights[0].rule) } : {}) }
  const base = cardBase(st, plan, ui)
  if (MODE.variety && base.kind === 'insight' && rankRows(base.rows).length >= 2) return { ...base, rows: rankRows(base.rows), kind: 'ranking', title: 'What helps you most' }
  if (ui === 'data' && bd?.summary.length) return { ...base, lines: [...base.lines.filter((l) => !/wearable readings are not simulated/.test(l)), ...bd.summary.map((l) => `${l} (simulated)`)], sources: bd.used }
  return base
}
function cardBase(st, plan, ui) {
  const h = st.history
  if (!h.length) return { kind: ui, lines: ['No check-ins answered yet, so there is nothing of yours to show. (Iteration 2 shows only simulated check-ins; wearable readings are not simulated.)'] }
  if (ui === 'data') return { kind: 'data', series: h.map((x) => [x.chapter, x.before, x.after]), lines: [`${h.length} check-ins; first ${h[0].before}→${h[0].after}, latest ${h.at(-1).before}→${h.at(-1).after} (0–10, simulated).`] }
  const by = {}
  for (const x of h) (by[x.lead] ??= []).push(x.after - x.before)
  const rows = Object.entries(by).map(([id, ds]) => ({ id, name: Object.values(plan.leadAkps).find((a) => a && a.id === id)?.name ?? (MODE.compose ? byId.get(id)?.name ?? id : id), avg: r2(ds.reduce((s, d) => s + d, 0) / ds.length), n: ds.length })).sort((a, b) => b.avg - a.avg)
  return { kind: 'insight', rows, lines: [MODE.compose ? CK.helpedLine(rows[0]) : `Helped most: ${rows[0].name} (${rows[0].id}), average +${rows[0].avg} over ${rows[0].n} check-in(s) (simulated).`] }
}

/* ---------- Iteration 3rd helpers (MODE.variety / MODE.once) ---------- */
// Titles for the brain's insights, written like the app's own insight cards ("Less coffee, better sleep"). Plain, no
// diagnosis: each passes the brain's own guard (assertNoDiagnosis) in the generator.
export const INSIGHT_TITLE = {
  'late-tasks': 'Open tasks, busy nights', 'late-events': 'Late plans, later nights', 'late-workout': 'Late workouts, slower nights',
  'high-stress': 'A run of tense days', 'low-energy': 'A low-energy morning', 'poor-recovery': 'A slower recovery day',
}
/** Ranking bars only for practices with 2+ of the person's own check-ins (one check-in is not a ranking). */
const rankRows = (rows) => (rows ?? []).filter((r) => r.n >= 2)
const titleOf = (rule) => INSIGHT_TITLE[rule] ?? 'From your data'
/** The first number in an insight's text (what "changed" is measured on), or null. */
export const insightNum = (t) => { const m = /(\d+)/.exec(t); return m ? Number(m[1]) : null }
/** New (never shown) or changed (its number moved by CHANGED_BY or more, or its text changed when it has no number). */
export const isFresh = (shown, i) => {
  if (!shown.has(i.rule)) return true
  const was = shown.get(i.rule), now = insightNum(i.text)
  return typeof was === 'number' && now !== null ? Math.abs(now - was) >= CHANGED_BY : was !== (now ?? i.text)
}
/** The plan as the app's plan card: from bad to good, chapters, and the first three blocks of leads (or a stage's). */
function planCard(plan, layer) {
  const chs = plan.chapters.slice(0, plan.flipChapter).filter((c) => !layer || c.layer === layer)
  const blocks = []
  for (const c of chs) { const b = blocks.at(-1); if (b && b.lead === c.lead) b.to = c.n; else blocks.push({ from: c.n, to: c.n, lead: c.lead }) }
  return { kind: 'plan', title: layer ? `Stage: ${layer}` : 'Your plan', lines: [`From ${plan.bad.toLowerCase()} to ${plan.good.toLowerCase()}`], plan: { from: plan.bad, to: plan.good, chapters: plan.flipChapter, stage: layer, blocks: blocks.slice(0, 3), more: Math.max(0, blocks.length - 3) } }
}
/** The person's last 7 days from their connected sources: average and a 7-point line per signal (simulated). */
function weeklyCard(data, dayN) {
  const end = Date.parse(`${dateOf(dayN)}T00:00:00Z`)
  const days = Array.from({ length: 7 }, (_, i) => new Date(end - (7 - i) * 86400000).toISOString().slice(0, 10))
  const prevDays = Array.from({ length: 7 }, (_, i) => new Date(end - (14 - i) * 86400000).toISOString().slice(0, 10))
  const ok = data.readings.filter((x) => data.consent[x.source] === 'connected')
  const SIG = [
    { signal: 'sleep.duration', label: 'Sleep', fmt: (v) => `${Math.floor(v / 60)} h ${Math.round(v % 60)} min`, agg: 'avg' },
    { signal: 'calendar.late_events', label: 'Past 21:00', fmt: (v) => `${v} event${v === 1 ? '' : 's'}`, agg: 'sum' },
    { signal: 'tasks.late_open', label: 'Tasks open at 23:00', fmt: (v) => `${v} night${v === 1 ? '' : 's'}`, agg: 'nights' },
  ]
  const metrics = []
  for (const s of SIG) {
    const of = (ds) => ds.map((d) => ok.find((x) => x.day === d && x.signal === s.signal)).filter(Boolean)
    const cur = of(days), prev = of(prevDays)
    if (cur.length < 3) continue
    const agg = (xs) => (s.agg === 'avg' ? Math.round(xs.reduce((t, x) => t + x.value, 0) / xs.length) : s.agg === 'sum' ? xs.reduce((t, x) => t + x.value, 0) : xs.filter((x) => x.value >= 1).length)
    const v = agg(cur), pv = prev.length >= 3 ? agg(prev) : null
    const diff = pv === null ? null : v - pv
    const change = diff === null ? 'first week of readings' : diff === 0 ? 'same as last week' : s.agg === 'avg' ? `${Math.abs(diff)} min ${diff > 0 ? 'more' : 'less'} than last week` : `${Math.abs(diff)} ${diff > 0 ? 'more' : 'fewer'} than last week`
    metrics.push({ signal: s.signal, source: cur[0].source, label: s.label, value: s.fmt(v), change, spark: days.map((d) => ok.find((x) => x.day === d && x.signal === s.signal)?.value ?? null) })
  }
  if (!metrics.length) return null
  return { kind: 'weekly', title: 'Your week', lines: [], label: 'Example readings · simulated', metrics, sources: [...new Set(metrics.map((m) => m.source))] }
}

/* ---------- engine check: iteration 1's plans + playbook through this engine reproduce Series A iteration 1 (docs/simulation/board/v4/sim.json; the app copy was deleted in U301) ---------- */
const it1 = JSON.parse(readFileSync(resolve(root, 'docs/simulation/board/v4/sim.json'), 'utf8'))
MODE.compose = false
for (const P of PERSONAS) {
  const pl = { ...brain.plans[P.flip], goal: P.flip }
  const r = run(P, pl, 'iter1')
  const ref = it1.personas.find((x) => x.id === P.id)
  const strip = (cs) => JSON.stringify(cs.map((c) => ({ ...c, play: { ...c.play, akps: undefined } })))
  if (JSON.stringify(r.end) !== JSON.stringify(ref.end) || strip(r.chapters) !== strip(ref.chapters)) throw new Error(`engine check failed for ${P.id}`)
}
console.log('engine check: iteration 1 reproduced exactly for all 10 personas (composer off)')
MODE.compose = true

/* ---------- the runs ---------- */
// Each persona's signal series: one seeded series from 7 days before day 1 to day 120 (personaSignals.ts), with
// the persona's own sync gap applied. Consent is applied by the brain (paused / unconnected give nothing).
const SERIES_END = dateOf(120)
const SERIES_DAYS = 127
const dataOf = (P, b) => {
  const s = SOURCES[P.id]
  const badState = { flipId: b.flipId, severity: b.severity, trigger: b.trigger }
  let readings = s.sources.length ? simulatedSignals({ id: P.id, badState, sources: s.sources }, SERIES_END, SERIES_DAYS) : []
  if (s.syncGap === 'shift-weeks') readings = readings.filter((x) => { const n = dayNOf(x.day); return n < 1 || Math.floor((n - 1) / 7) % 2 === 0 })
  return { sources: s.sources, consent: s.consent, badState, readings }
}
const persona = (P, withData) => {
  const b = BAD_STATES[P.id]
  const plan = PLANS[shapeKey(b)]
  const data = withData ? dataOf(P, b) : null
  const r = run(P, plan, 'iter1', data)
  return {
    ...P, bank: undefined,
    ...(withData ? { voice: { line: VOICES[P.id].line, profile: VOICES[P.id].profile, never: REALISM[P.id].never, quiet: REALISM[P.id].quiet, examples: { feel: VOICES[P.id].typed.neu[0], label: ANSWERS[P.id].label.neu[0], cue: ANSWERS[P.id].cue.neu[0], boundary: ANSWERS[P.id].boundary.neu[0] } } } : {}),
    badState: { flipId: b.flipId, severity: b.severity, trigger: b.trigger, triggerLabel: plan.triggerLabel, why: b.why },
    plan: { key: plan.key, flip: plan.flip, title: plan.title, flipChapter: plan.flipChapter, planChapters: plan.planChapters, days: plan.days, start: plan.start, difficulty: plan.difficulty },
    ...(withData ? { sources: SOURCES[P.id].sources, consent: SOURCES[P.id].consent, sourcesWhy: SOURCES[P.id].why, ...(SOURCES[P.id].syncGap ? { syncGap: SOURCES[P.id].syncGap } : {}) } : {}),
    ...r,
  }
}
const main = PERSONAS.map((P) => persona(P, true))
// J423: the control is written with the composer on (like every Series B run); the check against Series A's control
// reruns it with the composer off.
const control = PERSONAS.map((P) => persona(P, false))
MODE.compose = false
const controlA = PERSONAS.map((P) => persona(P, false))
MODE.compose = true

/* ---------- control check: no data sources = Series A iteration 2's control, exactly ---------- */
const a2c = JSON.parse(readFileSync(resolve(root, 'docs/simulation/board/iteration2/control.json'), 'utf8'))
for (const p of controlA) {
  const ref = a2c.personas.find((x) => x.id === p.id)
  if (JSON.stringify(p.end) !== JSON.stringify(ref.end) || JSON.stringify(p.chapters) !== JSON.stringify(ref.chapters)) throw new Error(`control check failed for ${p.id}`)
}
console.log('control check: no data sources reproduces Series A iteration 2-control exactly for all 10 personas (composer off)')

const usedShapes = [...new Set(main.map((p) => p.plan.key))]
const coverage = BO.map((a) => {
  const planned = {}
  for (const k of usedShapes) { const mp = mapPlan(PLANS[k]); planned[k] = Object.keys(mp).filter((n) => bosOf(mp[n]).includes(a.chapter)).map(Number) }
  const reached = main.filter((p) => p.chapters.some((c) => c.log.some((e) => reaches(e, a.id)))).map((p) => p.id)
  return { id: a.id, chapter: a.chapter, stage: a.stage, window: a.window, action: a.action, rationale: a.rationale, uiux: a.uiux, agent: AGENTS[T[a.id][0]], ui: T[a.id][1], planned, reached }
})
for (const k of usedShapes) { const n = coverage.filter((c) => c.planned[k].length).length; if (n !== 100) throw new Error(`coverage ${n}/100 for ${k}`) }
const tally = (ps) => {
  const t = {}
  for (const p of ps) for (const c of p.chapters) for (const e of c.log) if (e.reply && e.reply.kind !== 'n/a') { const k = e.brain ? `${e.ui} (data ask)` : e.ui; (t[k] ??= [0, 0])[1]++; if (e.reply.kind !== 'none') t[k][0]++ }
  return t
}
const summaryOf = (p) => ({ id: p.id, end: p.end, played: p.chapters.filter((c) => c.play.ok).length, asked: p.chapters.reduce((s, c) => s + c.asked, 0), answered: p.chapters.reduce((s, c) => s + c.answered, 0) })
const plans = Object.fromEntries(usedShapes.map((k) => { const p = PLANS[k]; return [k, { key: k, goal: p.goal, flip: p.flip, title: p.title, severity: p.severity, trigger: p.trigger, triggerLabel: p.triggerLabel, start: p.start, difficulty: p.difficulty, planChapters: p.planChapters, flipChapter: p.flipChapter, days: p.days, deloads: p.deloads, planStages: p.planStages, leadsByLayer: p.leadsByLayer, layers: p.chapters.map((c) => c.layer), kit: p.kit, leadAkps: p.leadAkps, map: mapPlan(p) }] }))
const out = {
  generated: 'Series B · Iteration 1 (baseline), seed "iter1", deterministic',
  series: 'B',
  brainSources: {
    ...it1.brainSources,
    plan: 'src/admin/data/badStatePlan.ts planForBadState({ flipId, severity, trigger }) with src/v14/proto/scenarioGraph.ts flipFacts (U296); one plan per bad state.',
    sheet: 'J408: the change sheet per chapter: diagnosis = brain.json tweaks offered by the playbook, against the AKP each replaces in that chapter; experiments = src/admin/data/akps.ts akpsForFlip(flip) Voice/Music/Image (+ brain sleepCh1 for sleep), not yet in the chapter. No expected % (no measured effect in the brain).',
    signals: 'src/admin/data/simulation/personaSignals.ts simulatedSignals (seeded) per persona; src/admin/data/signalRules.ts decideFromSignals each chapter; src/admin/data/dataConsent.ts usableReadings (U299).',
  },
  dataSources: { note: 'ASSUMPTION: the sources each persona has connected are ours, read from their written story; every signal is simulated.', table: SOURCES },
  plans, sleepCh1: brain.sleepCh1, tweaks: brain.tweaks, coverage,
  control: { label: 'Series B · Iteration 1-control: the same personas, plans and playbook with no data sources (equal to Series A iteration 2-control). Not an iteration; used only to measure the data-source effect.', personas: control.map(summaryOf), byUi: tally(control) },
  byUi: tally(main),
  personas: main,
}
const json = JSON.stringify(out)
const target = resolve(root, 'src/admin/data/simulation/seriesB-iteration1.json')

/* ---------- U308 (J414): the learned-weights variant, a SEPARATE labelled run beside Series B · Iteration 1 ----------
 * The business owner: every AKP and agent gets a weight learned from the ± goal score of its moments (minus heavy, plus
 * light), agents choose AKPs by rank with a little exploration, one pipelined loop: predict → act → score → update → choose.
 * Same personas, plans, playbook, data sources and seed ("iter1": every roll key is the same; the variant's own draws have
 * their own keys, so they move no other roll). Three runs, all written to variant.json:
 *   null check   the variant under the committed reality (a reaction never depends on the lead AKP): it must end exactly
 *                like Series B · Iteration 1 for all 10 people, or the generator refuses to write. That is the honest
 *                answer to "can it differ?": under our current persona rules, no.
 *   control      the playbook's own lead AKPs (plan + steer() swaps) under the ASSUMED responsiveness (learningLoop.ts):
 *                it learns weights too, but nothing reads them.
 *   variant      the same assumed responsiveness; at each chapter the lead AKP is chosen by Thompson sampling from the
 *                learned weights among the plan's lead AKPs for that chapter's layer (steer()'s swap is replaced by the
 *                choice; its dose-down and referral stay).
 * People run one after another in list order and the weights carry over between them (an assumption: in real use they
 * overlap in time). */
const respOf = (P, akpId) => responsiveness(roll(`resp|akp|${akpId}`), roll(`resp|${P.id}|${akpId}`))
const leadsOfLayer = (plan, layer) => [...new Set(plan.chapters.filter((x) => x.layer === layer).map((x) => x.lead))].filter((l) => plan.leadAkps[l]?.id)
// Iteration 4th (U312): `pool(P, plan, chapter)` widens the choice to more AKPs of the catalogue (null = the plan's own
// leads, as before). The record then keeps the 10 highest draws in `cands` and every candidate id in `pool`.
// U313 (J420, the evaluation's power check): `salt` gives the Thompson draws an independent stream (an A/A arm: same
// product, different luck) and `plant` adds a known +r to the response of every lead this arm plays (a planted
// positive). Both default to nothing, so every earlier file stays byte-identical.
function lab({ choose, reality, credit = 'lead-only', pool = null, salt = '', plant = 0 }) {
  const L = new Learner(credit)
  const resp = reality ? (plant ? (P, id) => respOf(P, id) + plant : respOf) : () => 0
  const run1 = (P, plan, data) => run(P, plan, 'iter1', data, {
    RESP_MOOD, RESP_PLAY, resp,
    learn: (Pp, chapters) => L.learn({ id: Pp.id, chapters }, chapters.at(-1).n),
    choose: choose ? (Pp, pl, c) => {
      const wide = pool ? pool(Pp, pl, c) : null
      if (wide && wide.length >= 2) {
        const ws = wide.map((a) => L.akps.get(a.id, a.name))
        const t = AW.thompson(ws, (id) => [roll(`ts${salt}|${Pp.id}|${c.n}|${id}|1`), roll(`ts${salt}|${Pp.id}|${c.n}|${id}|2`)])
        const akp = wide[ws.indexOf(t.pick)]
        const best = AW.rank(ws)[0]
        const top = [...t.draws].sort((x, y) => y.draw - x.draw).slice(0, 10)
        return { lead: akp.name, akp: { id: akp.id, name: akp.name, family: akp.family, dim: akp.dim }, record: { cands: top, pool: wide.map((a) => a.id), pick: t.pick.id, playbook: pl.leadAkps[c.lead]?.id ?? null, explored: t.pick.id !== best.id, rule: `Thompson sampling over ${wide.length} AKPs (${pool.label}): one draw per candidate from its learned weight, highest draw leads` } }
      }
      const leads = leadsOfLayer(pl, c.layer)
      if (leads.length < 2) return { lead: c.lead, record: { cands: [], pick: pl.leadAkps[c.lead]?.id ?? null, playbook: pl.leadAkps[c.lead]?.id ?? null, rule: 'one lead AKP for this layer: nothing to choose' } }
      const ws = leads.map((l) => L.akps.get(pl.leadAkps[l].id, pl.leadAkps[l].name))
      const t = AW.thompson(ws, (id) => [roll(`ts${salt}|${Pp.id}|${c.n}|${id}|1`), roll(`ts${salt}|${Pp.id}|${c.n}|${id}|2`)])
      const lead = leads[ws.indexOf(t.pick)]
      const best = AW.rank(ws)[0]
      return { lead, record: { cands: t.draws, pick: t.pick.id, playbook: pl.leadAkps[c.lead]?.id ?? null, explored: t.pick.id !== best.id, rule: 'Thompson sampling: one draw per candidate from its learned weight (mean ± sd × z), highest draw leads' } }
    } : null,
  })
  return { L, run1 }
}
const runArmBase = (opts) => {
  const { L, run1 } = lab(opts)
  const ps = PERSONAS.map((P) => {
    const b = BAD_STATES[P.id]
    const plan = PLANS[shapeKey(b)]
    const r = run1(P, plan, dataOf(P, b))
    return { P, plan, r }
  })
  return { L, ps }
}
// J416 / U310: everything from here to variantOut is one function of the run it checks against (`ref`), so Iteration
// 2nd can rebuild the variant under its own MODE and show it is the same. Called once below for Iteration 1st.
// U309: the seeds (iter1 = the committed seed, first). Iteration 2nd uses the same list.
const SEEDS = ['iter1', ...Array.from({ length: 19 }, (_, i) => `seed-${String(i + 2).padStart(2, '0')}`)]
// U313 (J420): the iterations' own comparisons use the seed count the power check adopted (EVAL_SEEDS in
// ../power/power.mjs); the first 20 are SEEDS, so a longer list only adds seeds.
const seedList = (n) => ['iter1', ...Array.from({ length: n - 1 }, (_, i) => `seed-${String(i + 2).padStart(2, '0')}`)]
function buildVariant(ref, opts = {}) {
// Iteration 3rd / 4th: `pool` widens the choice (4th); `extra` adds measures the earlier files do not carry (distinct
// AKPs led, pool size). Both absent for Iterations 1st and 2nd, so their files stay byte-identical.
const { pool = null, extra = false } = opts
const runArm = (o) => runArmBase({ ...o, pool })
// The null check first: under the committed reality the variant must end exactly where Series B · Iteration 1 ended.
const nul = runArm({ choose: true, reality: false })
for (let i = 0; i < ref.length; i++) {
  const a = ref[i], b = nul.ps[i].r
  if (JSON.stringify(a.end) !== JSON.stringify(b.end) || JSON.stringify(a.chapters.map((c) => c.play.ok)) !== JSON.stringify(b.chapters.map((c) => c.play.ok))) throw new Error(`variant null check failed for ${a.id}`)
}
const nulDiffLeads = nul.ps.reduce((s, x) => s + x.r.chapters.filter((c) => c.choice && c.choice.pick !== c.choice.playbook).length, 0)
console.log(`variant null check: under the committed reality the variant ends like Series B · Iteration 1 for all 10 people (${nulDiffLeads} chapters led by another AKP, 0 outcomes moved)`)
const ctl = runArm({ choose: false, reality: true })
const vat = runArm({ choose: true, reality: true })
// U309: the same variant with U308's credit rule (equal split over every AKP in the chapter), for before / after.
const vatEq = runArm({ choose: true, reality: true, credit: 'equal-split' })
// Compact chapters: only what the loop, the score, the cost and the board's learning views read.
const compactChapter = (c) => ({
  n: c.n,
  brain: { lead: c.brain.lead, minutes: c.brain.minutes, kind: c.brain.kind, day: c.brain.day, layer: c.brain.layer },
  steered: c.steered,
  akps: c.akps.filter((k) => k.src !== 'ch1graph').map((k) => ({ dim: k.dim, id: k.id, name: k.name, src: k.src })),
  log: c.log.filter((e) => e.reply && e.reply.kind !== 'n/a').map((e) => ({ id: e.id, slot: e.slot, agent: e.agent, ui: e.ui, reply: { kind: e.reply.kind, rule: e.reply.rule.startsWith('merged chapter') ? 'merged chapter' : '' }, ...(e.swap ? { swap: e.swap } : {}), ...(e.checkin ? { checkin: e.checkin } : {}), ...(e.trial ? { trial: e.trial } : {}) })),
  play: { ok: c.play.ok, p: c.play.p, minutes: c.play.minutes, attempts: c.play.attempts.map((x) => ({ day: x.day, ok: x.ok })) },
  steer: c.steer ? { change: c.steer.change } : null,
  ...(c.choice ? { choice: c.choice } : {}),
})
const weightsOut = (book) => AW.rank(book.all()).map((w) => ({ id: w.id, name: w.name, a: w.a, b: w.b, n: w.n, points: w.points, history: w.history }))
const armOut = (arm, label) => ({
  label,
  personas: arm.ps.map(({ P, plan, r }) => ({ id: P.id, name: P.name, flip: P.flip, plan: { key: plan.key, flipChapter: plan.flipChapter }, end: r.end, chapters: r.chapters.map(compactChapter) })),
  weights: { akps: weightsOut(arm.L.akps), agents: weightsOut(arm.L.agents) },
  trace: arm.L.trace,
})
const poolIds = pool ? [...new Set(PERSONAS.flatMap((P) => { const pl = PLANS[shapeKey(BAD_STATES[P.id])]; return pl.chapters.flatMap((c) => (pool(P, pl, c) ?? []).map((a) => a.id)) }))] : []
const tableOf = () => { const ids = [...new Set([...leadIds, ...poolIds])].sort(); return Object.fromEntries(PERSONAS.map((P) => [P.id, Object.fromEntries(ids.map((id) => [id, respOf(P, id)]))])) }
/* ---------- U309 (J415): measures of one arm, the same ones the board computes (learning.ts), compact ---------- */
const r3 = (x) => Math.round(x * 1000) / 1000
const measure = (arm, table) => {
  const out = armOut(arm, '')
  const s = LM.runStats(out)
  const pk = LM.pickStats(out, table)
  return {
    flip: s.outcomes.flip, care: s.outcomes.care, drop: s.outcomes.drop, played: s.played, goal: s.goal, uplift: s.uplift,
    usd: s.usd, perDollar: s.density.perDollar, brier: s.brier, velocity: s.velocity.goal,
    leadResponse: LM.meanLeadResponse(out, table),
    ...(extra ? { distinct: new Set(out.personas.flatMap((p) => p.chapters.filter((c) => c.play.ok).map((c) => c.akps.find((k) => k.src === 'lead')?.id).filter(Boolean))).size, poolMean: (() => { const xs = out.personas.flatMap((p) => p.chapters.filter((c) => c.choice).map((c) => (c.choice.pool ?? c.choice.cands).length)); return xs.length ? r3(xs.reduce((a, b) => a + b, 0) / xs.length) : 0 })() } : {}),
    ...(pk.choices ? { choices: pk.choices, topShare: pk.topShare, randomTopShare: pk.randomTopShare, chosen: pk.chosen, best: pk.best, random: pk.random, explored: pk.explored } : {}),
  }
}
const leadIds = [...new Set(Object.values(PLANS).flatMap((pl) => Object.values(pl.leadAkps).filter(Boolean).map((a) => a.id)))].sort()
/* ---------- U309 (J415): many seeds. Every roll (the persona's replies and plays, the assumed response table and the
 * Thompson draws) is re-drawn per seed; personas, plans, playbook, data sources and every rule stay the same. Per seed:
 * the run as committed (no lab), the null check (must end identically, or the generator refuses), the control, the
 * variant with lead-only credit and the variant with U308's equal split. 'iter1' is the committed seed and comes first. */
function multiSeed() {
  const rows = []
  for (const seed of SEEDS) {
    SEED = seed
    const asRun = PERSONAS.map((P) => { const b = BAD_STATES[P.id]; return run(P, PLANS[shapeKey(b)], 'iter1', dataOf(P, b)) })
    const nulS = runArm({ choose: true, reality: false })
    nulS.ps.forEach((x, i) => {
      if (JSON.stringify(x.r.end) !== JSON.stringify(asRun[i].end) || JSON.stringify(x.r.chapters.map((c) => c.play.ok)) !== JSON.stringify(asRun[i].chapters.map((c) => c.play.ok))) throw new Error(`variant null check failed for ${x.P.id} under seed ${seed}`)
    })
    const table = tableOf()
    rows.push({
      seed,
      nullCheck: 10,
      control: measure(runArm({ choose: false, reality: true }), table),
      variant: measure(runArm({ choose: true, reality: true }), table),
      variantEqual: measure(runArm({ choose: true, reality: true, credit: 'equal-split' }), table),
    })
  }
  SEED = 'iter1'
  return { seeds: SEEDS, note: 'Each seed re-draws every roll: replies, plays, the assumed response table and the Thompson draws. People, plans, playbook, data sources and rules are the same. The null check passed under every seed.', rows }
}
const variantOut = {
  generated: 'Series B · Iteration 1 · learned-weights variant (U308), seed "iter1", deterministic',
  assumption: {
    RESP_MOOD, RESP_PLAY, RESP_SHARED,
    note: 'ASSUMPTION, hidden from the brain: each person reacts to each lead AKP with a fixed r in −1…+1 (half shared by everyone, half their own, seeded). It adds RESP_MOOD × r to that chapter’s mood lift and RESP_PLAY × r to the chance of playing the next chapter. Our numbers: the learning can only re-find them.',
    // The table itself, shown on the board for honesty (the brain never reads it).
    table: tableOf(),
  },
  credit: { rule: 'lead-only', label: CREDIT_LABEL['lead-only'], supportShare: SUPPORT_SHARE, before: { rule: 'equal-split', label: CREDIT_LABEL['equal-split'] } },
  nullCheck: { same: main.length, of: main.length, leadsChanged: nulDiffLeads, note: 'Under the committed reality (no rule reads which AKP leads a chapter) the variant ends exactly like Series B · Iteration 1 for every person: the choice cannot change an outcome there.' },
  control: armOut(ctl, 'Control: the playbook’s lead AKPs under the assumed responsiveness (weights learned, never read)'),
  variant: armOut(vat, 'Variant: lead AKP chosen by Thompson sampling from the learned weights (lead-only credit), same assumed responsiveness'),
  // U309: the same seed with U308's credit rule: only the measures, for the before / after card.
  variantEqual: measure(vatEq, tableOf()),
  seeds: multiSeed(),
}
for (const [k, arm] of [['ctrl', ctl], ['var ', vat]]) console.log(k, arm.ps.map(({ P, r }) => `${P.id} ${r.end.outcome} ${r.end.ch}`).join(' · '))
return variantOut
}
const variantOut = buildVariant(main)
const vjson = JSON.stringify(variantOut)
const vtarget = resolve(root, 'src/admin/data/simulation/seriesB-iteration1-variant.json')

/* ---------- J416 / U310: the engine as a library for Iteration 2nd (../iteration2/simulate.mjs) ----------
 * When imported with globalThis.__SIM_ENGINE_ONLY__ set, nothing is written and nothing exits: Iteration 1st is only
 * re-checked byte for byte (proof that the shared engine change is inert with both switches off), and ENGINE is handed
 * to the caller. */
const ENGINE_ONLY = globalThis.__SIM_ENGINE_ONLY__ === true
export const ENGINE = {
  run, persona, dataOf, tally, reaches, summaryOf, buildVariant, mapPlan, bosOf, PLANS, shapeKey, PERSONAS, BAD_STATES, BO, AGENTS, T, LM, AW, SEEDS, seedList, out, main, variantOut, respOf, lab, roll: (k) => roll(k), Learner, RESP_MOOD, RESP_PLAY,
  setSeed: (s) => { SEED = s }, setMode: (m) => { MODE = { ...MODE, ...m } }, mode: () => ({ ...MODE }),
}
if (ENGINE_ONLY) {
  if (readFileSync(target, 'utf8') !== json || readFileSync(vtarget, 'utf8') !== vjson) throw new Error('Iteration 1st is no longer byte-identical through the shared engine')
  console.log('engine: Iteration 1st (sim + variant) still byte-identical with both Iteration 2nd switches off')
} else if (process.argv.includes('--check')) {
  // Same-seed determinism: a rerun must give byte-identical output to the committed data.
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? 'check: identical to seriesB-iteration1.json' : 'check: DIFFERS from seriesB-iteration1.json')
  const vsame = readFileSync(vtarget, 'utf8') === vjson
  console.log(vsame ? 'check: identical to seriesB-iteration1-variant.json' : 'check: DIFFERS from seriesB-iteration1-variant.json')
  process.exit(same && vsame ? 0 : 1)
} else {
writeFileSync(resolve(here, 'variant.json'), vjson)
writeFileSync(vtarget, vjson)
writeFileSync(resolve(here, 'sim.json'), json)
writeFileSync(resolve(here, 'control.json'), JSON.stringify({ generated: 'Series B · Iteration 1-control (no data sources), seed "iter1", deterministic', plans, personas: control }))
writeFileSync(target, json)
const types = {}
for (const p of main) for (const c of p.chapters) for (const x of c.data?.decisions ?? []) types[x.type] = (types[x.type] ?? 0) + 1
for (let i = 0; i < main.length; i++) { const p = main[i], q = control[i]; console.log(p.id.padEnd(6), p.plan.key.padEnd(30), '| ctrl', q.end.outcome, q.end.ch, '| B1', p.end.outcome, p.end.ch) }
console.log('decisions', JSON.stringify(types), 'byUi', JSON.stringify(out.byUi), 'ctrl', JSON.stringify(out.control.byUi), 'bytes', json.length)
}
