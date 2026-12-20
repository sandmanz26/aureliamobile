// Simulation board v4, iteration 1: 10 personas, every brain chapter in order, the business owner's 100 actions.
// Deterministic: seeded rolls, written rules, no AI playing personas. The check-in steer is the AI brain's own
// steer() (src/admin/data/checkInSteer.ts), loaded through Vite's SSR loader. Run from the repo root after
// extract-brain.mjs and parse-actions.mjs:
//   node docs/simulation/board/v4/simulate.mjs  ->  sim.json (+ the page data file)
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { T, AGENTS, slotOf } from './templates.mjs'
import { PERSONAS } from './personas.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../..')
const brain = JSON.parse(readFileSync(resolve(here, 'brain.json'), 'utf8'))
const BO = JSON.parse(readFileSync(resolve(here, 'bo-actions.json'), 'utf8'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const { steer } = await server.ssrLoadModule('/src/admin/data/checkInSteer.ts')
const { TOLERANCE_DAYS } = await server.ssrLoadModule('/src/admin/data/chapterRepetition.ts')
await server.close()

/* ---------- seeded rolls ---------- */
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
function roll(key) { let t = (hash('iter1|' + key) + 0x6d2b79f5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return Math.round((((t ^ (t >>> 14)) >>> 0) / 4294967296) * 1000) / 1000 }
const r2 = (x) => Math.round(x * 100) / 100
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

/* ---------- mapping: business-owner chapters (1-20) onto brain chapters (1-40) ---------- */
const BO_STAGE = { mood: [1, 7], habit: [8, 14], skill: [15, 20] }
export function mapPlan(plan) {
  const map = {}
  for (const layer of ['mood', 'habit', 'skill']) {
    const chs = plan.chapters.filter((c) => c.layer === layer)
    const [a, b] = BO_STAGE[layer]
    const m = b - a + 1, n = chs.length, k = n - m
    // Repeat candidates: never the stage's first or last brain chapter; deloads first, then the most revisited, earliest on a tie.
    const cand = chs.slice(1, -1).map((c, i) => ({ c, i })).sort((x, y) => (y.c.kind === 'deload') - (x.c.kind === 'deload') || y.c.revisits - x.c.revisits || x.c.n - y.c.n)
    const rep = new Set(cand.slice(0, k).map((x) => x.c.n))
    let bo = a - 1
    for (const c of chs) { const r = rep.has(c.n); if (!r) bo++; map[c.n] = { bo, repeat: r, why: r ? (c.kind === 'deload' ? 'deload' : 'revisit') : 'advance' } }
  }
  return map
}

/* ---------- AKPs ---------- */
const TW = Object.fromEntries(brain.tweaks.map((t) => [t.label, t]))
function offerTweaks(flip, applied) {
  const want = flip === 'sleep' || flip === 'anxiety' ? ['Fewer words, slower voice', 'Slower music', 'Softer bed: pink noise', 'Longer exhale, no holds', 'Warmer, lower voice'] : ['Fewer words, slower voice', 'Steadier pulse', 'Softer bed: felt piano', 'Warmer, lower voice', 'Clearer voice']
  return want.filter((l) => !applied.some((a) => a.label === l)).slice(0, 3).map((l) => TW[l])
}
function chapterAkps(plan, ch, lead, tweaks) {
  const out = []
  const la = plan.leadAkps[lead]
  out.push(la ? { dim: 'Script', id: la.id, name: la.name, src: 'lead' } : { dim: 'Script', id: null, name: lead, src: 'missing' })
  // The kit's own Script AKP is skipped: the chapter's Script is its lead practice's AKP.
  for (const k of plan.kit.filter((x) => x.dim !== 'Script')) {
    const t = [...tweaks].reverse().find((x) => x.dim === k.dim && k.dim !== 'Script')
    out.push(t ? { dim: t.dim, id: t.id, name: t.name, src: 'tweak', replaced: k.id } : { ...k, src: 'kit' })
  }
  for (const t of tweaks.filter((x) => x.dim === 'Script')) out.push({ dim: 'Script', id: t.id, name: t.name, src: 'tweak' })
  if (plan.key === 'sleep' && ch === 1) for (const n of brain.sleepCh1.nodes) if (!out.some((o) => o.id === n.id)) out.push({ dim: n.dim, id: n.id, name: n.name, src: 'ch1graph' })
  return out
}

/* ---------- rendering ---------- */
function render(tpl, v, flip) {
  return tpl.replace(/\[\[(.*?)\|\|(.*?)\]\]/g, (_, s, o) => (flip === 'sleep' ? s : o)).replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? `{${k}}`)).replace(/^./, (c) => c.toUpperCase())
}
const mood = (h) => (h.length ? h[h.length - 1] : null)

/* ---------- one persona ---------- */
function run(P) {
  const plan = brain.plans[P.flip]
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
    const acts = BO.filter((a) => a.chapter === m.bo)
    const akps = chapterAkps(plan, ch, lead, st.tweaks)
    const last = mood(st.history)
    const sent = last ? (last.after - last.before >= 1 ? 'pos' : last.after - last.before <= -1 ? 'neg' : 'neu') : 'neu'
    const v = { name: P.name, ch, lead, min: minutes, kind: c.kind, nch: next ? next.n : ch, nlead: next ? next.lead : 'maintenance', nmin: next ? next.minutes : '', bad: plan.bad.toLowerCase(), good: plan.good.toLowerCase() }
    const log = []
    let asks = 0, unansweredBefore = 0
    // Play is decided before the confirm reply (the confirm reply IS the play decision on attempt 1).
    let pl = null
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
      const [ag, ui, tpl, opts] = T[a.id]
      const e = { id: a.id, slot, window: a.window, agent: AGENTS[ag], ui, text: render(tpl, v, P.flip), akps: [] }
      if (slot === 3) {
        pl = playDecide()
        e.akps = akps.filter((k) => k.src !== 'ch1graph').map((k) => k.id ?? k.name)
        e.sys = `confirm ch${ch} lead=${lead} min=${minutes} kind=${c.kind}`
        e.opts = opts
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
        // Slots 4-5 happen after play; only log them if the chapter was played.
        if (slot >= 4 && pl && !pl.ok) continue
        log.push(e); continue
      }
      if (slot >= 4 && pl && !pl.ok) continue
      asks++
      const r = roll(`${P.id}|${ch}|${a.id}`)
      let thr, ruleTxt, reply = null
      if (ui === 'typed') { thr = P.talk; ruleTxt = `typed question: answers if roll < talk ${P.talk}` }
      else if (ui === 'chips') { thr = r2(clamp(P.tap - 0.07 * (asks - 1), 0.05, 0.97)); ruleTxt = `chips: answers if roll < tap ${P.tap} − 0.07 × ${asks - 1} earlier question(s) this chapter = ${thr}` }
      else if (ui === 'rating') { thr = P.tap; ruleTxt = `rating card: answers if roll < tap ${P.tap}` }
      else if (ui === 'change') { thr = P.tap; ruleTxt = `change sheet (max 3): taps if roll < tap ${P.tap}; which one: “Fewer words” if the persona prefers it and it is offered, else the option at index floor(roll2 × 4) (index 3 = keep as is)` }
      const ok = r < thr
      if (ui === 'typed' && ok) reply = P.bank.typed[sent][Math.floor(roll(`${P.id}|${ch}|${a.id}|txt`) * 2)]
      if (ui === 'chips' && ok) reply = opts[Math.floor(roll(`${P.id}|${ch}|${a.id}|opt`) * opts.length)]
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
        e.checkin = { before: b, after: aft }
        reply = `${b} → ${aft} · ${P.bank.note[d >= 1 ? 'pos' : d <= -1 ? 'neg' : 'neu']}`
        st.history.push({ chapter: ch, before: b, after: aft, lead: plan.leadAkps[lead]?.id ?? lead })
      }
      if (ui === 'chips' && ok && a.id === '100') reply = opts[0]
      e.reply = ok ? { t: reply, kind: ui === 'typed' ? 'typed' : 'tap', rule: ruleTxt, roll: r, thr } : { t: null, kind: 'none', rule: ruleTxt, roll: r, thr }
      e.sys = `${ui} a${a.id} → ${ok ? 'answered' : 'no reply'}`
      if (!ok && slot <= 2) unansweredBefore++
      log.push(e)
    }
    // Play event and the brain's steer.
    const play = { attempts: pl.attempts, ok: pl.ok, rule: pl.rule, p: pl.p, minutes, akps }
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
    chapters.push({ n: ch, brain: brainFacts, steered, bo: m, boTitle: BO.find((x) => x.chapter === m.bo).chapterTitle, akps, log, reminders, play, steer: steerOut, asked: asked.length, answered: answered.length, cont: !end && ch < plan.flipChapter })
    if (end) break
    if (ch === plan.flipChapter) { end = { outcome: 'flip', ch, rule: `played the brain plan's StateFlip chapter (${plan.flipChapter})` }; break }
  }
  return { ...P, bank: undefined, plan: { key: plan.key, flip: plan.flip, title: plan.title, flipChapter: plan.flipChapter, planChapters: plan.planChapters, days: plan.days }, chapters, end, tweaks: st.tweaks }
}

