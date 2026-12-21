// J457 / U350: the app-log gate, run on every seed of an app layer (zero tolerance). It checks that the app layer never
// writes words of its own and never contradicts the chat. When J456's app-log naturalness gate lands
// (docs/simulation/app-explore/app-log-gate.mjs, export `lintAppLog(persons)` returning { findings, checks }), its
// checks are added here and count toward the same total; ours stay.
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
export const J456_GATE = resolve(here, '../../../../app-explore/app-log-gate.mjs')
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
  if (J456?.lintAppLog) extra = J456.lintAppLog(persons)
  const findings = Object.values(found).reduce((a, b) => a + b, 0) + (extra?.findings ?? 0)
  void exp
  return { findings, checks: found, examples, j456: extra ? { checks: extra.checks, findings: extra.findings } : 'not landed yet: J456’s app-log gate is added here when it lands' }
}
