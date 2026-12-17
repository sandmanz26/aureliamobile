// Simulation board, iteration 2 (J403): the same 10 personas, engine, rules and seed ("iter1") as iteration 1
// (../v4/simulate.mjs), with two inputs changed:
//   1. the brain plan: each persona has an explicit bad state { flipId, severity, trigger } and its plan comes from
//      the brain's planForBadState (src/admin/data/badStatePlan.ts) and flipFacts(key, bad) (scenarioGraph.ts),
//      instead of iteration 1's one shape per StateFlip;
//   2. the playbook (the hypothesis): the typed question in slot 1 (actions 001, 011, 072, 082) becomes chips with an
//      optional "say more" field.
// It also runs "iteration 2-control" (new plans, iteration 1's playbook) so the two effects can be separated, and an
// engine check: this engine on iteration 1's plans and playbook must reproduce iteration1.json exactly.
// Deterministic: seeded rolls, written rules, no AI playing personas. Run from the repo root:
//   node docs/simulation/board/iteration2/simulate.mjs           (writes)
//   node docs/simulation/board/iteration2/simulate.mjs --check   (reruns and compares, writes nothing)
//   -> docs/simulation/board/iteration2/sim.json, control.json and src/admin/data/simulation/iteration2.json
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { T, AGENTS, slotOf } from '../v4/templates.mjs'
import { PERSONAS } from '../v4/personas.mjs'
import { BAD_STATES, SAY_MORE_CHIPS } from './badStates.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const v4 = resolve(here, '../v4')
const root = resolve(here, '../../../..')
const brain = JSON.parse(readFileSync(resolve(v4, 'brain.json'), 'utf8'))
const BO = JSON.parse(readFileSync(resolve(v4, 'bo-actions.json'), 'utf8'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const { steer } = await server.ssrLoadModule('/src/admin/data/checkInSteer.ts')
const { TOLERANCE_DAYS } = await server.ssrLoadModule('/src/admin/data/chapterRepetition.ts')
const { flipFacts } = await server.ssrLoadModule('/src/v14/proto/scenarioGraph.ts')
const { planForBadState } = await server.ssrLoadModule('/src/admin/data/badStatePlan.ts')
const { akps, norm } = await server.ssrLoadModule('/src/admin/data/akps.ts')
const FAM = { script: 'Script', voice: 'Voice', music: 'Music', image: 'Image' }
const byNorm = new Map()
for (const a of akps()) if (!byNorm.has(norm(a.name))) byNorm.set(norm(a.name), a)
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
  }
}
await server.close()

