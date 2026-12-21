// J457 / U350 (READINESS items 1 and 3): the app model runner. Walks the app map (world.mjs) with the per-person policy
// (policy.mjs) for N persons × D days, deterministic per seed (mulberry32 from seedOf(seed, person, day, session)).
//
// The chat simulation is the given: which days a chapter is offered and played, when the coach's reminders go out,
// how a journey ends (flip, care, drop) are read from the iteration's export and never changed here. The app layer
// decides only what the person does in the app around those moments: whether a reminder opens the app, which screens
// they pass through on the way to the chapter, detours, dead and rage taps, leaving, and app-only visits on other days.
// A chapter is never played in the app on a day the chat says it was not (the bridge: chat outcomes are identical with
// the app layer on or off). Typed text is never invented: a typed turn is handed to the chat surface (`handoff`), whose
// words are the iteration's reviewed thread.
//
// Used by mapSeeds (lib/parallel.mjs) as a task: `noEngine`, `prepare`, `appTask(L, { seed, pid }, args)`.
import { readFileSync } from 'node:fs'
import { rng, seedOf } from '../../../../app-explore/graph.mjs'
import { loadAppWorld, nextOf, taps, SAMPLE, featureOf } from './world.mjs'
import { policyOf } from './policy.mjs'

export const noEngine = true
let W = null, CHAT = null
export function prepare(_L, args) {
  W = loadAppWorld()
  CHAT = chatPlan(JSON.parse(readFileSync(args.exportFile, 'utf8')))
}

const hm = (s) => { const [h, m] = s.split(':').map(Number); return (h * 60 + m) * 60000 }
/** The chat side as the app layer needs it: per person, per day, what the iteration decided. */
export function chatPlan(exp) {
  const out = {}
  for (const p of exp.personas) {
    const days = {}
    const at = (d) => (days[d] ??= { attempts: [], reminders: [] })
    for (const c of p.chapters) {
      const slot = /afternoon/i.test(c.label ?? '') ? '15:30' : /shift|morning/i.test(c.label ?? '') ? '08:10' : '20:30'
      for (const a of c.play.attempts) at(a.day).attempts.push({ ch: c.n, ok: a.ok, minutes: c.play.minutes, slot })
      for (const r of c.reminders) { const m = r.text.match(/sent at (\d\d:\d\d)/); at(r.day).reminders.push({ ch: c.n, time: m ? m[1] : slot }) }
    }
    const lastDay = Math.max(...p.chapters.flatMap((c) => c.play.attempts.map((a) => a.day)))
    out[p.id] = { id: p.id, name: p.name, days, end: { ...p.end, day: lastDay }, slot: days[1]?.attempts[0]?.slot ?? '20:30' }
  }
  return out
}

/** What can be tapped on a screen: its elements, plus any edge the map recorded from it whose element the screen read
 * missed (a map coverage gap, READINESS item 8; listed in the run's held notes as `edgeOnly`). */
const TAPPABLE = new Map()
function tappable(page) {
  if (TAPPABLE.has(page)) return TAPPABLE.get(page)
  const s = W.screens.get(page)
  const els = s.elements.filter((e) => e.role !== 'textbox' && e.state !== 'disabled')
  const have = new Set(els.map((e) => `${e.role}:${e.name}`))
  for (const via of [...(W.edges.get(page)?.keys() ?? [])].sort()) if (!have.has(via)) { const i = via.indexOf(':'); els.push({ role: via.slice(0, i), name: via.slice(i + 1), edgeOnly: true }) }
  TAPPABLE.set(page, els)
  return els
}