function card(st, plan, ui) {
  const h = st.history
  if (!h.length) return { kind: ui, lines: ['No check-ins answered yet, so there is nothing of yours to show. (Iteration 1 shows only simulated check-ins; wearable readings are not simulated.)'] }
  if (ui === 'data') return { kind: 'data', series: h.map((x) => [x.chapter, x.before, x.after]), lines: [`${h.length} check-ins; first ${h[0].before}→${h[0].after}, latest ${h.at(-1).before}→${h.at(-1).after} (0–10, simulated).`] }
  const by = {}
  for (const x of h) (by[x.lead] ??= []).push(x.after - x.before)
  const rows = Object.entries(by).map(([id, ds]) => ({ id, name: Object.values(plan.leadAkps).find((a) => a && a.id === id)?.name ?? id, avg: r2(ds.reduce((s, d) => s + d, 0) / ds.length), n: ds.length })).sort((a, b) => b.avg - a.avg)
  return { kind: 'insight', rows, lines: [`Helped most: ${rows[0].name} (${rows[0].id}), average +${rows[0].avg} over ${rows[0].n} check-in(s) (simulated).`] }
}

const results = PERSONAS.map(run)
// Coverage: the planned mapping (per StateFlip) and what personas actually reached.
const coverage = BO.map((a) => {
  const planned = {}
  for (const k of Object.keys(brain.plans)) { const mp = mapPlan(brain.plans[k]); planned[k] = Object.keys(mp).filter((n) => mp[n].bo === a.chapter).map(Number) }
  const reached = results.filter((p) => p.chapters.some((c) => c.log.some((e) => e.id === a.id))).map((p) => p.id)
  return { id: a.id, chapter: a.chapter, stage: a.stage, window: a.window, action: a.action, rationale: a.rationale, uiux: a.uiux, agent: AGENTS[T[a.id][0]], ui: T[a.id][1], planned, reached }
})
const out = { generated: 'iteration 1, seed "iter1", deterministic', brainSources: brain.sources, plans: Object.fromEntries(Object.entries(brain.plans).map(([k, p]) => [k, { key: k, flip: p.flip, title: p.title, planChapters: p.planChapters, flipChapter: p.flipChapter, days: p.days, deloads: p.deloads, halfway: p.halfway, easier: p.easier, kit: p.kit, leadAkps: p.leadAkps, map: mapPlan(p) }])), sleepCh1: brain.sleepCh1, tweaks: brain.tweaks, coverage, personas: results }
writeFileSync(resolve(here, 'sim.json'), JSON.stringify(out))
for (const p of results) console.log(p.id.padEnd(6), p.plan.key.padEnd(8), p.end.outcome.padEnd(5), 'ch', p.end.ch, p.chapters.reduce((s, c) => s + c.answered, 0) + '/' + p.chapters.reduce((s, c) => s + c.asked, 0), '|', p.end.rule.slice(0, 110))
console.log('covered planned', coverage.filter((c) => Object.values(c.planned).every((x) => x.length)).length, 'reached', coverage.filter((c) => c.reached.length).length, 'bytes', JSON.stringify(out).length)