/* ---------- seeded rolls (identical to iteration 1, seed "iter1") ---------- */
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
function roll(key) { let t = (hash('iter1|' + key) + 0x6d2b79f5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return Math.round((((t ^ (t >>> 14)) >>> 0) / 4294967296) * 1000) / 1000 }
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

/* ---------- one persona; `playbook` is 'iter1' (typed slot 1) or 'chips' (slot 1 as chips + say more) ---------- */
function run(P, plan, playbook) {
  const map = mapPlan(plan)
  const st = { tweaks: [], history: [], played: 0, day: 0, nextMinutes: null, nextLead: null }
  const chapters = []
  let end = null
  for (const c of plan.chapters) {
    const ch = c.n
    const next = plan.chapters.find((x) => x.n === ch + 1)
    const lead = st.nextLead ?? c.lead
    const minutes = st.nextMinutes ?? c.minutes
    const brainFacts = { lead: c.lead, minutes: c.minutes, kind: c.kind, day: c.day, layer: c.layer, revisits: c.revisits }
    const steered = { lead: lead !== c.lead ? lead : null, minutes: minutes !== c.minutes ? minutes : null }
    st.nextLead = null; st.nextMinutes = null
    const m = map[ch]
    const group = bosOf(m)
    // A merged chapter runs every Before action of its business-owner chapters in order, then every After action.
    const inGroup = BO.filter((a) => group.includes(a.chapter))
    const acts = group.length > 1 ? [...inGroup.filter((a) => a.window === 'Before'), ...inGroup.filter((a) => a.window !== 'Before')] : inGroup
    const akps = chapterAkps(plan, ch, lead, st.tweaks)
    const last = mood(st.history)
    const sent = last ? (last.after - last.before >= 1 ? 'pos' : last.after - last.before <= -1 ? 'neg' : 'neu') : 'neu'
    const v = { name: P.name, ch, lead, min: minutes, kind: c.kind, nch: next ? next.n : ch, nlead: next ? next.lead : 'maintenance', nmin: next ? next.minutes : '', bad: plan.bad.toLowerCase(), good: plan.good.toLowerCase() }
    const log = []
    let asks = 0, unansweredBefore = 0
    let pl = null
    let checkin = null
    const playDecide = () => {
      let p = P.play - 0.1 * unansweredBefore - (minutes > P.maxMin ? 0.12 : 0) + (c.kind === 'deload' ? 0.05 : 0)
      const shiftWeek = P.shifts && Math.floor((c.day - 1) / 7) % 2 === 1
      if (shiftWeek) p -= 0.15
      p = r2(clamp(p, 0.05, 0.97))
      const attempts = []
      for (let i = 0; i <= TOLERANCE_DAYS; i++) {
        const pi = i === 0 ? p : r2(clamp(p + 0.05 - (P.clash ? 0.1 : 0), 0.05, 0.97))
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
      return { p, attempts, ok, rule: parts.join(', ') + ` = ${p}; after a miss, a reminder next day at p ${P.clash ? '+0.05 −0.10 (reminder at kids’ bedtime)' : '+0.05'}; more than ${TOLERANCE_DAYS} missed days in a row (brain TOLERANCE_DAYS) ends the journey` }
    }
    for (const a of acts) {
      const slot = slotOf(a.id)
      let [ag, ui, tpl, opts] = T[a.id]
      const sayMore = playbook === 'chips' && ui === 'typed'
      if (sayMore) { ui = 'chips'; opts = SAY_MORE_CHIPS[a.id] }
      const e = { id: a.id, slot, window: a.window, agent: AGENTS[ag], ui, text: render(tpl, v, P.flip), akps: [] }
      if (sayMore) { e.sayMore = true; e.opts = opts; e.text = e.text.replace(/ No scores, just in your words\.| Just the label\.$/, '') + ' Tap one, or say more in your own words if you like.' }
      if (slot === 3) {
        e.akps = akps.filter((k) => k.src !== 'ch1graph').map((k) => k.id ?? k.name)
        e.sys = `confirm ch${ch} lead=${lead} min=${minutes} kind=${c.kind}`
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
        if (ui === 'insight' || ui === 'data') e.card = card(st, plan, ui)
        if (ui === 'flip') e.sys = `flip ${plan.flip} at ch${ch}`
        if (!e.sys) e.sys = `${ui} a${a.id}`
        if (slot >= 4 && pl && !pl.ok) continue
        log.push(e); continue
      }
      if (slot >= 4 && pl && !pl.ok) continue
      asks++
      const r = roll(`${P.id}|${ch}|${a.id}`)
      let thr, ruleTxt, reply = null, more = null
      if (ui === 'typed') { thr = P.talk; ruleTxt = `typed question: answers if roll < talk ${P.talk}` }
      else if (ui === 'chips') { thr = r2(clamp(P.tap - 0.07 * (asks - 1), 0.05, 0.97)); ruleTxt = `chips: answers if roll < tap ${P.tap} − 0.07 × ${asks - 1} earlier question(s) this chapter = ${thr}` }
      else if (ui === 'rating') { thr = P.tap; ruleTxt = `rating card: answers if roll < tap ${P.tap}` }
      else if (ui === 'change') { thr = P.tap; ruleTxt = `change sheet (max 3): taps if roll < tap ${P.tap}; which one: “Fewer words” if the persona prefers it and it is offered, else the option at index floor(roll2 × 4) (index 3 = keep as is)` }
      if (sayMore) ruleTxt += `; then “say more” (optional, never waited on): types if roll3 < talk ${P.talk}`
      if (ui === 'rating' && checkin) {
        // A merged chapter's later rating card shows the chapter's one check-in (the brain takes one per chapter).
        e.checkin = checkin
        e.reply = { t: `${checkin.before} → ${checkin.after}`, kind: 'tap', rule: 'merged chapter: the brain takes one check-in per chapter; this card shows it (no new roll)' }
        e.sys = `rating a${a.id} → same check-in`
        log.push(e); continue
      }
      const ok = r < thr
      if (ui === 'typed' && ok) reply = P.bank.typed[sent][Math.floor(roll(`${P.id}|${ch}|${a.id}|txt`) * 2)]
      if (ui === 'chips' && ok) reply = opts[Math.floor(roll(`${P.id}|${ch}|${a.id}|opt`) * opts.length)]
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
      }
      if (ui === 'rating' && ok) {
        const b = clamp(Math.round(P.mood0 + P.gain * st.played + (roll(`${P.id}|${ch}|b`) - 0.5) * 2), 0, 10)
        const aft = clamp(Math.round(b + P.lift + (roll(`${P.id}|${ch}|d`) - 0.5) * 3), 0, 10)
        const d = aft - b
        e.checkin = checkin = { before: b, after: aft }
        reply = `${b} → ${aft} · ${P.bank.note[d >= 1 ? 'pos' : d <= -1 ? 'neg' : 'neu']}`
        st.history.push({ chapter: ch, before: b, after: aft, lead: plan.leadAkps[lead]?.id ?? lead })
      }
      if (ui === 'chips' && ok && a.id === '100') reply = opts[0]
      e.reply = ok ? { t: more ? `${reply} · “${more}”` : reply, kind: ui === 'typed' ? 'typed' : 'tap', rule: ruleTxt, roll: r, thr } : { t: null, kind: 'none', rule: ruleTxt, roll: r, thr }
      e.sys = `${ui}${sayMore ? '+say more' : ''} a${a.id} → ${ok ? (more ? 'answered + said more' : 'answered') : 'no reply'}`
      if (!ok && slot <= 2) unansweredBefore++
      log.push(e)
    }
    const play = { attempts: pl.attempts, ok: pl.ok, rule: pl.rule, p: pl.p, minutes }
    let steerOut = null
    if (pl.ok) {
      st.played++
      const ci = log.find((x) => x.checkin)
      if (ci && next) {
        const alternates = [...new Set(plan.chapters.filter((x) => x.layer === c.layer).map((x) => plan.leadAkps[x.lead]?.id ?? x.lead))]
        const nameOf = (id) => Object.values(plan.leadAkps).find((x) => x && x.id === id)?.name ?? id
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
    const reminders = pl.attempts.slice(1).map((x, i) => ({ agent: AGENTS.RM, text: P.clash ? `Your chapter is waiting whenever you are. (sent at 21:00, day ${x.day})` : `Your chapter is waiting whenever you are. (day ${x.day})`, day: x.day, n: i + 1 }))
    const asked = log.filter((x) => x.reply && x.reply.kind !== 'n/a')
    const answered = asked.filter((x) => x.reply.kind !== 'none')
    const boTitle = [...new Set(group.map((g) => BO.find((x) => x.chapter === g).chapterTitle))].join(' + ')
    chapters.push({ n: ch, brain: brainFacts, steered, bo: m, boTitle, akps, log, reminders, play, steer: steerOut, asked: asked.length, answered: answered.length, cont: !end && ch < plan.flipChapter })
    if (end) break
    if (ch === plan.flipChapter) { end = { outcome: 'flip', ch, rule: `played the brain plan's StateFlip chapter (${plan.flipChapter})` }; break }
  }
  return { chapters, end, tweaks: st.tweaks }
}

function card(st, plan, ui) {
  const h = st.history
  if (!h.length) return { kind: ui, lines: ['No check-ins answered yet, so there is nothing of yours to show. (Iteration 2 shows only simulated check-ins; wearable readings are not simulated.)'] }
  if (ui === 'data') return { kind: 'data', series: h.map((x) => [x.chapter, x.before, x.after]), lines: [`${h.length} check-ins; first ${h[0].before}→${h[0].after}, latest ${h.at(-1).before}→${h.at(-1).after} (0–10, simulated).`] }
  const by = {}
  for (const x of h) (by[x.lead] ??= []).push(x.after - x.before)
  const rows = Object.entries(by).map(([id, ds]) => ({ id, name: Object.values(plan.leadAkps).find((a) => a && a.id === id)?.name ?? id, avg: r2(ds.reduce((s, d) => s + d, 0) / ds.length), n: ds.length })).sort((a, b) => b.avg - a.avg)
  return { kind: 'insight', rows, lines: [`Helped most: ${rows[0].name} (${rows[0].id}), average +${rows[0].avg} over ${rows[0].n} check-in(s) (simulated).`] }
}

/* ---------- engine check: iteration 1's plans + playbook through this engine reproduce iteration1.json ---------- */
const it1 = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/iteration1.json'), 'utf8'))
for (const P of PERSONAS) {
  const pl = { ...brain.plans[P.flip], goal: P.flip }
  const r = run(P, pl, 'iter1')
  const ref = it1.personas.find((x) => x.id === P.id)
  const strip = (cs) => JSON.stringify(cs.map((c) => ({ ...c, play: { ...c.play, akps: undefined } })))
  if (JSON.stringify(r.end) !== JSON.stringify(ref.end) || strip(r.chapters) !== strip(ref.chapters)) throw new Error(`engine check failed for ${P.id}`)
}
console.log('engine check: iteration 1 reproduced exactly for all 10 personas')

/* ---------- the runs ---------- */
const persona = (P, playbook) => {
  const b = BAD_STATES[P.id]
  const plan = PLANS[shapeKey(b)]
  const r = run(P, plan, playbook)
  return {
    ...P, bank: undefined,
    badState: { flipId: b.flipId, severity: b.severity, trigger: b.trigger, triggerLabel: plan.triggerLabel, why: b.why },
    plan: { key: plan.key, flip: plan.flip, title: plan.title, flipChapter: plan.flipChapter, planChapters: plan.planChapters, days: plan.days, start: plan.start, difficulty: plan.difficulty },
    ...r,
  }
}
const chips = PERSONAS.map((P) => persona(P, 'chips'))
const control = PERSONAS.map((P) => persona(P, 'iter1'))

const usedShapes = [...new Set(chips.map((p) => p.plan.key))]
const coverage = BO.map((a) => {
  const planned = {}
  for (const k of usedShapes) { const mp = mapPlan(PLANS[k]); planned[k] = Object.keys(mp).filter((n) => bosOf(mp[n]).includes(a.chapter)).map(Number) }
  const reached = chips.filter((p) => p.chapters.some((c) => c.log.some((e) => e.id === a.id))).map((p) => p.id)
  return { id: a.id, chapter: a.chapter, stage: a.stage, window: a.window, action: a.action, rationale: a.rationale, uiux: a.uiux, agent: AGENTS[T[a.id][0]], ui: T[a.id][1], planned, reached }
})
const tally = (ps) => {
  const t = {}
  for (const p of ps) for (const c of p.chapters) for (const e of c.log) if (e.reply && e.reply.kind !== 'n/a') { const k = e.sayMore ? 'chips (was typed)' : e.ui; (t[k] ??= [0, 0])[1]++; if (e.reply.kind !== 'none') t[k][0]++ }
  return t
}
const summaryOf = (p) => ({ id: p.id, end: p.end, played: p.chapters.filter((c) => c.play.ok).length, asked: p.chapters.reduce((s, c) => s + c.asked, 0), answered: p.chapters.reduce((s, c) => s + c.answered, 0) })
const plans = Object.fromEntries(usedShapes.map((k) => { const p = PLANS[k]; return [k, { key: k, goal: p.goal, flip: p.flip, title: p.title, severity: p.severity, trigger: p.trigger, triggerLabel: p.triggerLabel, start: p.start, difficulty: p.difficulty, planChapters: p.planChapters, flipChapter: p.flipChapter, days: p.days, deloads: p.deloads, planStages: p.planStages, leadsByLayer: p.leadsByLayer, layers: p.chapters.map((c) => c.layer), kit: p.kit, leadAkps: p.leadAkps, map: mapPlan(p) }] }))
const proposal = {
  title: 'Iteration 2, one change: the typed question in slot 1 becomes chips with an optional “say more” field.',
  actions: Object.keys(SAY_MORE_CHIPS),
  chips: SAY_MORE_CHIPS,
  source: 'Iteration 1’s recorded proposal: docs/simulation/board/v4/build-page.mjs `change` (sm.change on the v4 page), confirmed unchanged.',
}
const out = {
  generated: 'iteration 2, seed "iter1" (same as iteration 1), deterministic',
  brainSources: { ...it1.brainSources, plan: 'src/v14/proto/scenarioGraph.ts flipFacts(goal, { severity, trigger }) for the chapters, and src/admin/data/badStatePlan.ts planForBadState({ flipId, severity, trigger }) for start, difficulty, stage split and leads per layer (U296). One plan per bad state, not per StateFlip.' },
  plans, sleepCh1: brain.sleepCh1, tweaks: brain.tweaks, coverage, proposal,
  control: { label: 'Iteration 2-control: the new brain plans with iteration 1’s playbook (typed slot 1). Not an iteration; used only to split the deltas.', personas: control.map(summaryOf), byUi: tally(control) },
  byUi: tally(chips),
  personas: chips,
}
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  // Same-seed determinism: a rerun must give byte-identical output to the committed data.
  const same = readFileSync(resolve(root, 'src/admin/data/simulation/iteration2.json'), 'utf8') === json
  console.log(same ? 'check: identical to iteration2.json' : 'check: DIFFERS from iteration2.json')
  process.exit(same ? 0 : 1)
}
writeFileSync(resolve(here, 'sim.json'), json)
writeFileSync(resolve(here, 'control.json'), JSON.stringify({ generated: 'iteration 2-control, seed "iter1", deterministic', plans, personas: control }))
writeFileSync(resolve(root, 'src/admin/data/simulation/iteration2.json'), json)
for (const k of usedShapes) console.log('shape', k.padEnd(32), 'ch', PLANS[k].flipChapter, 'covered', coverage.filter((c) => c.planned[k].length).length)
for (let i = 0; i < chips.length; i++) { const p = chips[i], q = control[i], o = it1.personas[i]; console.log(p.id.padEnd(6), p.plan.key.padEnd(30), 'it1', o.end.outcome, o.end.ch, '| ctrl', q.end.outcome, q.end.ch, '| it2', p.end.outcome, p.end.ch) }
console.log('byUi it2', JSON.stringify(out.byUi), 'ctrl', JSON.stringify(out.control.byUi), 'bytes', json.length)
