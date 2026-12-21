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
// J429: the natural layer (MODE.natural): the coach's words (./coach.mjs) and the person's texting (./natural.mjs).
import * as CO from './coach.mjs'
import * as NAT from './natural.mjs'
import { FEEL_MEMORY } from './natural.mjs'
/** J456 (N60): an acknowledgement without the “, then.” tic, their words kept. */
// (Bare forms the phrasebook rewrote, N31, and ones that read as an order from the coach, “Leave it.”, keep their “, then.”: null.)
const THEN_KEEP = new Set(['Fine.', 'No change.', 'Unchanged.', 'Before one.', 'Parked.', 'Noted.', 'Yes.', 'Some movement.', 'Level with before.', 'Familiar one.', 'Short one.', 'A repeat.', 'Easier than before.', 'A notch easier.', 'Up a notch.', 'Leave it.', 'Through it.'])
const thenFree = (x) => { const t = /^(the )?same$/i.test(x) ? `${x}, okay.` : `${x}.`; return THEN_KEEP.has(t) ? null : t }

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
const { routineOf, clashes, hhmm, jitter, reminderTime } = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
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
let MODE = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false, compose: true, natural: true, nb: { chipPref: true, typedYes: true, memoryFeel: true, convo: true } }
// J429 (the product owner: "a simulation should be like a person talking with an agent"):
//   natural   ON for every Series B run with data sources (both arms, 20 seeds, the variants, the power check); OFF with
//             the composer for the Series A reproduction checks. Words and timing only (Phase A): the coach listens,
//             remembers, fits the person and the hour (./coach.mjs, ./reflect.mjs); the person texts like themselves
//             (./natural.mjs: case, bubbles, typos and fixes, think and typing time, writing first where the outcome
//             is already decided). New roll keys only (`|nx…`); docs/simulation/board/series-b/audit/strip-compare.mjs
//             proves every outcome, verdict and power number is unchanged.
//   nb        Phase B, each pre-registered in docs/requests/J429-simulator-natural-conversation.md and switched on one at a time; these may move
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
  // J452 (words only): a night-shift worker's day runs through the night, so the late-workout card speaks of her day and of
  // falling asleep, not of "nights" (Lina, the open decision in the natural-conversation skill §9). Same rule, same number.
  if ((P.traits ?? []).includes('Shift worker')) for (const i of dec.insights) if (i.rule === 'late-workout') i.text = i.text.replace(/^Late workouts on (\d+) nights this week, and slower nights after them/, 'Workouts late in your day on $1 days this week, and slower to fall asleep after them')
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
  // J429: the natural layer, for a run with data sources (the persona types from voices.mjs).
  const NX = MODE.natural && MODE.compose && !!data
  // J436: cards in this run name practices by their plain label (CO.PLAIN_NAME), never the catalogue's.
  st.nat = NX
  const NB = MODE.nb ?? {}
  const FP = NAT.FINGERPRINT[P.id]
  // J438: words too common in the coach's own lines to name a remembered fact.
  const FACT_COMMON = new Set(['work', 'home', 'family', 'phone', 'kids', 'sleep', 'away', 'quiet', 'settle', 'through', 'later', 'today', 'tonight', 'this', 'that', 'with', 'your', 'then', 'first', 'again', 'still', 'week', 'just', 'what', 'when', 'have', 'been', 'from', 'about', 'there', 'their', 'some', 'like', 'into', 'more', 'less', 'over', 'after', 'before', 'once', 'well', 'good', 'done', 'time', 'days', 'night', 'nights', 'evening', 'morning', 'hard'])
  /** J438: a told sentence with nothing in it to say back ("same", "meh"): a bridge only when there is nothing else. */
  const TRIVIAL = /^(the )?(same|ok|okay|meh|fine|eh|so-?so|idk|dunno)$/i
  /** J439 (every seed of the 7th, N11): a told sentence that says nothing to reflect (“About the same”, “Not sure”, “So so”). */
  /** J439: a question typed without a question mark (“can it be shorter”, “does it matter if i do it in bed”). */
  const ASKS_RE = /^(is it|is that|should i|can i|can it|could it|do i|does it|will it|how do i|what if i)\b/i
  // J440 (every seed of the 8th, N11): “Much as before”, “Can’t tell”, “Don’t know” are no more to say back than “same”.
  const EMPTY_TOLD = /^(about |pretty much |much )?(the same|same( as (before|always|usual))?|as before|ok|okay|meh|fine|eh|so-?so|so so|idk|dunno|not sure|not really|not today|no idea|no change|nothing( much)?|nah|no|not much|can.?t tell|cannot tell|hard to (tell|say)|don.?t know|do not know)( really| tbh| i guess)?$/i
  const nx = { used: new Map(), q: new Map(), answeredQ: new Set(), sent: new Set(), facts: [], teaser: null, lastBand: null, talk: 0, toks: new Map(), tok: 0, cue: null, lastWords: null, thenN: 0, bridge: null }
  const routine = routineOf(P)
  const evening = P.id !== 'lina' && (routine.play >= 17 * 60 || routine.play < 4 * 60)
  // One filtered copy per bank, so the least-used counts (keyed by the bank) carry across chapters.
  const dayCache = new Map()
  const dayFit = (bank) => { if (evening) return bank; if (!dayCache.has(bank)) { const b = bank.filter((x) => !CO.EVENING_WORDS.test(typeof x === 'string' ? x : x.t)); dayCache.set(bank, b.length ? b : bank) } return dayCache.get(bank) }
  const say1 = (bank, salt, vals, avoid = null) => CO.pick(dayFit(bank), P.id, nx.used, salt, (t) => (vals ? CO.fill(t, { flip: P.flip, ...vals }) : t), avoid)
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
  const ratingReply = (b, aft, d, key, chip = `${b} → ${aft}`, evNow = [], seen = d) => {
    // J429 (N26): under the natural layer the words follow the before → now the person sees, not the hidden number.
    const dd = NX ? seen : d
    const k = dd >= 1 ? 'pos' : dd <= -1 ? 'neg' : 'neu'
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
  /* ---------- J429: the natural layer's post-pass (MODE.natural; words and timing only) ----------
   * Runs after every roll of the chapter is spent and after the composer has packed its turns. It never adds or removes
   * an ask, a card or a play: it resolves what the coach says back (C1), carries the "next" line into the next chapter
   * (C9), calls back one remembered fact (C2), bridges to a referral (C10), rewrites reminders (C11) and steer lines
   * (C12), and gives every reply of the person its bubbles and timing (§6). Messages the person writes first are added
   * only where the outcome is already decided (a missed day, a better check-in), as statements nobody answers. */
  const visBand = (e, which) => { const k = e.checkin; if (!k) return null; const v = k.felt ? k.felt[which] : k[which]; return bandOf(v) }
  const visDir = (e) => { const k = e.checkin; if (!k) return 0; if (k.format === 'number' || !k.format) return Math.sign(k.after - k.before); return Math.sign(visBand(e, 'after') - visBand(e, 'before')) }
  const splitNote = (t) => { const i = t.indexOf(' · '); return i < 0 ? { chip: t, note: null } : { chip: t.slice(0, i), note: t.slice(i + 3) } }
  /** The bank line and its add-on inside a message (joinLine joined them), for the reflection sidecar. */
  const partsOfMsg = (t, core) => { if (!core || !t.startsWith(core.slice(0, Math.min(core.length, 6)))) return { head: t, add: null }; const rest = t.slice(core.length).replace(/^\.?\s+/, ''); return { head: core, add: rest || null } }
  const DEFLECT_RE = /^(idk|dunno|no idea|not sure|pass|skip|later|not now|next q|meh|no clue|ask me later|hmm i don.t know|can i skip|i am not sure|let me think|i could not tell|hard to (say|put)|unclear|no data|don.t know|can.t say|cant say)/i
  const cap1 = (x) => x.charAt(0).toUpperCase() + x.slice(1)
  /** J439 (every seed of the 7th, N52): a short answer that is a whole clause (“hotel bed is weird”) is said back as a
   *  reaction with their words as a fragment (“Weird, the hotel bed.”), never as their clause with “, then.”. */
  const fragOf = (said) => {
    const m = /^(.+?)\s+(?:is|are|was|were)\s+(.+)$/i.exec(said)
    if (!m || /^(it|this|that|i|you|he|she|we|they|there|everything|nothing|something)$/i.test(m[1].trim())) return null
    const subj = m[1].trim()
    const det = /^(the|a|an|my|your|his|her|our|their|this|that)\b/i.test(subj) ? subj : `the ${subj}`
    return `${cap1(m[2].trim())}, ${CO.echoWords(det)}.`
  }
  // J435: what the coach says back to a check-in: up, the same, still low (the same in the bottom two) or down; close to
  // the person's sleep, the short version that lets them go. `nx.late` is set per chapter by naturalize().
  const afterKey = (e) => { const dir = visDir(e); return dir > 0 ? 'up' : dir < 0 ? 'down' : visBand(e, 'after') <= 1 ? 'low' : 'same' }
  const afterBank = (e, late = false) => (late ? CO.AFTER_LATE : CO.AFTER_CHECKIN)[afterKey(e)]
  const replyTo = (e) => {
    const r = e?.reply
    if (!r || r.kind === 'none' || r.t == null) return ''
    const salt = ch0 * 3 + (e.slot ?? 0)
    if (e.ui === 'rating') {
      // J438 (every seed, N4): the note as written before any slip, so its reflection is found.
      const { note } = splitNote(r.base ?? r.t)
      const dir = visDir(e)
      if (note) {
        const ab = CO.answerBack(note)
        // J438 (every seed, N32): the answer to a question in the note is said back like a reflection, so close to
        // sleep it gets the same short let-go after it.
        if (ab) { nx.ackOf.set(e, { refl: ab, key: afterKey(e) }); return ab }
        const head = note.split(/(?<=[.!?])\s+/)[0]
        const add = note.length > head.length ? note.slice(head.length).trim() : null
        const refl = CO.reflectionOf(add) ?? CO.reflectionOf(head) ?? CO.reflectionOf(note) ?? CO.reflectAny(note)
        // J435: close to sleep, their words said back and then let them go.
        if (refl) { nx.ackOf.set(e, { refl, key: afterKey(e) }); return refl }
      }
      nx.ackOf.set(e, { refl: null, key: afterKey(e) })
      return say1(afterBank(e), salt)
    }
    const t = r.base ?? r.t
    const ab = CO.answerBack(t)
    if (ab) {
      // J436 (N36): a message with a question and something told: the answer first (T5), then their words said back.
      const { head, add } = partsOfMsg(t, r.core)
      const told = [head, add].filter((x) => x && !CO.answerBack(x))
      // J439 (every seed of the 7th, N36): a long message that carries its question inside (a story bank line) is said
      // back from the whole line's reflection when its parts have none.
      const refl = told.map((x) => CO.reflectionOf(x)).find(Boolean) ?? (told.length ? CO.reflectAny(t) : null)
      return refl ? `${ab} ${refl.split(/(?<=[.!?])\s+/)[0]}` : ab
    }
    // J435: "how did it go?" after a told life event is answered by what kind of event it was and how it went.
    if (e.id === 'LV-ask' && e.hook) {
      const ty = e.hook.type, bad = CO.LV_NOT_GOOD.test(t)
      const k = ty === 'good' ? 'good' : ['bad-news', 'sick', 'sick-kid'].includes(ty) ? (bad ? 'hardStill' : 'hardOk') : bad ? 'busyHard' : 'busyOk'
      // J438 (every seed, N4): an answer of six words or more is said back first ("Talking to your mum helped a bit.").
      const refl = CO.reflectAny(t)
      return refl ? `${refl} ${say1(CO.LV_BACK[k], salt)}` : say1(CO.LV_BACK[k], salt)
    }
    if (e.noEcho) { delete e.noEcho; return '' }
    if (r.kind === 'tap') {
      if (t === 'Nothing') return say1(CO.NOTHING, salt)
      if (/^(Not sure|Neither|Same as now|Not yet|Keep as is)$/.test(t) || e.ui === 'change') return ''
      // J435: an action or a state is said back in words ("You tense up, then."), not echoed as a label.
      if (t in CO.CHIP_SAY) return CO.CHIP_SAY[t]
      return say1(CO.CHIP_ECHO, salt, { chip: t, chipLc: t.toLowerCase() })
    }
    if (r.style === 'deflect' || DEFLECT_RE.test(t.trim())) return say1(CO.DEFLECTED, salt)
    const { head, add } = partsOfMsg(t, r.core)
    const refl = CO.reflectionOf(add) ?? CO.reflectionOf(head) ?? CO.reflectAny(t)
    if (refl) return refl
    const said = head.replace(/[.!?]+$/, '').replace(/^\W+/, '')
    if (said.split(/\s+/).length <= 4 && /^[a-z’' ,]+$/i.test(said)) return fragOf(said) ?? say1(CO.SHORT_ECHO, salt, { said: cap1(CO.echoWords(said)) })
    return ''
  }
  /** J436 (N36): a word back for a short answer when the next thing is a new question or a card (never nothing). */
  const ackShort = (e) => {
    const t = (e.reply.base ?? e.reply.t ?? '').trim()
    const salt = ch0 * 3 + (e.slot ?? 0) + 1
    if (t in CO.CHIP_ECHO_SAY) return CO.CHIP_ECHO_SAY[t]
    if (t === 'Keep as is') return ''
    if (e.reply.kind === 'tap') return t in CO.CHIP_SAY && CO.CHIP_SAY[t] ? CO.CHIP_SAY[t] : say1(CO.CHIP_ECHO.filter((x) => x.t), salt, { chip: t, chipLc: t.toLowerCase() })
    if (e.reply.style === 'deflect' || DEFLECT_RE.test(t)) return 'That’s fine.'
    // J440 (every seed of the 8th, N36): an answer that tells what is going on instead (an aside) gets a reaction to it.
    if (e.reply.style === 'aside') { const ra = CO.reflectAny(t); if (ra) return ra }
    const said = t.replace(/[.!?]+$/, '').replace(/^\W+/, '')
    if (/^[a-z’' ,]+$/i.test(said) && said.split(/\s+/).length <= 5) return fragOf(said) ?? say1(CO.SHORT_ECHO, salt, { said: cap1(CO.echoWords(said)) })
    // J438 (every seed, N4): a longer answer is said back, never met with a bare "Okay.".
    const refl = CO.reflectAny(t)
    if (refl) return refl
    const head4 = said.split(/[.!?,;]/)[0].trim().split(/\s+/).slice(0, 5).join(' ')
    return /^[a-z’' ]+$/i.test(head4) && head4.split(/\s+/).length >= 2 ? fragOf(head4) ?? `${cap1(CO.echoWords(head4))}, then.` : 'Okay.'
  }
  let ch0 = 0
  /** When this chapter plays: an early chapter (two planned on one day) moves to before the usual chat (timeline.ts). */
  const playAtNx = (c, next) => (next && next.day <= c.day ? routine.chat - (routine.play - routine.chat + 40) + 20 : routine.play)
  /** J435: is the check-in close to the person's sleep? The chapter starts on a typed or tapped yes on the day it is
   *  offered (timeline.ts: right after it), else at the routine's slot; the check-in follows the chapter. */
  /** J435: an early chapter (timeline.ts isEarly): played on or after the day the next one is offered. */
  const isEarlyNx = (next, pl) => !!next && pl.ok && next.day + st.day <= pl.attempts[pl.attempts.length - 1].day
  const greetingOf = () => (CO.REGISTER[P.id]?.tone === 'short' ? `Hi ${P.name}.` : CO.OPENER[P.id].replace(/ Here’s (a|the|a short|a gentle) plan[^.]*\.$| Your plan:$/, ''))
  const checkinClock = (log, pl, c, next, minutes, reminders) => {
    const early = isEarlyNx(next, pl)
    const shift = early ? -(routine.play - routine.chat + 40) : 0
    const ce = log.find((x) => x.ui === 'confirm' && !x.quiet)
    const yes = !!ce?.reply && ce.reply.kind !== 'none' && (ce.reply.consent || ce.reply.t === 'Ready')
    let start = routine.play + shift + 3
    // J436: the day's second chapter starts after the first one's evening (timeline.ts chatStart); a question left
    // unanswered adds the coach's wait (N34) before the next bubble.
    const t0 = Math.max(routine.chat + shift + 3, nx.prevEarly && (pl.attempts[0]?.day ?? c.day) <= nx.prevEarly.day ? nx.prevEarly.end : -Infinity)
    const waits = log.filter((x) => x.window === 'Before' && !x.quiet && x.reply?.wait).reduce((a, x) => a + x.reply.wait, 0)
    start = Math.max(start, t0 + waits + 1)
    if (yes && pl.attempts.length === 1 && pl.attempts[0].ok) {
      let t = t0
      for (const x of log) {
        if (x.window !== 'Before' || x.quiet) continue
        if (x.userFirst && x.saidLat) t += x.saidLat
        const r = x.reply
        if (r && r.kind !== 'none' && r.kind !== 'n/a' && r.t != null) t += (r.lat ?? 2) + 1
        if (r?.wait) t += r.wait
        if (x === ce) break
      }
      start = Math.max(Math.min(t, routine.play + shift - 10 + waits), t0 + waits) + 1
    }
    // A reminder on the day it is played comes first (a way back's one tap starts it right then).
    const playDay = pl.attempts[pl.attempts.length - 1]?.day
    for (const x of reminders ?? []) {
      const d = Number(/day (\d+)\)/.exec(x.text)?.[1] ?? NaN)
      const m = /sent at (\d{1,2}):(\d{2})/.exec(x.text)
      if (d === playDay) start = Math.max(start, (m ? Number(m[1]) * 60 + Number(m[2]) : routine.reminder) + 1)
    }
    return (((start + minutes + 1) % 1440) + 1440) % 1440
  }
  /** The person's bubbles for one message, styled to their fingerprint, maybe split, maybe with a slip and its fix. */
  const bubblesOf = (text0, { mood = 'neu', typo0 = null } = {}) => {
    let text = text0
    for (const [re, to] of NAT.REPHRASE_NO_PRIOR) text = text.replace(re, to)
    const fpSplit = FP.split * (mood === 'neg' ? 1.5 : 1)
    const sents = NAT.sentencesOf(text)
    let parts = [text]
    // J438 (every seed, N23): a split-prone person's first long message arrives in bubbles (the quota starts full), so a
    // run with few long messages still shows how they type.
    if (fpSplit > 0 && !nx.q.has('split')) nx.q.set('split', 1 - Math.min(0.9, fpSplit))
    if (fpSplit > 0 && sents.length >= 2 && text.split(/\s+/).length >= 12 && NAT.quota(nx.q, 'split', Math.min(0.9, fpSplit))) parts = NAT.chunks(sents, Math.min(4, sents.length))
    const out = []
    parts.forEach((pt, i) => {
      let t = NAT.styleLine(pt, FP, { caps: NAT.quota(nx.q, 'caps', FP.caps), stop: NAT.quota(nx.q, 'stop', FP.stopDev ?? 0) })
      if (i === parts.length - 1 && mood !== 'neg') {
        if (FP.laugh && !/\b(lol|haha|hehe)\b/i.test(text) && NAT.quota(nx.q, 'laugh', FP.laugh.rate)) t = `${t} ${FP.laugh.tokens[0]}`
        if (FP.emoji && !/\p{Extended_Pictographic}|:\)/u.test(text) && NAT.quota(nx.q, 'emoji', FP.emoji.rate)) t = `${t} ${FP.emoji.set[nx.tok % FP.emoji.set.length]}`
      }
      // J438 (every seed, personaRepeat): a sentence of three words or more this person already sent is not sent again
      // word for word: a laugh or emoji added in rendering goes; otherwise it says it is a repeat ("…, again.").
      {
        const k = (x) => x.toLowerCase().replace(/[^a-z’' ]/g, '').replace(/\s+/g, ' ').trim()
        const n3 = (x) => x.trim().split(/\s+/).length >= 3
        if (n3(t) && nx.sent.has(k(t))) {
          const bare = t.replace(/\s+(lol|haha|hehe)$|\s+\p{Extended_Pictographic}\uFE0F?$/u, '')
          if (bare !== t && (!n3(bare) || !nx.sent.has(k(bare)))) t = bare
          else t = /[.!?]$/.test(t) ? t.replace(/[.!?]$/, (m) => `, again${m}`) : `${t} again`
        }
        if (n3(t)) nx.sent.add(k(t))
      }
      let fix = null
      if (typo0 && t.includes(typo0.bad)) fix = typo0
      // J438 (every seed, N24): a slip is only counted where one can happen (a bubble with a word to slip on), so a
      // person who makes typos makes them in the run, not on "ok".
      else if (!typo0 && FP.typo) { const sl = NAT.slip(t, roll(`${P.id}|${ch0}|nxtypo|${nx.tok}`)); if (sl && NAT.quota(nx.q, 'typo', FP.typo)) { nx.tok++; fix = { ...sl, fixed: t }; t = sl.text } }
      out.push({ t, gap: i === 0 ? 0 : Math.max(0, Math.ceil(NAT.typeMin(FP, t)) - 1) + (roll(`${P.id}|${ch0}|nxgap|${nx.tok++}`) < 0.5 ? 0 : 1) })
      if (fix && FP.repair && NAT.quota(nx.q, 'repair', FP.repair.rate)) {
        const rp = NAT.repairOf(FP.repair.style, fix.fixed ?? t, fix.word)
        out.push({ t: rp, gap: Math.max(0, Math.ceil(NAT.typeMin(FP, rp)) - 1), repair: true })
      }
    })
    return out
  }
  /** Timing and bubbles for one answered ask (or a message the person writes first). */
  const display = (key, { kind, text, chip = null, pref = false, dispref = false, late = false, mood = 'neu', typo0 = null }) => {
    const parts = chip ? [{ t: chip, gap: 0 }] : []
    if (text) parts.push(...bubblesOf(text, { mood, typo0 }).map((x, i) => (chip && i === 0 ? { ...x, gap: Math.max(1, Math.ceil(NAT.typeMin(FP, x.t))) } : x)))
    const firstTyped = !chip && kind === 'typed'
    const lat = NAT.latencyOf(FP, { text: firstTyped ? parts[0].t : '', kind: firstTyped ? 'typed' : 'tap', pref, dispref, late, r: roll(`${key}|nxlat`), rLate: roll(`${key}|nxlate`) })
    return { parts, lat }
  }
  const onceUsed = new Map()
  const pickOnce = (bank, key) => {
    // Lines of three words or more are used once each (a person does not send the same sentence twice); short ones at
    // most twice (the persona voice rule's cap); when nothing is left the caller falls back (a tap, or nothing).
    const fresh = bank.filter((x) => (onceUsed.get(x) ?? 0) < (x.split(/\s+/).length < 3 ? 2 : 1))
    if (!fresh.length) return null
    const x = fresh[Math.floor(roll(key) * fresh.length) % fresh.length]
    onceUsed.set(x, (onceUsed.get(x) ?? 0) + 1)
    return x
  }
  function naturalize({ ch, c, log, reminders, steerOut, pl, end, next, minutes, leadNow = null }) {
    ch0 = ch
    const R = CO.chapterRef(P.id, P.flip, minutes, playAtNx(c, next), c.kind)
    // J435: is the check-in close to the person's sleep? The chapter starts on a typed or tapped yes on the day it is
    // offered (timeline.ts: right after it), else at the routine's slot; the check-in follows the chapter.
    nx.ackOf = new Map()
    nx.saidBackTexts = new Set()
    const vals = { ...R, flip: P.flip }
    const visible = (x) => x.window === 'Before' && !x.quiet && !(x.userFirst && x.said)
    const frameLines = Object.values(CO.FRAME).flat().map((x) => CO.fill(x.t, vals)).sort((a, b) => b.length - a.length)
    // "A repeat of last time." next to "This one is for the day after a bad one." says two things about one chapter.
    const revisitLines = CO.REVISIT.map((x) => CO.fill(x.t, vals)).sort((a, b) => b.length - a.length)
    // J435 (C6): "One rough night doesn’t undo the trend" only after they said it was one rough night.
    if (!log.some((x) => x.id === '046' && x.reply?.t === 'One rough one')) for (const x of log) x.text = x.text.replace(/One rough (night|day) doesn’t undo the trend\. /, '')
    // J435 (C6): a cue named in this chapter is not followed by "Any small cue works" as if nobody had answered.
    {
      const cueQ = log.find((x) => x.id === '036' && x.reply && x.reply.kind !== 'none' && x.reply.t && !/^(Open Aurelia)$/i.test(x.reply.t))
      if (cueQ) {
        // J436 (N36): said back here only when this is the very next bubble; with another question in between, the
        // answer gets its own word back and the frame line goes (it would follow the next answer, not the cue).
        const nextVis = log.slice(log.indexOf(cueQ) + 1).find((y) => y.window === 'Before' && !y.quiet)
        for (const x of log.slice(log.indexOf(cueQ) + 1)) {
          for (const g of CO.FRAME['037'].filter((y) => !y.needs)) if (x.text.includes(g.t)) {
            // The cue is said back here, once ("Tea it is."), so the answer itself gets no separate echo.
            const cue = cap1(cueQ.reply.t.replace(/[.!?]+$/, '').trim())
            if (x === nextVis) {
              x.text = x.text.replace(g.t, `${cue} it is. ${g.tone === 'short' ? 'The same cue most days is enough.' : 'Small and repeatable beats perfect. The same cue most days is enough.'}`)
              cueQ.noEcho = true
            } else if (x.text.replace(g.t, '').trim()) x.text = x.text.replace(g.t, '').replace(/\s{2,}/g, ' ').trim()
          }
        }
      }
    }
    let namedBefore = false
    // J438 (every seed, N5): a chapter whose lines already name something they told earlier (a life event still on, the
    // calendar's week, a cue in the preview) has had its one callback.
    {
      const fw = (t) => (t ?? '').toLowerCase().split(/[^a-z’']+/).filter((w) => w.length >= 4 && !FACT_COMMON.has(w))
      const told = new Set(log.filter((x) => x.reply?.t && x.reply.kind !== 'n/a').flatMap((x) => fw(x.reply.base ?? x.reply.t)))
      const said = new Set(log.filter((x) => !x.quiet).flatMap((x) => fw(x.text)))
      namedBefore = nx.facts.some((x) => x.ch < ch && fw(x.kind === 'event' ? x.gist : x.said).some((w) => said.has(w) && !told.has(w)))
    }
    // J440 (every seed of the 8th, N5 and C2): a told event that is due to be asked about (over, or two chapters on) is this
    // chapter's one callback; the preview does not name their cue again in its place (Maya: “Tea first, then this one.” three
    // chapters running, the design review never asked about).
    const eventDue = nx.facts.some((x) => x.kind === 'event' && !x.done && x.ch < ch && ((pl.attempts[0]?.day ?? c.day) > x.to || ch - x.ch >= 2))
    // 1. the preview carried from the last chapter (C9) opens this one
    let calledBack = false
    if (namedBefore) calledBack = true
    if (nx.teaser) {
      // Said next to the offer of the chapter it describes (else the first bubble), never before a conversation.
      const first = log.find((x) => x.ui === 'confirm' && !x.quiet) ?? log.find((x) => visible(x) && x.ui !== 'talk')
      // The preview that names their cue is this chapter's one callback (C2).
      if (nx.teaser[0] === '040' && nx.cue && !namedBefore && !eventDue) { for (const f of nx.facts) if (f.kind === 'cue' && !f.done) f.done = ch; calledBack = true }
      if (first) {
        const ids = nx.teaser
        const id = ids[0]
        const bank = id === '040' && (!nx.cue || namedBefore || eventDue) ? CO.PREVIEW['040n'] : CO.PREVIEW[id]
        // J435: the stage line already says it ("Now it’s about making it a habit."): no second sentence saying the same.
        const stageSaid = (id === '035' || id === '070') && log.some((x) => CO.STAGE[id === '035' ? 'habit' : 'skill'].some((y) => x.text.includes(y.t)))
        if (bank && !stageSaid) {
          const pv = CO.fill(bank[(ch + P.id.length) % bank.length], { ...vals, cue: nx.cue ? nx.cue.toLowerCase() : '' })
          // J435: the offer says what the chapter is about once. A framing line next to the preview made a five-sentence
          // paragraph ("Today is about the body side of settling. Let the mattress and pillow hold you. …"): it goes.
          for (const fr of [...frameLines, ...revisitLines]) if (first.text.includes(fr)) first.text = first.text.replace(fr, '').replace(/\s{2,}/g, ' ').trim()
          // J439 (every seed of the 7th, T5): a bubble that answers a question they asked (“Can I skip this one?”) leads with
          // the answer, so the preview is not said there (it is optional; the answer is not).
          const asked = [...first.text.matchAll(/\u0002(\d+)\u0002/g)].some((m) => { const src = nx.toks.get(Number(m[1])); return !!src?.reply?.t && src.reply.kind === 'typed' && !!CO.answerBack(src.reply.base ?? src.reply.t) })
          if (!asked) first.text = `${pv} ${first.text}`
        }
        ;(first.merged ??= []).push(...ids)
      }
      nx.teaser = null
    }
    // 1a. J436 (N38): the busy-day chapter after "Calm" or "Normal" is not called a busy-day one.
    {
      const dq = log.find((x) => x.id === '061' && x.reply && /^(Calm|Normal)$/.test(x.reply.t ?? ''))
      if (dq) for (const x of log.slice(log.indexOf(dq) + 1)) for (const pv of CO.PREVIEW['060']) if (x.text.includes(pv)) x.text = x.text.replace(pv, CO.CALM_PREVIEW)
    }
    // 1c. J436 (N46): after bad news or illness the person told this chapter, no curriculum line (C8: it waits).
    {
      const ev = log.find((x) => x.id === 'EV' && x.event && ['bad-news', 'sick', 'sick-kid'].includes(x.event.type))
      if (ev) {
        const stageLines = Object.values(CO.STAGE).flat().map((x) => x.t).sort((a, b) => b.length - a.length)
        for (const x of log.slice(log.indexOf(ev) + 1)) {
          if (x.window !== 'Before') continue
          for (const l of stageLines) if (x.text.includes(l)) x.text = x.text.replace(l, '').replace(/\s{2,}/g, ' ').trim()
          if (!x.text && x.card) x.text = 'The plan as it stands, for whenever you want it:'
        }
      }
    }
    // 1d. J436 (N47): the day's second chapter says it is another one, on its offer (else its first bubble).
    if (nx.prevEarly && (pl.attempts[0]?.day ?? c.day) <= nx.prevEarly.day) {
      const target = log.find((x) => x.ui === 'confirm' && !x.quiet) ?? log.find(visible)
      // J438 (every seed, N33): after any word back to their answer (the tokens that open the bubble), not before it.
      if (target) target.text = target.text.replace(/^((?:\u0002\d+\u0002\s?)*)/, (m) => `${m}${say1(CO.SECOND, ch)} `)
    }
    // J439 (step 0): the plan change from the last chapter, said with this offer when it really happened (another lead; a
    // shorter chapter), so it is never a line alone the morning after. After any word back to their answer and after the
    // day's second-chapter line (1d), before the rest of the offer.
    if (nx.carry) {
      const k = nx.carry
      nx.carry = null
      const happened = k.change === 'swap' ? leadNow !== null && k.lead !== null && leadNow !== k.lead : minutes < k.minutes
      const target = log.find((x) => x.ui === 'confirm' && !x.quiet) ?? log.find((x) => visible(x) && x.ui !== 'talk')
      if (happened && target) {
        const line = say1(k.change === 'swap' ? CO.CARRY.swap : CO.CARRY.down, ch)
        const sec = CO.SECOND.map((y) => y.t).find((y) => target.text.includes(y))
        target.text = sec ? target.text.replace(sec, `${sec} ${line}`) : target.text.replace(/^((?:\u0002\d+\u0002\s?)*)/, (m) => `${m}${line} `)
      }
    }
    // 1b. the consent was not sent after an unanswered question: the question says the chapter is there either way
    const quietC = log.find((x) => x.ui === 'confirm' && x.quiet)
    if (quietC) {
      const q = [...log].reverse().find((x) => log.indexOf(x) < log.indexOf(quietC) && x.window === 'Before' && !x.quiet && x.reply?.kind === 'none')
      if (q) q.text = `${q.text} ${say1(CO.EITHER_WAY, ch, vals)}`
    }
    // 2. one callback to a fact the person told (C2), the oldest first
    const day = pl.attempts[0]?.day ?? c.day
    const f = calledBack ? null : nx.facts.filter((x) => !x.done && x.ch < ch).sort((a, b) => (a.kind === 'event' && b.kind !== 'event' && day > a.to ? -1 : b.kind === 'event' && a.kind !== 'event' && day > b.to ? 1 : 0) || a.ch - b.ch).find((x) => x.kind !== 'event' || day > x.to || ch - x.ch >= 2) ?? null // J439: an event still on, from two chapters on (three left a short journey with none)
    if (f) {
      const ce = log.find((x) => x.ui === 'confirm' && !x.quiet && x.text.trim().endsWith('?'))
      const said = f.said.replace(/[.!?]+$/, '')
      const v2 = { ...vals, said: f.kind === 'boundary' ? said : said.toLowerCase(), Said: cap1(said), gist: f.gist }
      // J438 (every seed, N47): the consent rewritten with their cue or phrase keeps the day's second-chapter line.
      if ((f.kind === 'cue' || f.kind === 'boundary') && ce) { const sec = CO.SECOND.map((y) => y.t).find((y) => ce.text.includes(y)); ce.text = `${(ce.text.match(/\u0002\d+\u0002\s?/g) ?? []).join('')}${sec ? `${sec} ` : ''}${CO.fill(CO.CALLBACK[f.kind][(ch + f.ch) % CO.CALLBACK[f.kind].length], v2)}`; f.done = ch }
      else {
        const first = log.find(visible)
        if (first) {
          const bank = f.kind === 'event' ? CO.CALLBACK[f.good ? 'eventGood' : f.bad ? 'event' : 'eventBusy'] : CO.CALLBACK[`${f.kind}S`]
          first.text = `${CO.fill(bank[(ch + f.ch) % bank.length], v2)} ${first.text}`
          f.done = ch
        }
      }
    }
    // 3. what the coach says back (tokens), and the "next" line leaves this chapter
    const lastRating = log.find((x) => x.ui === 'rating' && x.reply?.kind !== 'none' && x.reply?.t)
    const referral = steerOut?.change === 'referral'
    let teased = false
    const saidBack = new Map()
    for (let i = log.length - 1; i >= 0; i--) if (log[i].tease && log[i].text === '\u0001') { log.splice(i, 1); teased = true }
    for (const e of log) {
      if (e.text.includes('\u0001')) { e.text = e.text.replace(/\u0001\s?/g, '').trim(); teased = true }
      e.text = e.text.replace(/\u0002(\d+)\u0002\s?/g, (_, k, off, all) => {
        const src = nx.toks.get(Number(k))
        let x = replyTo(src)
        // J436 (N36): a short answer followed straight by a new question, or a card, gets a word back, never nothing.
        const rest = all.slice(off).replace(/\u0002(\d+)\u0002\s?/g, '').trim()
        const first = rest.split(/(?<=[.?!:])\s+/)[0] ?? ''
        // (Unless the next words already say theirs back: "Here’s the bigger picture …" after "The bigger picture".)
        // (J440, every seed of the 8th, N36: a word the coach's own lines use, “tonight”, “today”, is not their words said back:
        // “Going to a party tonight!” then “Time for tonight’s 8-minute session?” passed it over.)
        const theirs = (src?.reply?.t ?? '').toLowerCase().split(/[^a-z’']+/).filter((w) => w.length >= 4 && !FACT_COMMON.has(w))
        // (J446, N55: a short answer of any length said back whole is an echo too: “Tea” before “Tea it is.” was said twice.)
        const whole = (src?.reply?.base ?? src?.reply?.t ?? '').toLowerCase().replace(/[.!?]+$/, '').trim()
        const echoed = theirs.some((w) => first.toLowerCase().includes(w)) || (whole.length >= 3 && whole.split(/\s+/).length <= 3 && new RegExp(`(^|[^a-z])${whole.replace(/[^a-z ]/g, '.')}([^a-z]|$)`).test(first.toLowerCase()))
        // J439 (step 0): a chip answer followed by a statement gets a word back too (“Jaw” → “Sitting is fine for this one.”).
        if (!x && !echoed && src && src.reply?.t && src.ui !== 'change' && src.ui !== 'rating' && (/\?$/.test(first) || e.card || e.offer || e.ui === 'change' || (src.ui === 'chips' && e.ui === 'say'))) x = ackShort(src)
        if (src) saidBack.set(src, x)
        if (x) nx.saidBackTexts.add(x)
        return x ? `${x} ` : ''
      }).trim()
    }
    if (teased && nx.teaseNow && next && !end) nx.teaser = nx.teaseNow
    nx.teaseNow = null
    // J436 (N43): an entry whose words were all taken (a "next" line that left for the next chapter) is not a bubble.
    for (let i = log.length - 1; i >= 0; i--) if (!log[i].text && !log[i].card && (!log[i].reply || log[i].reply.kind === 'n/a') && !log[i].userFirst) log.splice(i, 1)
    // 4. a check-in without words still gets a word back (C8: the same or lower is acknowledged, not skipped)
    if (lastRating && !lastRating.reply.t.includes(' · ') && !referral) {
      const dir = visDir(lastRating)
      void dir
      nx.ackOf.set(lastRating, { refl: null, key: afterKey(lastRating) })
      const line = say1(afterBank(lastRating), ch + 1)
      const at = log.indexOf(lastRating)
      // J435: said right after the check-in, never folded into the next morning's message ("Lighter, then." at 07:13
      // for a check-in at 23:22 read as a reply nobody waited for).
      // An early chapter (two on one day) says its "morning" messages that same evening, right after: there the line
      // still opens the next message, so the turn stays at two bubbles.
      const morn = isEarlyNx(next, pl) ? log.slice(at + 1).find((x) => x.window === 'After' && !x.quiet) : null
      if (morn) { morn.text = `${line} ${morn.text}`; morn.answerPrefix = line }
      else log.splice(at + 1, 0, { id: 'AI-answer', slot: 4, window: 'After', agent: AGENTS.FC, ui: 'say', text: line, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }, sys: 'says back how the check-in went (J429; J435: in its own bubble, right after)' })
    }
    // 4b. what the coach says back to their words never sits on a data card: the card follows in its own bubble (C8)
    if (lastRating && lastRating.reply.t.includes(' · ')) {
      const at = log.indexOf(lastRating)
      const nx1 = log[at + 1]
      // An early chapter's next message is said that same evening, right after: there it may keep the answer (two bubbles).
      if (nx1 && nx1.window === 'After' && nx1.ui !== 'say' && !(isEarlyNx(next, pl) && !(nx1.card && visBand(lastRating, 'after') <= 1))) {
        const said = saidBack.get(lastRating)
        // J438 (every seed, N30): the answer may sit on a later entry than the next one (after a card): it moves too.
        const holder = said ? (nx1.text.startsWith(said) ? nx1 : log.slice(at + 2).find((x) => x.window === 'After' && x.text?.startsWith(said))) : null
        if (holder) {
          // J435: a message that waits for the morning keeps its own words; a card gets a line for whenever.
          if (holder === nx1) nx1.text = nx1.card ? say1(CO.HOLD, ch) : nx1.text.slice(said.length).trim()
          else holder.text = holder.text.slice(said.length).trim()
          log.splice(at + 1, 0, { id: 'AI-answer', slot: 4, window: 'After', agent: AGENTS.FC, ui: 'say', text: said, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }, sys: 'answers what the person wrote with their check-in (J429: apart from the card)' })
        }
      }
    }
    // 4c. J439 (every seed of the 7th, T1): the goal-reached message and the question that follows it (keep a light version, or
    // a new goal?) are one message, sent with the question (the next morning), so a reply read in the morning never makes
    // three bubbles (the answer, the news, the question). The news keeps its words; nothing is decided differently.
    {
      const fl = log.find((x) => x.window === 'After' && x.ui === 'flip' && !x.quiet && !x.card && x.text)
      const q = fl ? log.slice(log.indexOf(fl) + 1).find((x) => x.window === 'After' && !x.quiet) : null
      if (fl && q && q.id === '100' && q.ui === 'chips' && !/[^.?!]$/.test(fl.text)) { q.text = `${fl.text} ${q.text}`; fl.quiet = true }
    }
    // J436 (N43): 4b can leave the entry it took the answer from with no words: it is not a bubble either.
    for (let i = log.length - 1; i >= 0; i--) if (!log[i].text && !log[i].card && (!log[i].reply || log[i].reply.kind === 'n/a') && !log[i].userFirst) log.splice(i, 1)
    // 5. a hard day: the data card after a low check-in waits behind a hold line (C8)
    if (lastRating && (visDir(lastRating) < 0 || visBand(lastRating, 'after') <= 1)) {
      const cd = log.find((x) => x.window === 'After' && x.card?.brain && x.id === 'DS-insight')
      if (cd) cd.text = `${cd.answerPrefix && cd.text.startsWith(cd.answerPrefix) ? `${cd.answerPrefix} ` : ''}${say1(CO.HOLD, ch)}`
    }
    // 5b. J436 (N41): after a low or lower check-in, a card said later (the next morning) opens with a word about it.
    // J438 (every seed): also in the day's early chapter, whose card comes the same evening.
    if (lastRating && !referral && (visDir(lastRating) < 0 || (visDir(lastRating) <= 0 && visBand(lastRating, 'after') <= 1))) {
      const cd = log.slice(log.indexOf(lastRating) + 1).find((x) => x.window === 'After' && x.card && x.id !== 'AI-answer')
      // J438 (every seed, T1/N30): the day's early chapter says its card that same evening, right after a low check-in:
      // it waits (not shown; the brain's decision is unchanged) and the answer it carried keeps its own bubble.
      if (cd && isEarlyNx(next, pl)) {
        cd.quiet = true
        if (cd.answerPrefix && cd.text.startsWith(cd.answerPrefix) && log[log.indexOf(lastRating) + 1]?.id !== 'AI-answer') log.splice(log.indexOf(lastRating) + 1, 0, { id: 'AI-answer', slot: 4, window: 'After', agent: AGENTS.FC, ui: 'say', text: cd.answerPrefix, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }, sys: 'says back how the check-in went (J438: the card that carried it waits after a low check-in)' })
      } else if (cd) cd.text = `${cd.answerPrefix && cd.text.startsWith(cd.answerPrefix) ? `${cd.answerPrefix} ` : ''}${say1(CO.HOLD_LOW, ch)}`
    }
    // 6. the referral: one line that says back their words, then the rule's text, unchanged (C10)
    if (referral && lastRating) {
      // J436 (NN1, N48): nothing but the one bridge line between the check-in and the referral: a data card that would
      // have come the next morning is not shown before it (the plan pauses; a card there reads as business as usual).
      for (const x of log.slice(log.indexOf(lastRating) + 1)) if (x.window === 'After' && x.card) x.quiet = true
      const { note } = splitNote(lastRating.reply.t)
      const ans = log.find((x) => x.id === 'AI-answer')
      if (note) {
        const head = note.split(/(?<=[.!?])\s+/)[0]
        const add = note.length > head.length ? note.slice(head.length).trim() : null
        // J438 (every seed, NN1): a question in their note is never said back as if it were a statement ("Is it ok to
        // do it lying in bed, then."); the bridge reflects only what they told. With nothing told, the referral alone.
        const told = note.split(/(?<=[.!?])\s+/).filter((x) => !x.includes('?') && !CO.answerBack(x)).join(' ').replace(/[.!?]+$/, '').trim()
        const topic = CO.answerBack(note) ? CO.questionTopic(note) : null
        // Without a reflection: their told sentence closest to three words (at most six), said back ("Heavy, then."), never a
        // whole message.
        const short = told.replace(/\s*[:;]-?[()DPp]|\p{Extended_Pictographic}|\uFE0F/gu, '').split(/(?<=[.!?])\s+/).map((x) => x.replace(/[.!?]+$/, '').trim()).filter((x) => x && x.split(/\s+/).length <= 6).sort((a, b) => (TRIVIAL.test(a) - TRIVIAL.test(b)) || Math.abs(a.split(/\s+/).length - 3) - Math.abs(b.split(/\s+/).length - 3))[0]
        const okBridge = (x) => (x && !/\b(but|at least|i understand|i know how)\b/i.test(x) ? x : null)
        // J439 (every seed of the 7th, N11): a sentence with nothing to reflect is no bridge (“About the same, then.”): the
        // first told sentence that says something (its first clause when it is long, “You had the television on, then.”),
        // else what they asked about (a question without a question mark too: “can it be shorter”), else the referral alone.
        const toldSs = told.replace(/\s*[:;]-?[()DPp]|\p{Extended_Pictographic}|\uFE0F/gu, '').split(/(?<=[.!?])\s+/).map((x) => x.replace(/[.!?]+$/, '').trim()).filter((x) => x && !EMPTY_TOLD.test(x) && !ASKS_RE.test(x))
        const clause = toldSs.map((x) => x.split(/,\s*|\s+(?:but|and|so)\s+/i)[0].trim()).find((x) => x.split(/\s+/).length >= 2 && x.split(/\s+/).length <= 6) ?? null
        const short2 = short && !EMPTY_TOLD.test(short) && !ASKS_RE.test(short) ? short : clause
        const topic2 = topic ?? (short2 ? null : CO.questionTopic(note))
        // J440 (the 7th's read): a filler is not words to say back (“Idk, then.” read flat): with nothing else told, the
        // referral alone (NN1: with no words from the person, the referral alone). Was: their filler said back.
        const fallback = short && !ASKS_RE.test(short) && !EMPTY_TOLD.test(short) ? short : null
        const bridge = okBridge(CO.reflectionOf(add)) ?? okBridge(CO.reflectionOf(head)) ?? okBridge(CO.reflectAny(note)) ?? (topic2 ? `You asked about ${topic2}.` : short2 ? `${cap1(CO.echoWords(short2))}, then.` : fallback ? `${cap1(CO.echoWords(fallback))}, then.` : null)
        if (ans) log.splice(log.indexOf(ans), 1)
        const after = log.filter((x) => x.window === 'After' && !x.quiet && log.indexOf(x) > log.indexOf(lastRating))
        if (!bridge) { for (const x of after.slice(1)) if (!x.card) log.splice(log.indexOf(x), 1) }
        if (bridge) nx.bridge = bridge
        if (!bridge) {} else if (after.length) { after[0].text = `${bridge} ${after[0].text}`; for (const x of after.slice(1)) if (!x.card) log.splice(log.indexOf(x), 1) }
        else log.push({ id: 'AI-bridge', slot: 5, window: 'After', agent: AGENTS.FC, ui: 'bridge', text: bridge, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: one line before the referral.' }, sys: 'bridge before the referral (J429, C10): their words, no advice' })
      }
    }
    // 7. the person's bubbles and timing for every reply
    let k = 0
    for (const e of log) {
      const r = e.reply
      if (!r || r.kind === 'none' || r.kind === 'n/a' || r.t == null) continue
      const key = `${P.id}|${ch}|${e.id}|${k++}`
      const typo0 = r.base ? (() => { const a = r.base.split(/\s+/), b = r.t.split(/\s+/); const i = a.findIndex((w, j) => w !== b[j]); return i < 0 ? null : { bad: b[i], word: a[i].replace(/[^A-Za-z’']/g, '').toLowerCase(), fixed: r.base.split(/(?<=[.!?])\s+/)[0] } })() : null
      if (e.ui === 'rating') {
        const { chip, note } = splitNote(r.t)
        const dir = visDir(e)
        // J439 (step 0, N18): a note that opens with a no (“no change really”, “meh”) is a dispreferred reply: it takes a beat.
        const noNote = !!note && NAT.NO_START.test(note.trim())
        const d = display(key, { kind: 'tap', chip, text: note, pref: !noNote, dispref: noNote, mood: dir < 0 ? 'neg' : dir > 0 ? 'pos' : 'neu', typo0 })
        r.parts = d.parts; r.lat = d.lat
      } else if (r.kind === 'typed') {
        const deflect = r.style === 'deflect' || DEFLECT_RE.test(r.t.trim())
        let text = r.t
        for (const [re, to] of NAT.REPHRASE_NO_PRIOR) text = text.replace(re, to)
        // J438 (every seed, N18): a "no" is dispreferred too, not only a put-off.
        // J439 (step 0, N18): the same reading of a no as the gate's (“nothing”, “none”, “doesn’t” …).
        const d = display(key, { kind: 'typed', text, pref: e.ui === 'confirm', dispref: deflect || /^(no|not really|nope|nah)\b/i.test(text.trim()) || NAT.NO_START.test(text.trim()), late: !!r.late, typo0 })
        r.parts = d.parts; r.lat = d.lat
      } else {
        // J438 (every seed, N18): a "no" chip (No, Not really, Not sure, Nothing …) is dispreferred: it takes longer.
        const no = /^(no\b|not really|not sure|not yet|nope|nah|nothing|none|neither)/i.test(String(r.t))
        const d = display(key, { kind: 'tap', chip: r.t, pref: !no, dispref: no, late: !!r.late })
        r.parts = d.parts; r.lat = d.lat
      }
    }
    // 7b. J436 (N34): a question before the chapter that the person leaves unanswered is not followed a minute later by
    // the next bubble: the coach waits (12–30 minutes, its own roll key, display only) and the next bubble lets it go,
    // unless the question already said it was optional ("If you want: …").
    for (const e of log) {
      if (e.window !== 'Before' || e.quiet || e.ui === 'confirm' || e.reply?.kind !== 'none' || !e.text.includes('?')) continue
      const nxt = log.slice(log.indexOf(e) + 1).find((y) => y.window === 'Before' && !y.quiet)
      if (!nxt) continue
      e.reply.wait = 12 + Math.floor(roll(`${P.id}|${ch}|${e.id}|nxwait`) * 19)
      if (!CO.LETGO_Q.test(e.text)) nxt.text = `${say1(CO.LETGO, ch)} ${nxt.text.replace(/^No rush\. |(?<=\. )No rush\. /, '')}`
    }
    // J435: a check-in close to the person's sleep (its time from the replies' own timing, as timeline.ts places them)
    // is short and lets them go; an answer that arrives after bedtime is read in the morning and gets the plain words.
    {
      const rating = log.find((x) => x.ui === 'rating' && !x.quiet)
      if (rating) {
        const ci = checkinClock(log, pl, c, next, minutes, reminders)
        const toBed = (routine.bed - ci + 1440) % 1440
        // J438 (every seed, N32): this is an estimate of where timeline.ts will put the check-in; ten minutes of margin so a
        // check-in the phone shows 74 minutes before bed is still treated as close to sleep (thirty: a chapter started after a
        // reminder lands later than the estimate).
        const nearBy = (m) => (at) => at >= CO.LATE_CLOCK - m || at < 4 * 60 || (routine.bed - at + 1440) % 1440 <= CO.LATE_BEFORE_BED + m
        const near = nearBy(30), nearText = nearBy(10)
        // J438 (every seed, N32): or at the person's usual slot, where timeline.ts may put it instead (Lina after a shift).
        const nearCi = near(ci) || (pl.ok && near((routine.play + minutes + 5) % 1440))
        // The check-in's own words: the late version when it is surely close to sleep; otherwise only a long one is swapped.
        if (nearText(ci) || (nearCi && rating.text.split(/\s+/).length > 10)) rating.text = say1(CO.CHECKIN_LATE, ch)
        // J438 (every seed, N32): the day's early chapter says its "morning" messages that same evening; close to sleep
        // a data card there would keep them up, so it is not shown (display only: the brain's decision is unchanged).
        if (nearCi && isEarlyNx(next, pl)) {
          for (const x of log.slice(log.indexOf(rating) + 1)) {
            if (x.window !== 'After' || !x.card) continue
            x.quiet = true
            // The answer to the check-in, if it opened that card's message, stays: in its own bubble right after it.
            const said = x.answerPrefix ?? (lastRating ? saidBack.get(lastRating) : null)
            if (said && x.text.startsWith(said) && lastRating && log[log.indexOf(lastRating) + 1]?.id !== 'AI-answer') log.splice(log.indexOf(lastRating) + 1, 0, { id: 'AI-answer', slot: 4, window: 'After', agent: AGENTS.FC, ui: 'say', text: said, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }, sys: 'says back how the check-in went (J438: the card that carried it waits, close to sleep)' })
          }
        }
        // The answer: close to sleep when it arrives close to sleep (and before they are asleep: then it is the morning).
        const ans = lastRating ? log[log.indexOf(lastRating) + 1] : null
        const info = lastRating ? nx.ackOf.get(lastRating) : null
        const lat = lastRating?.reply?.lat
        // J438 (every seed, N32): the timeline's own placing of the answer differs from this estimate by minutes, so a
        // check-in close to sleep always gets the answer that lets them rest; one read in the morning loses its sleep words
        // on the phone (toThread.ts awakeText, N44).
        const late = info ? (info.refl ? `${info.refl} ${CO.CLOSE[info.key === 'up' || info.key === 'same' ? 'ok' : 'low'][(ch + info.refl.length) % 4]}` : null) : null
        void lat; void toBed
        // J438 (every seed, T1): an answer the person sends after bedtime is read and answered in the morning, where the
        // data card and the plan's change follow at once: the answer opens the card's message (two bubbles, not three).
        const cardNext = ans?.id === 'AI-answer' ? log.slice(log.indexOf(ans) + 1).find((x) => x.window === 'After' && !x.quiet && (x.card || x.text)) : null
        // J439 (every seed of the 7th, N30): the plan change no longer follows in the morning (it is said with the next offer),
        // so the answer always keeps its own bubble right after the check-in; merging it into a morning card left a
        // check-in answered seven hours later when the timeline placed their reply before bed.
        if (false && ans?.id === 'AI-answer' && lat !== undefined && lat >= toBed - 5 && cardNext?.card && steerOut && steerOut.change !== 'none' && steerOut.change !== 'keep' && steerOut.change !== 'referral') {
          const vent = (splitNote(lastRating.reply.t).note ?? '').split(/\s+/).length >= 6
          const low = visDir(lastRating) < 0 || (visDir(lastRating) <= 0 && visBand(lastRating, 'after') <= 1)
          // After a long message the card is not on the same bubble as the answer (C8): it waits.
          if (vent) cardNext.quiet = true
          else { cardNext.text = `${ans.text} ${say1(low ? CO.HOLD_LOW : CO.HOLD, ch + 2)}`; log.splice(log.indexOf(ans), 1) }
        } else if (ans?.id === 'AI-answer' && info && nearCi) ans.text = late ?? say1(CO.AFTER_LATE[info.key], ch + 1)
        else if (ans && info && nearCi) {
          const pre = ans.answerPrefix ?? saidBack.get(lastRating)
          if (pre && ans.text.startsWith(pre)) ans.text = `${late ?? say1(CO.AFTER_LATE[info.key], ch + 1)} ${ans.text.slice(pre.length).trim()}`.trim()
        }
      }
    }
    // J438 (every seed, N17): a message they write first takes its typing time (two in one chapter came 0 minutes apart).
    for (const e of log) if (e.userFirst && e.said && !e.saidParts) { const d = display(`${P.id}|${ch}|${e.id}|said`, { kind: 'typed', text: e.said }); e.saidParts = d.parts; e.saidLat = Math.ceil(NAT.typeMin(FP, e.said)) }
    // 8. writing first, where the outcome is already decided (§6.6): at most one a chapter
    if (FP.init && !log.some((x) => x.userFirst) && NAT.quota(nx.q, 'init', FP.init.rate)) {
      const missed = !pl.attempts[0].ok
      const can = FP.init.kinds.filter((kd) => (kd === 'cant' ? missed && !!NAT.CANT[P.id] : kd === 'update' ? !!nx.lastUp && !!NAT.UPDATE[P.id] : kd === 'q' ? !!NAT.ASKS_FIRST[P.id] : kd === 'test' ? !!NAT.TEST[P.id] && ch <= 3 : false))
      const kd = can.length ? can[Math.floor(roll(`${P.id}|${ch}|nxinit`) * can.length) % can.length] : null
      const bank = kd === 'cant' ? NAT.CANT[P.id] : kd === 'update' ? NAT.UPDATE[P.id].map((x) => x.a) : kd === 'q' ? NAT.ASKS_FIRST[P.id] : kd === 'test' ? NAT.TEST[P.id] : null
      const said = bank ? pickOnce(bank, `${P.id}|${ch}|nxinittxt`) : null
      if (!said) nx.q.set('init', (nx.q.get('init') ?? 0) + 1)
      if (said) {
        const answer = kd === 'cant' ? (CO.reflectionOf(said) ?? say1(CO.CANT_BACK, ch)) : kd === 'update' ? NAT.UPDATE[P.id].find((x) => x.a === said).r : kd === 'q' ? CO.answerBack(`${said}?`) : CO.TEST_BACK[ch % CO.TEST_BACK.length]
        const d = display(`${P.id}|${ch}|nxinit`, { kind: 'typed', text: said, dispref: kd === 'cant' })
        const entry = { id: 'NX-init', slot: 1, window: 'Before', agent: AGENTS.FC, ui: 'say', text: answer, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: the coach answers what the person wrote first.' }, sys: `the person wrote first (J429: ${kd}${kd === 'cant' ? ', the chapter was already missed that day' : kd === 'update' ? ', after a better check-in' : ''})`, said, userFirst: true, saidParts: d.parts, saidLat: kd === 'cant' ? d.lat : 0, ...(kd === 'q' ? { answersBack: true } : {}) }
        const first = log.find((x) => visible(x) && x.id !== 'EV' && !x.event)
        if (kd === 'cant') { const ci = log.findIndex((x) => x.ui === 'confirm'); log.splice(ci >= 0 ? ci + 1 : log.filter((x) => x.window === 'Before').length, 0, entry) }
        else if (first) {
          // The coach's answer opens its next bubble, so the turn stays at two bubbles.
          Object.assign(first, { userFirst: true, said, saidParts: d.parts, saidLat: 0, text: `${answer} ${first.text}`, sys: `${first.sys ?? ''}; ${entry.sys}`, ...(kd === 'q' ? { answersBack: true } : {}) })
          // J438 (every seed, order): no one-word reply to a message that hands over to a sheet, a card or the offer.
          if (FP.bc && !first.text.includes('?') && !/:\s*$/.test(first.text) && !first.card && first.ui !== 'change' && first.ui !== 'confirm' && NAT.quota(nx.q, 'bc', FP.bc.rate)) { const t = FP.bc.lines[(ch + said.length) % FP.bc.lines.length]; first.bc = { t, lat: NAT.latencyOf(FP, { text: t, kind: 'typed', pref: true, r: roll(`${P.id}|${ch}|nxinit|nxbc`) }) } }
        } else log.unshift(entry)
      }
    }
    // 9. a one-word reply after the coach answers them (ok, yeah), at the person's rate
    for (const e of log) {
      if (!(e.id === 'AI-answer' || e.id === 'NX-init') || e.text.includes('?') || e.card || /:\s*$/.test(e.text)) continue
      if (FP.bc && NAT.quota(nx.q, 'bc', FP.bc.rate)) { const t = FP.bc.lines[(ch + e.text.length) % FP.bc.lines.length]; e.bc = { t, lat: NAT.latencyOf(FP, { text: t, kind: 'typed', pref: true, r: roll(`${P.id}|${ch}|${e.id}|nxbc`) }) } }
    }
    // 9b. J435: no paragraphs. A bubble before the chapter keeps at most three sentences: what was said back, what the
    // chapter is about and the offer; a "same one again" line goes first, then a framing line, then the preview.
    {
      const filled = (bank) => bank.map((x) => CO.fill(typeof x === 'string' ? x : x.t, { ...vals, cue: nx.cue ? nx.cue.toLowerCase() : '' })).sort((a, b) => b.length - a.length)
      // J439: a carried plan change is the last optional line to go (the change still happens; it is said when it fits).
      const carryLines = [...CO.CARRY.swap, ...CO.CARRY.down].map((y) => y.t)
      const drops = [filled(CO.REVISIT), frameLines, filled(Object.values(CO.PREVIEW).flat()), carryLines]
      const nS = (t) => (t.match(/[.?!](\s|$)/g) ?? []).length
      const shorter = [CO.OK_GOOD, CO.OK_SAID, CO.OK_NEUTRAL].map((b) => [b.find((x) => x.tone === 'any').t, b.find((x) => x.tone === 'short').t])
      for (const e of log) {
        if (e.window !== 'Before' || e.quiet || !e.text) continue
        // Their own news already says how they are ("Less wired this morning."): no "Good to hear you feel ok" after it.
        if (nS(e.text) > 3 && e.userFirst) e.text = e.text.replace(/(Glad|Good to hear) you feel ok\. /, '')
        for (const [a, b] of shorter) if (nS(e.text) > 3 && e.text.includes(a)) e.text = e.text.replace(a, b)
        for (const bank of drops) for (const x of bank) if (nS(e.text) > 3 && e.text.includes(x) && e.text.replace(x, '').trim()) e.text = e.text.replace(x, '').replace(/\s{2,}/g, ' ').trim()
        // J438 (every seed, N13): a bubble longer than the person's register sheds the same optional lines first.
        const wN = (t) => t.split(/\s+/).filter(Boolean).length
        const cap = CO.REGISTER[P.id]?.max ?? 99
        // (Never the preview that names their cue: that is the chapter's one memory.)
        for (const bank of [[...CO.OK_GOOD, ...CO.OK_SAID, ...CO.OK_NEUTRAL, ...CO.OK_MIXED].map((y) => y.t), [CO.CALM_PREVIEW, 'No rush.'], ...drops]) for (const x of bank) if (!(nx.cue && x.toLowerCase().includes(nx.cue.toLowerCase())) && wN(e.text) > cap && nS(e.text) > 2 && e.text.includes(x) && e.text.replace(x, '').trim()) e.text = e.text.replace(x, '').replace(/\s{2,}/g, ' ').trim()
        // J438 (every seed, N33): still a paragraph: the calm-day preview and a lone "No rush." go; a two-sentence answer
        // or word back keeps its first sentence; the day's second-chapter line leads into the offer with a colon.
        for (const x of [CO.CALM_PREVIEW, 'No rush.']) if (nS(e.text) > 3 && e.text.includes(x) && e.text.replace(x, '').trim()) e.text = e.text.replace(x, '').replace(/\s{2,}/g, ' ').trim()
        for (const x of [...CO.ANSWER_BACK.map(([, a]) => a), ...nx.saidBackTexts]) {
          if (nS(e.text) <= 3 || !e.text.includes(x) || nS(x) < 2) continue
          e.text = e.text.replace(x, x.split(/(?<=[.!?])\s+/)[0])
        }
        for (const b of [CO.OK_GOOD, CO.OK_SAID, CO.OK_NEUTRAL, CO.OK_MIXED]) for (const y of b) if (nS(e.text) > 3 && e.text.includes(y.t) && e.text.replace(y.t, '').trim()) e.text = e.text.replace(y.t, '').replace(/\s{2,}/g, ' ').trim()
        // J438: then the stage line (the next chapter's preview says where the plan is going), then a short closing
        // question joins the offer before it ("… is ready whenever you are, shall we start?").
        for (const y of Object.values(CO.STAGE).flat()) if (nS(e.text) > 3 && e.text.includes(y.t) && e.text.replace(y.t, '').trim()) e.text = e.text.replace(y.t, '').replace(/\s{2,}/g, ' ').trim()
        // (A callback to something they told goes only after the stage line: it is the chapter's one memory.)
        if (nS(e.text) > 3) e.text = e.text.replace(/(^|\s)(Hope (you’re through|you enjoyed|[^.?!]{3,40} (went alright|was a good one|wasn’t too much|has eased off|is going well))[^.?!]*\.|Thinking of you after [^.?!]*\.)\s*/, '$1').trim()
        if (nS(e.text) > 3) e.text = e.text.replace(/\.\s+((?:Start|Shall we|Ready|Want|Up for|Okay to|Is now|Fancy|Got a few|Time for|Would you)[^.?!]{0,60}\?)$/, (m, q) => `, ${q.charAt(0).toLowerCase()}${q.slice(1)}`)
        // Last: a two-sentence word back keeps its first sentence ("Coffee and spite. Running on fumes, then." → the first).
        if (nS(e.text) > 3) { const ss = e.text.split(/(?<=[.!?])\s+/); if (ss.length >= 4 && !ss[1].includes('?') && ss[0].split(/\s+/).length <= 8 && ss[1].split(/\s+/).length <= 8 && !CO.SECOND.some((y) => y.t === ss[1]) && !carryLines.includes(ss[1])) e.text = [ss[0], ...ss.slice(2)].join(' ') }
        for (const x of CO.SECOND.map((y) => y.t)) {
          const at = e.text.indexOf(`${x} `)
          if (nS(e.text) <= 3 || at < 0) continue
          const rest = e.text.slice(at + x.length + 1)
          e.text = `${e.text.slice(0, at)}${x.replace(/\.$/, ':')} ${rest.charAt(0).toLowerCase()}${rest.slice(1)}`
        }
      }
    }
    // J438 (every seed, N13): after the chapter too, a bubble longer than the person's register sheds the brain's
    // already-ok statement and a lone "No rush." first.
    {
      const cap = CO.REGISTER[P.id]?.max ?? 99
      const wN = (t) => t.split(/\s+/).filter(Boolean).length
      const nS = (t) => (t.match(/[.?!](\s|$)/g) ?? []).length
      for (const e of log) {
        if (e.window !== 'After' || e.quiet || !e.text) continue
        for (const x of [...[...CO.OK_GOOD, ...CO.OK_SAID, ...CO.OK_NEUTRAL, ...CO.OK_MIXED].map((y) => y.t), 'No rush.', 'Nothing more to do now.']) if (wN(e.text) > cap && nS(e.text) > 1 && e.text.includes(x) && e.text.replace(x, '').trim()) e.text = e.text.replace(x, '').replace(/\s{2,}/g, ' ').trim()
      }
    }
    // 10. facts to remember (C2): a cue, a boundary phrase, a told life event
    for (const e of log) {
      const r = e.reply
      if (r && r.kind !== 'none' && r.t && (e.id === '036' || e.id === '072' || e.id === '082')) {
        const t = (r.core ?? r.base ?? r.t).trim()
        // J438 (every seed): "Later." and "later lol" are a person's own phrase for closing the day (their bank's answer to
        // the phrase question), so a phrase is never dropped for starting with "later"; a put-off is marked `deflect`.
        const putOff = e.id === '082' ? /^(idk|dunno|no idea|not sure|pass|skip|not now|next q|meh|no clue|ask me later)/i.test(t) : DEFLECT_RE.test(t)
        // J438 (every seed): an answer that drifted into their day ("Grandma is unwell. Such a good evening …") is not a cue
        // or a phrase ("Start with grandma is unwell, then …" was said).
        if (!putOff && r.style !== 'deflect' && r.style !== 'aside' && !/^(Open Aurelia|none|no|nope|nah|skip|nothing|doesn.t work.*|doesnt work.*|i do not think.*|i cannot.*|can.t|no idea.*)\.?$/i.test(t)) {
          const kind = e.id === '082' ? 'boundary' : 'cue'
          // J436 (N39): a cue is said back unquoted, so its words turn to the coach's ("my coat" → "your coat").
          // J438 (every seed, grammar): an emoticon, emoji or laugh stays theirs ("Tea and fairy lights :) haha" is
          // remembered as "tea and fairy lights").
          const bare = t.replace(/\s*[:;]-?[()DPp]/g, '').replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').replace(/\s+(haha|hehe|lol)\b/gi, '').replace(/[.!?\s]+$/, '').trim()
          nx.facts.push({ kind, said: kind === 'cue' ? CO.toYou(bare) : bare, ch, gist: t })
          if (kind === 'cue') nx.cue = CO.toYou(bare)
        }
      }
      if (e.id === 'EV' && e.said && e.event) nx.facts.push({ kind: 'event', said: e.said, ch, gist: CO.EVENT_GIST[P.id]?.[e.event.type] ?? e.event.what.toLowerCase(), to: e.event.to, good: e.event.type === 'good', bad: ['bad-news', 'sick', 'sick-kid'].includes(e.event.type) })
    }
    // 11. reminders (C11) and the steer line (C12); the referral's own text never changes
    reminders.forEach((x, i) => {
      const m = /\s*\((?:sent at [\d:]+, )?day \d+\)$/.exec(x.text)
      const bank = /^No rush\. It’s here when you’re ready\./.test(x.text) ? CO.REMIND.morning : P.id === 'lina' ? CO.REMIND.shift : evening ? CO.REMIND.evening : CO.REMIND.day
      x.text = `${CO.pick(bank, P.id, nx.used, ch + i, (t) => CO.fill(t, vals))}${m ? m[0] : ''}`
    })
    if (steerOut) { const say = CO.steerSay(steerOut, steerOut.change === 'dose-down' ? st.nextMinutes : minutes, minutes); if (say) steerOut.say = say }
    // J439 (step 0): a plan change is told with the chapter it changes (the next offer's first line), never alone the next
    // morning; the steer keeps its words for the admin's detail, and the phone (simulation.ts thread) does not show it as a message.
    if (steerOut && (steerOut.change === 'swap' || steerOut.change === 'dose-down')) nx.carry = next && !end ? { change: steerOut.change, minutes, lead: leadNow } : null
    // 11b. J436 (N51): a card says its numbers in words, without notation or a metric's name (the card's data is
    // unchanged; only the words the phone shows; the brain's own insight text stays in its decision record).
    for (const e of log) if (e.card?.lines) e.card = { ...e.card, lines: e.card.lines.map(CO.plainCardLine) }
    // 12a. J436: when this chapter is the day's early one, when its evening ends (timeline.ts chatStart), so the next
    // chapter's check-in clock and its offer know (N44, N47).
    if (isEarlyNx(next, pl)) {
      const pd = pl.attempts[pl.attempts.length - 1].day
      let end = routine.play + jitter(`${P.id}:${ch}:play`) - (routine.play - routine.chat + 40) + minutes + 25
      for (const x of reminders ?? []) if (Number(/day (\d+)\)/.exec(x.text)?.[1] ?? NaN) === pd) end = Math.max(end, (reminderTime(x.text) ?? routine.reminder) + minutes + 25)
      nx.prevEarly = { day: pd, end }
    } else nx.prevEarly = null
    // 12. what the next chapter needs to know, and the answer-back marks (featureNeeds reads them)
    // J438 (every seed, N36): an answered question followed by a card entry gets a word back on that card's line.
    log.forEach((e, i) => {
      if (!e.reply || e.reply.kind === 'none' || e.reply.kind === 'n/a' || e.reply.t == null || e.ui === 'rating' || e.ui === 'confirm') return
      if (e.reply.kind !== 'tap' && (e.reply.base ?? e.reply.t).split(/\s+/).length > 3) return
      const nxt = log.slice(i + 1).find((y) => !y.quiet && (y.text || y.card))
      if (!nxt || !nxt.card || nxt.reply?.kind !== 'n/a') return
      const theirs = (e.reply.base ?? e.reply.t).toLowerCase().split(/[^a-z’']+/).filter((w) => w.length >= 4)
      if (theirs.some((w) => nxt.text.toLowerCase().includes(w)) || [...nx.saidBackTexts].some((x) => nxt.text.startsWith(x))) return
      const ack = ackShort(e)
      if (ack) nxt.text = `${ack} ${nxt.text}`
    })
    for (const e of log) delete e.answerPrefix
    // 9c. J456 (N60): people vary how they acknowledge. The “…, then.” form is said to one person at most three times a
    // run; after that the sentence keeps their words and drops “, then” (“Still not great, then. Sorry.” → “Still not
    // great. Sorry.”); “The same” becomes “The same, okay.” (never a bare “Same.”), and nothing starts with “Okay,” (a stock opener, N4); a longer
    // reflection of told news (“A few nights in a hotel, then.”) and “… again, then.” keep their form (the phrasebook
    // rewrote the bare versions). After step 12,
    // which adds a word back before a card when none is there. Words only, no roll; the bridge before a referral is never touched (NN1).
    for (const e of log) {
      if (!e.text || e.quiet || (nx.bridge && e.text.startsWith(nx.bridge))) continue
      e.text = e.text.replace(/(^|(?<=[.!?]\s))([^.?!]{1,40}), then\./g, (m, a, x) => (++nx.thenN > 3 && x.split(/\s+/).length <= 4 && !/\bagain$/i.test(x) && thenFree(x) ? `${a}${thenFree(x)}` : m))
    }
    nx.bridge = null
    // J438 (every seed, reuse): questions this person answered, so the same words are not asked again.
    for (const e of log) if (e.reply && e.reply.kind !== 'none' && e.reply.kind !== 'n/a' && e.reply.t != null && e.text?.includes('?')) nx.answeredQ.add(e.text.split(/(?<=[.!?])\s+/).filter((x) => x.includes('?')).at(-1) ?? e.text)
    nx.lastUp = !!lastRating && visDir(lastRating) > 0
    if (lastRating) nx.lastBand = visBand(lastRating, 'after')
    log.forEach((e, i) => {
      if (!e.reply || e.ui === 'confirm' || e.reply.kind === 'n/a' || e.reply.kind === 'none') return
      const ab = CO.answerBack(e.reply.t)
      const nxt = log[i + 1]
      if (ab && nxt && nxt.text.includes(ab)) nxt.answersBack = true
    })
    return R.label
  }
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
        // J429 (C1): the coach says back what they told it, then what it did.
        const natAck = NX && said ? (() => {
          const base = said.split(/(?<=[.!?])\s+/)[0]
          const head = EVENT_MSG[P.id]?.[ev.type]?.find((x) => said.startsWith(x)) ?? null
          const add = head && said.length > head.length ? said.slice(head.length).replace(/^\.?\s+/, '') : null
          const r = CO.reflectionOf(add) ?? CO.reflectionOf(head) ?? CO.reflectionOf(said)
          const tail = ev.type === 'good' ? say1(CO.EVENT_GOOD, ch) : MODE.agent ? say1(CO.EVENT_PLAN, ch) : say1(CO.EVENT_GOOD, ch)
          return CK.joinText(r ?? `${base.replace(/[.!?]$/, '')}.`, tail)
        })() : null
        // J439 (every seed of the 7th, N33): two events in the calendar make one line, not the same sentence twice.
        const prevCal = !said && MODE.agent && MODE.compose && ev.type !== 'good' ? evLog.find((x) => x.calWhat) : null
        if (prevCal) { prevCal.calWhat.push(ev.what.toLowerCase()); prevCal.text = `Your calendar looks full this week (${prevCal.calWhat.join('; ')}), so today’s is a shorter one.` }
        evLog.push({ id: 'EV', slot: 1, window: 'Before', agent: MODE.agent ? 'Insight agent' : AGENTS.FC, ui: 'say', text: prevCal ? '' : natAck ?? ack, ...(!said && MODE.agent && MODE.compose && ev.type !== 'good' && !prevCal ? { calWhat: [ev.what.toLowerCase()] } : {}), akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: the coach answers what the person said.' }, sys: `life event ${ev.type} (${said ? 'told' : 'calendar'})${MODE.agent ? ` → Insight agent: ${before} → ${minutes} min` : ''}`, event: { type: ev.type, what: ev.what, label: ev.label, from: ev.from, to: ev.to, known: said ? 'told' : 'calendar' }, ...(said ? { said, userFirst: true } : {}) })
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
      if (ch === 1 || (st.lastLayer && c.layer !== st.lastLayer)) log.push({ id: ch === 1 ? 'AI-plan' : 'AI-stage', slot: 1, window: 'Before', agent: AGENTS.AP, ui: 'plan', text: ch === 1 ? (NX ? CO.OPENER[P.id] : 'Here’s the plan I made for you.') : NX && CO.STAGE[c.layer] ? say1(CO.STAGE[c.layer], ch) : MODE.compose ? CK.STAGE_TEXT[c.layer] ?? `New stage from today: ${c.layer}.` : `New stage from today: ${c.layer}.`, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }, sys: `plan card (${ch === 1 ? 'start' : `stage ${c.layer}`})`, card: planCard(plan, ch === 1 ? null : c.layer, NX) })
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
    if (bd?.alreadyOk) log.push({ id: 'DS-ok', slot: 1, window: 'Before', agent: AGENTS.SC ?? 'State & Context', ui: 'say', text: NX ? say1(/^Your nights agree/.test(bd.alreadyOk) ? CO.OK_GOOD : /not enough readings/.test(bd.alreadyOk) ? (nx.lastBand !== null && nx.lastBand >= 2 ? CO.OK_SAID : CO.OK_NEUTRAL) : /a little uneven/.test(bd.alreadyOk) ? CO.OK_MIXED : [bd.alreadyOk.replace(/^(Glad|Good to hear) you feel ok\.\s*/, '').replace(/;\s*you can still choose maintenance\./, '.')], ch) : MODE.compose ? CK.okText(bd.alreadyOk, st.used.ok, ch) : bd.alreadyOk, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement from the brain’s “I’m already ok” check.' }, sys: 'data already-ok', brain: 'already-ok' })
    if (bd?.missing) {
      // Missing data adds a typed ask (the brain's rule); the persona answers it by the existing typed-question rule.
      asks++
      const r = roll(`${P.id}|${ch}|missing`)
      const talkM = talkNow(evNow)
      const ok = r < talkM
      const e = { id: 'DS-missing', slot: 1, window: 'Before', agent: 'State & Context', ui: 'typed', text: NX ? say1(CO.MISSING_Q, ch, undefined, nx.answeredQ) : MODE.compose ? CK.MISSING_ASK[CK.pickLeast(CK.MISSING_ASK, st.used.missing, ch)] : bd.missing, akps: [], brain: 'missing' }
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
          reply = ratingReply(b, aft, d, `${P.id}|${ch}|${a.id}`, `${shown(b)} → ${shown(aft)}`, evNow, fmt === 'number' ? d : bandOf(aft) - bandOf(b))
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
      const R = NX ? CO.chapterRef(P.id, P.flip, minutes, playAtNx(c, next), c.kind) : CK.refOf({ flip: P.flip, minutes, kind: c.kind, playAt: routineOf(P).play })
      const vv = { ...v, When: R.When, when: R.when, badEvent: CK.BAD_EVENT[P.flip] ?? 'it' }
      // J429: the natural words for a playbook line (questions, frames, the change sheet), daypart and register fitted.
      const nv = NX ? { ...R, noun: R.noun, night: P.flip === 'sleep' ? 'night' : 'day', short: P.flip === 'sleep' ? 'short night' : 'rough day' } : null
      const natTxt = (id) => {
        const key = id === '021' && P.flip !== 'sleep' ? ({ stress: '021s', anxiety: '021a', 'low-mood': '021m' }[P.flip] ?? (!evening ? '021d' : id)) : id === '036' && evLog.some((x) => x.said && x.event && x.event.type !== 'good') ? '036e' : id === '021' && !evening ? '021d' : id === '041' && !evening ? '041d' : id === '051' && P.flip !== 'sleep' ? '051o' : id === '012' && !evening ? '012d' : id === '017' && !evening && P.flip === 'sleep' ? '017d' : id
        const bank = id === '001' ? [FIRST_Q_OF()] : CO.CHIP_Q[key] ?? CO.TYPED_Q[key] ?? CO.FRAME[key] ?? CO.CHANGE[key]
        if (!bank) return null
        const b = id === '037' ? bank.filter((x) => !x.needs || (x.needs === 'cue' && (nx.cue || (answers['036'] && answers['036'] !== 'Open Aurelia')))) : bank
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
          // J429: the natural alternative for the person's answer (C5, C6), and "Nothing" eats into it (C5).
          if (/^\d{3}$/.test(x)) return txt(x)
          if (q === '046') return say1(CO.FRAME.bigger, ch, nv)
          if (q === '061') return say1(CO.CHANGE['062n'], ch, nv)
        }
        // J435: the answer's own echo already says "Good, then let’s keep it that way."; said twice it read as a stutter.
        if (NX && id === '042' && answers['041'] === 'Nothing') return 'If you’d like a small change anyway, pick one, or keep it as is:'
        return x ? (/^\d{3}$/.test(x) ? txt(x) : x) : null
      }
      const salt = ch * 7 + P.id.length
      const dm = log.find((x) => x.id === 'DS-missing')
      let nQ = dm ? 1 : 0
      let stopped = !!dm && dm.reply.kind === 'none'
      if (dm && !stopped) prefix = NX ? ackTok(dm) : CK.ackOf(dm.reply.t, st.used.ack2, ch)
      const before = acts.filter((a) => a.window === 'Before')
      const after = acts.filter((a) => a.window !== 'Before')
      // J429 B4: a conversation-first chapter. Engaged today (roll below the person's own talk rate: persona reality,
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
            // J435: the very first message greets them; a chapter 1 that opens with a conversation says hello first.
            const greet = k === 0 && ch === 1 && !log.some((y) => y.id === 'AI-plan') ? `${greetingOf()} ` : ''
            if (greet) nx.greeted = true
            const lead = k === 0 ? `${greet}${take(x.q)}` : `${th[k - 1].r} ${x.q}`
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
        // Without a plan card (Iterations 1st and 2nd) the greeting opens the first question.
        else if (NX && a.id === '001' && !nx.greeted) qt = `${greetingOf()} ${qt}`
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
        // J429 B2: the yes typed in the person's words at their rate (the same play roll decided it).
        const Y = NAT.TYPED_YES[P.id]
        if (NB.typedYes && Y && NAT.quota(nx.q, 'yes', Y.rate)) { const y = pickOnce(Y.lines, `${P.id}|${ch}|nxyes`); if (y) { ce.reply.t = y; ce.reply.kind = 'typed' } }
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
          // J429 (C4): one neutral question; the format is the caption over the chips; the playbook's evaluative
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
        // J429 (C9): the "next" line is said as the next chapter's opener, never alone the next morning.
        if (NX) { e.tease = na.id; nx.teaseNow = [na.id, ...after.filter((a) => T[a.id][1] === 'next' && a.id !== na.id).map((a) => a.id)] }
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
          reply = ratingReply(b, aft, d, `${P.id}|${ch}|${a.id}`, `${shown(b)} → ${shown(aft)}`, evNow, fmt === 'number' ? d : bandOf(aft) - bandOf(b))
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
        e.card = { kind: 'insight', lines: fresh.map((i) => i.text), brain: fresh.map((i) => ({ rule: i.rule, trigger: i.triggerLabel, sources: i.sources })), ...(MODE.variety ? { title: titleFor(fresh[0]) } : {}) }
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
    // J423: mark the message that answers a question the person asked back (featureNeeds reads it). J429: under the
    // natural layer the post-pass marks it, once the coach's words are final.
    if (MODE.compose && !NX) {
      let ab = null
      for (const e of log) {
        if (ab && e.text.startsWith(ab)) e.answersBack = true
        ab = e.reply && e.reply.kind !== 'n/a' && e.reply.kind !== 'none' && e.ui !== 'confirm' ? (NX ? CO.answerBack(e.reply.t) : CK.answerBack(e.reply.t)) : null
      }
    }
    const reminders = pl.attempts.slice(1).map((x, i) => ({ agent: AGENTS.RM, text: morning ? `No rush. It’s here when you’re ready. (sent at 08:00, day ${x.day})` : bd ? `Your chapter is waiting whenever you are. (sent at ${hhmm(remAt)}, day ${x.day})` : P.clash ? `Your chapter is waiting whenever you are. (sent at 21:00, day ${x.day})` : `Your chapter is waiting whenever you are. (day ${x.day})`, day: x.day, n: i + 1 }))
    const asked = log.filter((x) => x.reply && x.reply.kind !== 'n/a' && x.ui !== 'talk')
    const answered = asked.filter((x) => x.reply.kind !== 'none')
    // J429: the natural layer's post-pass (words and timing only; every roll above is already spent).
    const nxLabel = NX ? naturalize({ ch, c, log, reminders, steerOut, pl, end, next, minutes, leadNow: planC.leadAkps[lead]?.id ?? lead }) : null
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
    chapters.push({ n: ch, brain: brainFacts, steered, bo: m, boTitle, akps, log, reminders, play, steer: steerOut, ...(nxLabel ? { natural: true, label: nxLabel } : {}), asked: asked.length, answered: answered.length, cont: !end && ch < plan.flipChapter, ...(dataOut ? { data: dataOut } : {}), ...(choice ? { choice: choice.record } : {}), ...(evNow.length ? { life: evNow.map((ev) => ({ type: ev.type, what: ev.what, label: ev.label, from: ev.from, to: ev.to })) } : {}), ...(agentActs.length ? { agent: agentActs } : {}) })
    if (pl.ok) st.lastLeadId = planC.leadAkps[lead]?.id ?? lead
    if (lab?.learn) lab.learn(P, chapters)
    if (end) break
    if (ch === plan.flipChapter) { end = { outcome: 'flip', ch, rule: `played the brain plan's StateFlip chapter (${plan.flipChapter})` }; break }
  }
  return { chapters, end, tweaks: st.tweaks }
}

function card(st, plan, ui, bd = null) {
  // Series B: an insight card carries the brain's insight text when the signals gave one; a data card adds the signal summary.
  if (ui === 'insight' && bd?.insights.length) return { kind: 'insight', lines: bd.insights.map((i) => i.text), brain: bd.insights.map((i) => ({ rule: i.rule, trigger: i.triggerLabel, sources: i.sources })), ...(MODE.variety ? { title: titleFor(bd.insights[0]) } : {}) }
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
  const rows = Object.entries(by).map(([id, ds]) => ({ id, name: Object.values(plan.leadAkps).find((a) => a && a.id === id)?.name ?? (MODE.compose ? byId.get(id)?.name ?? id : id), ...(st.nat ? { plain: plainOf(id) } : {}), avg: r2(ds.reduce((s, d) => s + d, 0) / ds.length), n: ds.length })).sort((a, b) => b.avg - a.avg)
  return { kind: 'insight', rows, lines: [st.nat ? CO.helpedLineNat(rows[0]) : MODE.compose ? CK.helpedLine(rows[0]) : `Helped most: ${rows[0].name} (${rows[0].id}), average +${rows[0].avg} over ${rows[0].n} check-in(s) (simulated).`] }
}

/** J436: a practice's plain label for the phone; a practice without one may not reach a card (the catalogue name would). */
const plainOf = (id) => { const x = CO.PLAIN_NAME[id]; if (!x) throw new Error(`no plain name for practice ${id} (add it to CO.PLAIN_NAME and review it in the phrasebook)`); return x }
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
/** J452: the late-workout card told in a night worker's day (its line was reworded in brainDecide) gets a title without "nights". */
const titleFor = (i) => (i.rule === 'late-workout' && /^Workouts late in your day/.test(i.text) ? 'Late workouts, slower to fall asleep' : titleOf(i.rule))
/** The first number in an insight's text (what "changed" is measured on), or null. */
export const insightNum = (t) => { const m = /(\d+)/.exec(t); return m ? Number(m[1]) : null }
/** New (never shown) or changed (its number moved by CHANGED_BY or more, or its text changed when it has no number). */
export const isFresh = (shown, i) => {
  if (!shown.has(i.rule)) return true
  const was = shown.get(i.rule), now = insightNum(i.text)
  return typeof was === 'number' && now !== null ? Math.abs(now - was) >= CHANGED_BY : was !== (now ?? i.text)
}
/** The plan as the app's plan card: from bad to good, chapters, and the first three blocks of leads (or a stage's). */
/** J429 (natural): the plan card lists the plan's stages in plain words, not catalogue practice names (the practice a
 * chapter plays can change; the stage it belongs to does not). */
const STAGE_NAME = { mood: 'Feeling a bit steadier', habit: 'Making it a habit', skill: 'Doing it on your own' }
function planCard(plan, layer, natural = false) {
  const chs = plan.chapters.slice(0, plan.flipChapter).filter((c) => !layer || c.layer === layer)
  const blocks = []
  if (natural) {
    for (const c of chs) { const b = blocks.at(-1); if (b && b.layerOf === c.layer) b.to = c.n; else blocks.push({ from: c.n, to: c.n, lead: STAGE_NAME[c.layer] ?? c.layer, stage: true, layerOf: c.layer }) }
    for (const b of blocks) delete b.layerOf
    return { kind: 'plan', title: layer ? 'This part of your plan' : 'Your plan', lines: [`From ${plan.bad.toLowerCase()} to ${plan.good.toLowerCase()}`], plan: { from: plan.bad, to: plan.good, chapters: plan.flipChapter, stage: layer, blocks, more: 0 } }
  }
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