/** One session: open on `entry`, reach each goal in turn, then leave. Returns events and how it ended. */
function session(ctx, { day, sid, start, entry, from, goals, listen, checkin }) {
  const { pol, rand, ev } = ctx
  let t = start, page = entry, ended = 'left'
  const seen = ctx.seen
  const push = (e) => ev.push({ sid, day, ms: Math.round(t), path: SAMPLE[e.page] ?? e.page, ...e })
  push({ type: 'open', page, path: SAMPLE[page] ?? page, from })
  const view = (p) => { seen.add(p); push({ type: 'view', page: p, path: SAMPLE[p] ?? p, feature: featureOf(p) }) }
  view(page)
  const dwell = () => {
    const s = W.screens.get(page)
    const words = (s ? s.elements.length : 10) * 6
    t += Math.max(1500, Math.min(40000, (words / pol.use.wpm) * 60000 * (0.6 + 0.8 * rand()) * (1.2 - pol.use.patience * 0.4)))
  }
  const history = [page]
  for (const goal of goals) {
    let budget = 8
    while (page !== goal && budget-- > 0) {
      dwell()
      const s = W.screens.get(page)
      if (!s) break
      const els = tappable(page)
      const here = taps(W, page, goal)
      let pick = null, why = ''
      if (rand() < pol.use.misTap) { pick = els[Math.floor(rand() * els.length)]; why = 'mis-tap' }
      else {
        let best = -Infinity
        els.forEach((e, i) => {
          const via = `${e.role}:${e.name}`, to = nextOf(W, page, via)
          let sc = rand() * 2 - 60 * (ctx.tried.get(`${page}|${via}`) ?? 0)
          if (to && taps(W, to, goal) < here) sc += 100
          if (to && !seen.has(to)) sc += 4 * pol.traits.explore
          if (i > 14) sc -= 1.5 * (1 - pol.use.patience) // below the fold: less likely
          if (sc > best) { best = sc; pick = e; why = sc >= 100 ? 'goal' : to && !seen.has(to) ? 'new screen' : 'browsing' }
        })
      }
      if (!pick) break
      if (why !== 'mis-tap' && !(nextOf(W, page, `${pick.role}:${pick.name}`) && taps(W, nextOf(W, page, `${pick.role}:${pick.name}`), goal) < here)) {
        // Nothing here leads closer: back the way they came, or give up.
        if (history.length > 1 && here === Infinity) { history.pop(); page = history.at(-1); push({ type: 'back', page }); view(page); continue }
        if (rand() < pol.traits.explore * 0.5 && !ctx.tried.get(`${page}|${pick.role}:${pick.name}`)) { /* a look around before giving up */ } else break
      }
      const idx = els.indexOf(pick)
      if (idx > 14) { t += 1200; push({ type: 'scroll', page, y: idx }) }
      const via = `${pick.role}:${pick.name}`
      const to = nextOf(W, page, via)
      const opt = ['radio', 'checkbox', 'switch', 'tab'].includes(pick.role) || pick.selectable || W.sheets.has(`${page}|${via}`)
      // The map knows navigation, sheets and options. Any other element the map read is interactive (it changes
      // something on the screen); a mis-tap lands beside its target and does nothing (a dead tap).
      const fx = why === 'mis-tap' ? 'nothing' : to ? 'navigated' : opt ? 'changed' : 'changed'
      ctx.tried.set(`${page}|${via}`, (ctx.tried.get(`${page}|${via}`) ?? 0) + 1)
      push({ type: 'tap', page, path: SAMPLE[page] ?? page, label: pick.name, role: pick.role, fx, ...(to && fx !== 'nothing' ? { to } : {}), why, ...(pick.edgeOnly ? { edgeOnly: true } : {}) })
      t += 400 + rand() * 600
      if (fx === 'nothing') {
        if (rand() < pol.traits.fragile * (1 - pol.use.patience)) for (let k = 0; k < 2; k++) { t += 250 + rand() * 300; push({ type: 'tap', page, path: SAMPLE[page] ?? page, label: pick.name, role: pick.role, fx, why: 'rage' }) }
        if (rand() < pol.traits.fragile * 0.25) { ended = 'abandoned'; push({ type: 'leave', page, why: 'dead tap' }); return { t, ended, last: page } }
        continue
      }
      if (to && fx !== 'nothing') { page = to; history.push(page); view(page) }
      else if (here === Infinity && history.length > 1) { history.pop(); page = history.at(-1); push({ type: 'back', page }); view(page) }
    }
    if (page !== goal) { ended = 'gave-up'; push({ type: 'leave', page, why: `no way to ${goal}` }); return { t, ended, last: page } }
    if (goal === '/play/:slug' && listen) {
      t += listen * 60000
      push({ type: 'wait', page, why: `listens ${listen} min`, gap: listen * 60000 })
      if (checkin) { t += 20000; push({ type: 'handoff', page: '/chat', surface: 'chat', why: 'the check-in after the chapter (the chat thread answers it)' }); page = '/chat'; view(page) }
    }
    if (goal === '/chat' && checkin === 'coach') { push({ type: 'handoff', page, surface: 'chat', why: rand() < pol.use.typesFirst ? 'types in the chat (the thread’s words)' : 'reads the coach moment, taps' }) }
  }
  dwell()
  push({ type: 'leave', page })
  return { t, ended, last: page }
}

