// J457 / U350: the app-log gate, run on every seed of an app layer (zero tolerance). It checks that the app layer never
// writes words of its own and never contradicts the chat (A1–A7), and runs J456's natural-use gate (U1–U8,
// docs/simulation/app-explore/use-gate.mjs `lintUse`, NATURAL-USE.md §4) on each person's log, converted to its
// click-insights shape. Both count toward one total.
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { ambiguityOf } from './world.mjs'

const here = dirname(fileURLToPath(import.meta.url))
export const J456_GATE = resolve(here, '../../../../app-explore/use-gate.mjs')
let J456 = undefined
async function loadJ456() { if (J456 === undefined) J456 = existsSync(J456_GATE) ? await import(pathToFileURL(J456_GATE).href) : null; return J456 }
await loadJ456()

export const CHECKS = {
  A1: 'A tap label that is not an element or an edge of its screen in the app map (invented words)',
  A2: 'Typed text in an app event (typed turns are handed to the chat; the words are the thread’s)',
  A3: 'A chat hand-off anywhere but the chat screen',
  A4: 'Time running backwards inside a session, or two sessions of one person overlapping',
  A5: 'A chapter played in the app on a day the chat simulation says none was played (chat outcomes must not move)',
  A6: 'A session that opens between 00:30 and 05:30 (people are asleep; the coach never sends then)',
  A7: 'More than one check-in hand-off on one day (the chat asks once)',
}

export function appGate(persons, W, exp) {
  const found = Object.fromEntries(Object.keys(CHECKS).map((k) => [k, 0]))
  const examples = []
  const hit = (k, what) => { found[k]++; if (examples.length < 20) examples.push(`${k} ${what}`) }
  for (const p of persons) {
    const played = new Set(p.chat.playedDays)
    let lastEnd = -Infinity
    for (const s of p.sessions) {
      const abs = (s.day - 1) * 86400000 + s.start
      if (abs < lastEnd) hit('A4', `${p.pid} ${s.sid} overlaps the session before`)
      lastEnd = (s.day - 1) * 86400000 + s.end
      const h = s.start / 3600000
      if (h >= 0.5 && h < 5.5) hit('A6', `${p.pid} ${s.sid} opens at ${h.toFixed(2)} h`)
      if (s.played && !played.has(s.day)) hit('A5', `${p.pid} day ${s.day}`)
    }
    const bySid = new Map()
    const checkins = {}
    for (const e of p.events) {
      if ('text' in e) hit('A2', `${p.pid} ${e.sid}`)
      if (e.type === 'handoff' && e.page !== '/chat') hit('A3', `${p.pid} ${e.sid} on ${e.page}`)
      if (e.type === 'handoff' && /check-in/.test(e.why ?? '')) { checkins[e.day] = (checkins[e.day] ?? 0) + 1; if (checkins[e.day] === 2) hit('A7', `${p.pid} day ${e.day}`) }
      if (bySid.has(e.sid) && e.ms < bySid.get(e.sid)) hit('A4', `${p.pid} ${e.sid} time runs back`)
      bySid.set(e.sid, e.ms)
      if (e.type === 'tap') {
        const s = W.screens.get(e.page)
        const via = `${e.role}:${e.label}`
        const known = s?.elements.some((x) => x.role === e.role && x.name === e.label) || W.edges.get(e.page)?.has(via)
        if (!known) hit('A1', `${p.pid} ${e.page} ${via}`)
      }
    }
  }
  let extra = null
  if (J456?.lintUse) {
    const checks = {}
    let n = 0
    for (const p of persons) {
      const r = J456.lintUse(toUseLog(p, W), { minActionMs: p.policy.use.minActionMs })
      for (const [k, v] of Object.entries(r.counts)) checks[k] = (checks[k] ?? 0) + v
      n += r.failed
      for (const [k, xs] of Object.entries(r.findings)) for (const x of xs) if (examples.length < 20) examples.push(`${k} ${p.pid} ${x}`)
    }
    extra = { checks, findings: n }
  }
  const findings = Object.values(found).reduce((a, b) => a + b, 0) + (extra?.findings ?? 0)
  void exp
  return { findings, checks: found, examples, j456: extra ?? 'use-gate.mjs not found' }
}

const DAY1 = Date.UTC(2026, 0, 5)
/** One person's app events in the shape J456's lintUse reads (click-insights: view / click, `t`, `sid`, `dead`, `misTap`).
 * J459: with the human model's fields (expect, got, match, feel, confused, the label's ambiguity on the map, `fam` on a
 * view) and its interrupt / resume / leave events, so U9–U13 can read them. A Back returns to the screen before (the
 * model's history), so its expectation is met by construction. */
export function toUseLog(p, W = null) {
  const events = []
  const human = p.events.some((e) => 'expect' in e)
  const j461 = p.sessions?.some((s) => 'oneHand' in s) ?? false
  for (const e of p.events) {
    const t = new Date(DAY1 + (e.day - 1) * 86400000 + e.ms).toISOString()
    if (e.type === 'view' || e.type === 'open') { if (e.type === 'view') events.push({ type: 'view', t, sid: e.sid, page: e.path ?? e.page, ...(e.fam ? { fam: e.fam } : {}) }) }
    else if (e.type === 'tap') events.push({ type: 'click', t, sid: e.sid, page: e.path ?? e.page, label: e.label, ...(e.fx === 'nothing' ? { dead: true } : {}), ...(e.why === 'mis-tap' ? { misTap: true } : {}),
      ...(human ? { why: e.why, expect: e.expect, got: e.got, match: e.match, feel: e.feel, ...(e.confused ? { confused: true, amb: W ? ambiguityOf(W, e.page, { role: e.role, name: e.label }) : 0 } : {}) } : {}),
      ...(j461 ? { ...(e.zone ? { zone: e.zone } : {}), ...(e.size != null ? { size: e.size } : {}), ...(e.below ? { below: true } : {}), ...(e.commit ? { commit: true } : {}), ...(/^slip/.test(e.why ?? '') ? { misTap: true } : {}) } : {}) })
    else if (e.type === 'back') events.push({ type: 'click', t, sid: e.sid, page: e.path ?? e.page, label: 'Back' })
    else if (human && ['interrupt', 'resume', 'leave'].includes(e.type)) events.push({ type: e.type, t, sid: e.sid, page: e.path ?? e.page, ...(e.why ? { why: e.why } : {}), ...(e.gap ? { gap: e.gap } : {}) })
    // J461: the new behaviours' events, so U14–U20 (and U2 after a scroll) can read them; `day` for U15, `ad` for U14.
    else if (j461 && ['scroll', 'idle', 'load', 'skip', 'refind'].includes(e.type)) events.push({ type: e.type, t, sid: e.sid, day: e.day, page: e.path ?? e.page, ...(e.why ? { why: e.why } : {}), ...(e.gap ? { gap: e.gap } : {}), ...(e.lat ? { lat: e.lat } : {}), ...(e.label ? { label: e.label } : {}), ...(e.ad != null ? { ad: e.ad } : {}), ...(e.target ? { target: e.target, seenDay: e.seenDay } : {}) })
  }
  const taps = p.events.filter((e) => e.type === 'tap' && e.why).length + p.events.filter((e) => e.type === 'back').length
  return { events, decisions: [{ taps }], typed: [], ...(human ? { human: true } : {}), ...(j461 ? { j461: true } : {}) }
}
