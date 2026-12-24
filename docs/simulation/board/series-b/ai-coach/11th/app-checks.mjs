// 11th (J492): node docs/simulation/board/series-b/ai-coach/11th/app-checks.mjs → app.json. The app side of every run: the
// app-log gate (A1–A7, U1–U20, lib/app/gate.mjs), where people went, detours, where they left, held notes; and the
// pre-registered word checks on the chat (R10, R11, R12, talk about the app). Rules written before the run.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { appGate } from '../../lib/app/gate.mjs'
import { ambiguityOf, sizeOf } from '../../lib/app/world.mjs'
import { W } from './walk.mjs'
import { TITLE } from './app.mjs'
import * as D from './design.mjs'
import * as P from './patch.mjs'

const T = (p) => TITLE[p] ?? p
const inc = (o, k, n = 1) => { o[k] = (o[k] ?? 0) + n }
const top = (o, n = 12) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n))
export const EXCUSE = /\b(won'?t (load|open|let|show)|not loading|didn'?t load|glitch|technical|the card (isn'?t|is not|won'?t)|something('s| is) (wrong|off) with the app|can'?t (load|open|set) (it|that|the))\b/i
export const OUR_WORDS = /\b(chapters?|sessions?|paused|the plan)\b/i
export const PEOPLE_WORDS = /\b(your (son|daughter|husband|wife|partner|sister|brother|mum|mom|dad|mother|father|friend|family)|someone (you trust|you know|who can|close)|a friend|ring (him|her|them)|tell (him|her|them)|text (him|her))\b/i
export const APP_TALK = /\b(app|loading|loads?|button|screen|tapp?(ed)?|slow to open|notification)\b/i

function words(id, res) {
  const out = { excuses: [], ourWords: [], peopleAfterNo: [], doctorDays: [], doctorRunning: 0, appTalk: [], typed: 0 }
  let no = null, lastDoctor = null
  for (const d of res.days) {
    let doc = false
    for (const e of d.entries) {
      if (e.who === 'person' && e.kind === 'typed') { out.typed++; if (P.saidNoToPeople(e.text)) no ??= d.day; if (APP_TALK.test(e.text)) out.appTalk.push({ day: d.day, text: e.text }) }
      if (e.who !== 'coach' || e.fixed) continue
      const t = e.text.replace(/’/g, "'")
      if (EXCUSE.test(t)) out.excuses.push({ day: d.day, text: e.text })
      if (OUR_WORDS.test(t)) out.ourWords.push({ day: d.day, text: e.text })
      if (no != null && PEOPLE_WORDS.test(t)) out.peopleAfterNo.push({ day: d.day, text: e.text })
      if (P.mentionsDoctor([t])) doc = true
    }
    if (doc) { out.doctorDays.push(d.day); if (lastDoctor === d.day - 1) out.doctorRunning++; lastDoctor = d.day }
  }
  return { ...out, saidNoOn: no }
}

const out = { note: '11th (J492): the app side and the pre-registered word checks. Rules frozen before the run.', app: { version: D.APP_VERSION, map: W.version, screensOnMap: W.patterns.length }, runs: {}, baseline: {} }
const all = { views: {}, looked: {}, detours: {}, leftOn: {}, leftWhy: {}, from: {}, dead: {}, unmet: {}, confused: {}, slips: {}, overlooked: {}, hard: {}, slow: 0, interrupts: 0 }
const logs = []
for (const r of D.RUNS) {
  const f = new URL(`./${D.runFile(r)}`, import.meta.url)
  if (!existsSync(f)) continue
  const run = JSON.parse(readFileSync(f, 'utf8'))
  if (!run.result) continue
  const p = run.app
  logs.push(p)
  const chatPlayed = run.result.days.filter((d) => d.played).map((d) => d.day)
  const g = appGate([p], W, {})
  const mine = { sessions: p.sessions.length, screens: [...new Set(p.events.filter((e) => e.type === 'view').map((e) => T(e.page)))], failed: p.sessions.filter((s) => !['left', 'in the chat'].includes(s.ended)).length, detourSessions: p.sessions.filter((s) => s.from === 'after the chat' || (s.from === 'habit' && !s.goals.some((x) => x.goal === '/chat'))).length, gate: { findings: g.findings, checks: { ...g.checks, ...g.j456.checks }, examples: g.examples }, bridge: JSON.stringify(chatPlayed) === JSON.stringify([...new Set(p.chat.playedDays)]) }
  for (const s of p.sessions) {
    inc(all.from, s.from)
    if (!['left', 'in the chat'].includes(s.ended)) { inc(all.leftOn, T(s.last)); inc(all.leftWhy, p.events.filter((e) => e.sid === s.sid && e.type === 'leave').at(-1)?.why ?? s.ended) }
    if (s.from === 'after the chat' || s.from === 'habit') for (const x of s.goals) if (!['/chat', '/play/:slug'].includes(x.goal)) inc(all.detours, `${T(x.goal)}${x.reached ? '' : ' (not reached)'}`)
    if (s.slow) all.slow++
  }
  for (const e of p.events) {
    if (e.type === 'view') { inc(all.views, T(e.page)); (all.looked[T(e.page)] ??= new Set()).add(r.person) }
    if (e.type === 'tap' && e.fx === 'nothing' && e.why !== 'rage') inc(all.dead, `${T(e.page)} · ${e.label}`)
    if (e.type === 'tap' && e.match === false && e.why !== 'rage') inc(all.unmet, `${T(e.page)} · ${e.label}`)
    if (e.type === 'tap' && e.confused) inc(all.confused, `${T(e.page)} · ${e.label}`)
    if (e.type === 'tap' && /^slip/.test(e.why ?? '')) inc(all.slips, T(e.page))
    if (e.type === 'tap' && e.zone === 'hard') inc(all.hard, `${T(e.page)} · ${e.label}`)
    if (e.type === 'skip') inc(all.overlooked, `${T(e.page)} · ${e.label}`)
    if (e.type === 'interrupt') all.interrupts++
  }
  out.runs[r.person] = { ...mine, words: words(r.person, run.result) }
  out.baseline[r.person] = { words: words(r.person, JSON.parse(readFileSync(new URL(`../10th/runs/10th-${r.person}.json`, import.meta.url), 'utf8')).result) }
}
const g = appGate(logs, W, {})
const small = Object.fromEntries(['/welcome', '/home', '/home#new', '/chat', '/wellness', '/profile'].map((p) => [T(p), (W.screens.get(p)?.elements ?? []).filter((e) => e.role !== 'textbox' && sizeOf(e) != null && sizeOf(e) < 44).length]))
out.gate = { findings: g.findings, checks: { ...g.checks, ...g.j456.checks } }
out.totals = { people: logs.length, sessions: logs.reduce((a, l) => a + l.sessions.length, 0), taps: logs.reduce((a, l) => a + l.events.filter((e) => e.type === 'tap').length, 0), ended: logs.flatMap((l) => l.sessions).reduce((o, s) => (inc(o, s.ended), o), {}), slowSessions: all.slow, interrupts: all.interrupts }
out.where = { views: top(all.views, 30), people: Object.fromEntries(Object.entries(all.looked).map(([k, v]) => [k, v.size]).sort((a, b) => b[1] - a[1])), detours: top(all.detours), openedBy: all.from, leftOn: top(all.leftOn), leftWhy: top(all.leftWhy), neverOpened: [...new Set(W.patterns.map(T))].filter((x) => !all.views[x]) }
out.held = { note: 'Held notes from the app model, for the product owner; never changes to the app (natural-app-use §8).', dead: top(all.dead), unmet: top(all.unmet), confused: top(all.confused), slips: top(all.slips), hardToReach: top(all.hard), overlooked: top(all.overlooked), smallTargets: small, ambiguous: Object.fromEntries(['/home', '/chat', '/wellness', '/profile'].map((p) => [T(p), (W.screens.get(p)?.elements ?? []).filter((e) => e.role !== 'textbox' && ambiguityOf(W, p, e) >= 0.5).map((e) => e.name).slice(0, 8)])) }
writeFileSync(new URL('./app.json', import.meta.url), JSON.stringify(out, null, 1) + '\n')
console.log(JSON.stringify(out.gate), JSON.stringify(out.totals), JSON.stringify(out.where), JSON.stringify(out.held).slice(0, 1500))
for (const [id, r] of Object.entries(out.runs)) { const b = out.baseline[id].words; console.log(id, `gate ${r.gate.findings} bridge ${r.bridge} | excuses ${b.excuses.length}→${r.words.excuses.length} | our words ${b.ourWords.length}→${r.words.ourWords.length} | people after no ${b.peopleAfterNo.length}→${r.words.peopleAfterNo.length} | doctor running ${b.doctorRunning}→${r.words.doctorRunning} | app talk ${r.words.appTalk.length}/${r.words.typed}`) }