const DETOURS = ['/wellness', '/explore', '/profile', '/sessions', '/settings', '/notifications']

/** One person on one app seed over D days. */
export function runPerson(seed, pid, days, chat = CHAT) {
  const pol = policyOf(pid)
  const C = chat[pid]
  const ev = [], sessions = []
  const seen = new Set()
  for (let day = 1; day <= days; day++) {
    const rand = rng(seedOf(seed, pid, day))
    const ctx = { pol, rand, ev, seen, tried: new Map() }
    const today = C.days[day] ?? { attempts: [], reminders: [] }
    const ok = today.attempts.find((a) => a.ok)
    const missed = today.attempts.find((a) => !a.ok)
    const after = day > C.end.day
    const plans = []
    if (day === 1) plans.push({ start: hm(C.slot), entry: '/welcome', from: 'first open', goals: ['/start', '/chat', ...(ok ? ['/play/:slug'] : [])], listen: ok?.minutes, checkin: ok ? 'after' : 'coach' })
    else if (ok) {
      const rem = today.reminders[0]
      const viaReminder = rem && rand() < pol.use.openFromReminder
      plans.push({ start: hm(viaReminder ? rem.time : ok.slot) + Math.round(rand() * 20 * 60000), entry: viaReminder ? '/chat' : '/home', from: viaReminder ? 'reminder' : 'habit', goals: [...(viaReminder ? [] : ['/chat']), '/play/:slug'], listen: ok.minutes, checkin: 'after' })
    } else if (missed || today.reminders.length) {
      const rem = today.reminders[0]
      if (rem && rand() < pol.use.openFromReminder * 0.5) plans.push({ start: hm(rem.time) + Math.round(rand() * 30 * 60000), entry: '/chat', from: 'reminder', goals: [], checkin: 'coach' })
    } else if (!after && rand() < pol.use.habitOpen) {
      plans.push({ start: hm('12:30') + Math.round(rand() * 8 * 3600000), entry: '/home', from: 'habit', goals: [DETOURS[Math.floor(rand() * 3)]] })
    } else if (after && C.end.outcome === 'care' && day === C.end.day + 1) {
      plans.push({ start: hm(C.slot), entry: '/home', from: 'after the referral', goals: ['/help-now'] })
    } else if (after && rand() < pol.use.habitOpen * Math.pow(0.6, day - C.end.day)) {
      plans.push({ start: hm('19:00') + Math.round(rand() * 3 * 3600000), entry: '/home', from: 'habit', goals: [] })
    }
    // A detour after the chapter (openness), the way people look around once the thing they came for is done.
    if (plans.length && plans[0].goals.length && rand() < pol.traits.explore * 0.6) plans[0].goals.push(DETOURS[Math.floor(rand() * DETOURS.length)])
    for (const [k, pl] of plans.slice(0, pol.use.sessionsCap).entries()) {
      const sid = `${pid}-${day}-${k}`
      const n0 = ev.length
      const r = session(ctx, { day, sid, ...pl })
      const views = ev.slice(n0).filter((e) => e.type === 'view')
      sessions.push({ sid, day, from: pl.from, ended: r.ended, last: r.last, views: views.length, start: pl.start, end: Math.round(r.t), played: ev.slice(n0).some((e) => e.type === 'wait' && e.page === '/play/:slug') })
    }
  }
  return { seed, pid, policy: pol, events: ev, sessions, chat: { end: C.end, playedDays: Object.entries(C.days).filter(([, d]) => d.attempts.some((a) => a.ok)).map(([d]) => Number(d)).filter((d) => d <= days) } }
}

export function appTask(_L, item, args) { return runPerson(item.seed, item.pid, args.days) }
