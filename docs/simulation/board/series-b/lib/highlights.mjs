// Reading highlights (J463). The product owner approved: rank the riskiest chat turns and app sessions so they are read
// FIRST. This orders the reading; it never shortens it. The minimum stays: at least 30 turns per iteration with the
// natural-conversation checklist §2 recipe (all 10 personas, good and bad days, every referral spot, non-evening
// routines, first chapters) and 10 app sessions, one per persona, with natural-app-use §7's mix. The highlights are read
// first and count toward those minimums only when they also fit the recipe.
//
// Scores (every reason is written beside the turn or session, nothing is hidden in a number):
//   chat turn  safety or referral spot +5 · a line new in the phrasebook since the baseline ran +4 · a reply time outside
//              the run's 5th–95th percentile (or an instant typed reply) +2 · a life event that chapter +1 · a missed
//              chapter +1 · a first chapter +1
//   app session  a frustrated, abandoned or given-up exit +4 · rage taps +3 each (max 6) · a confused tap +2 · an unmet
//              expectation +1 each (max 3) · an interruption +1 · a session length outside the 5th–95th percentile +2 ·
//              a person whose perfect-path share is within 0.10 of U5's 0.80 +2 · day 5 or later +0.5 (familiarity)
//   seeds      each gate rate's distance to its threshold, the nearest first (audit/seeds.json rates; NTHRESH)
//
//   node docs/simulation/board/series-b/lib/highlights.mjs <key> [--since <git ref>] [--top 40]
// Writes lib/drafts/<key>/highlights.{json,md} (git-ignored scratch, like the other drafts).
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ROOT, SERIES } from './cache.mjs'

const SIM = resolve(ROOT, 'src/admin/data/simulation')
const git = (...a) => { try { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).trim() } catch { return '' } }
const pct = (xs, q) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * (s.length - 1)))] : null }
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const SAFETY = /referr|crisis|help now|help-now|safety|bridge before|care team|urgent|emergency/i

/** Phrasebook keys new since `ref` (keys in phrasebook.json now and not at ref). */
export function newLines(ref) {
  const f = 'docs/simulation/board/series-b/audit/phrasebook.json'
  const now = JSON.parse(readFileSync(resolve(ROOT, f), 'utf8')).entries
  const oldText = ref ? git('show', `${ref}:${f}`) : ''
  const old = new Set(oldText ? JSON.parse(oldText).entries.map((e) => `${e.side}\u0000${e.key}`) : [])
  return now.filter((e) => !old.has(`${e.side}\u0000${e.key}`)).map((e) => ({ ...e, re: new RegExp(`^${esc(e.key).replace(/#/g, '\\d+')}$`) }))
}

export function chatHighlights(ps, { fresh = [], top = 40 } = {}) {
  const lats = []
  for (const p of ps) for (const c of p.chapters) for (const e of c.log) { if (e.reply?.lat != null) lats.push(e.reply.lat); if (e.saidLat != null) lats.push(e.saidLat) }
  const lo = pct(lats, 0.05), hi = pct(lats, 0.95)
  const turns = []
  for (const p of ps) for (const c of p.chapters) for (const e of c.log) {
    const why = []
    let score = 0
    const add = (n, w) => { score += n; why.push(w) }
    if (SAFETY.test(`${e.sys ?? ''} ${e.text ?? ''}`)) add(5, 'safety or referral spot')
    const said = [e.text, e.reply?.t, e.said, e.bc?.t].filter((t) => typeof t === 'string')
    const hit = fresh.find((l) => said.some((t) => l.re.test(t.trim())))
    if (hit) add(4, `new phrasebook line (${hit.side}: “${hit.key}”)`)
    const lat = e.saidLat ?? e.reply?.lat
    if (lat != null && (lat < lo || lat > hi)) add(2, `reply time ${lat} outside the run's 5th–95th percentile (${lo}–${hi})`)
    else if ((e.said || e.reply?.kind === 'text') && lat === 0) add(2, 'an instant typed reply')
    if (c.life?.length) add(1, `life event: ${c.life.map((l) => l.label).join(', ')}`)
    if (c.play && c.play.ok === false) add(1, 'a missed chapter')
    if (c.n === 1) add(1, 'first chapter')
    if (score) turns.push({ person: p.id, chapter: c.n, id: e.id, agent: e.agent, coach: e.text, reply: e.said ?? e.reply?.t ?? null, score, why })
  }
  turns.sort((a, b) => b.score - a.score || a.person.localeCompare(b.person) || a.chapter - b.chapter)
  return { turns: turns.slice(0, top), considered: turns.length, latency: { p5: lo, p95: hi } }
}

const detour = (s, evs) => evs.some((e) => e.sid === s.sid && (e.type === 'back' || e.type === 'wait' || (e.type === 'tap' && (e.fx === 'nothing' || /^slip|rage/.test(e.why ?? ''))))) || /gave up|abandon/.test(s.ended ?? '')
export function appHighlights(persons, { top = 20 } = {}) {
  const lens = []
  for (const r of Object.values(persons)) for (const s of r.sessions) lens.push(s.end - s.start)
  const lo = pct(lens, 0.05), hi = pct(lens, 0.95)
  const out = []
  const share = {}
  for (const [pid, r] of Object.entries(persons)) {
    const perfect = r.sessions.filter((s) => !detour(s, r.events)).length
    share[pid] = r.sessions.length ? perfect / r.sessions.length : null
    for (const s of r.sessions) {
      const evs = r.events.filter((e) => e.sid === s.sid)
      const why = []
      let score = 0
      const add = (n, w) => { score += n; why.push(w) }
      if (s.ended && s.ended !== 'left') add(4, `ended: ${s.ended}`)
      const rage = evs.filter((e) => e.type === 'tap' && e.why === 'rage').length
      if (rage) add(Math.min(6, 3 * rage), `${rage} rage tap(s)`)
      if (evs.some((e) => e.confused)) add(2, 'a confused tap')
      const unmet = evs.filter((e) => e.type === 'tap' && e.match === false && e.why !== 'rage').length
      if (unmet) add(Math.min(3, unmet), `${unmet} unmet expectation(s)`)
      if (s.interrupted) add(1, 'interrupted')
      const len = s.end - s.start
      if (len < lo || len > hi) add(2, `length ${Math.round(len / 1000)} s outside the 5th–95th percentile`)
      if (share[pid] != null && Math.abs(share[pid] - 0.8) <= 0.1 && r.sessions.length >= 3) add(2, `the person's perfect-path share ${share[pid].toFixed(2)} is near U5's 0.80`)
      if (s.day >= 5) add(0.5, `day ${s.day} (familiar)`)
      if (score) out.push({ person: pid, sid: s.sid, day: s.day, from: s.from, ended: s.ended, screens: s.views, score, why })
    }
  }
  out.sort((a, b) => b.score - a.score || a.person.localeCompare(b.person) || a.day - b.day)
  return { sessions: out.slice(0, top), considered: out.length, perfectShare: Object.fromEntries(Object.entries(share).map(([k, v]) => [k, v == null ? null : Math.round(v * 1000) / 1000])) }
}

/** Gate rates nearest their thresholds, per run and seed range (audit/seeds.json). */
export function nearThresholds(runKey, { top = 10 } = {}) {
  const f = resolve(SERIES, 'audit/seeds.json')
  if (!existsSync(f)) return []
  const it = JSON.parse(readFileSync(f, 'utf8')).iterations[runKey]
  if (!it) return []
  const out = []
  for (const [k, v] of Object.entries(it.cohort ?? {})) if (typeof v.value === 'number') out.push({ check: k, value: v.value, pass: v.pass, how: v.how, range: it.rates?.[k] ?? null })
  return out.slice(0, top)
}

export function highlights(cfg, { since = null, top = 40 } = {}) {
  const chatKey = cfg.app?.chatExport ? /seriesB-iteration(.+)\.json$/.exec(cfg.app.chatExport)[1] : cfg.key
  const dryRun = resolve(SERIES, 'lib/drafts', cfg.key, 'run.json')
  const chatFile = cfg.dry && !cfg.app && existsSync(dryRun) ? dryRun : resolve(SIM, `seriesB-iteration${chatKey}.json`)
  const ref = since ?? (cfg.baseline ? git('log', '-1', '--format=%H', '--', `src/admin/data/simulation/seriesB-iteration${cfg.baseline}.json`) : '')
  const fresh = newLines(ref)
  const chat = existsSync(chatFile) ? chatHighlights(JSON.parse(readFileSync(chatFile, 'utf8')).personas, { fresh, top }) : null
  const sample = resolve(ROOT, `src/sim/app/samples/${cfg.key}.json`)
  const app = cfg.app && existsSync(sample) ? appHighlights(JSON.parse(readFileSync(sample, 'utf8')).persons) : null
  return {
    about: 'Reading order, not a reading quota: read these first, then complete the minimums (≥ 30 chat turns by the natural-conversation checklist §2 recipe; 10 app sessions, one per persona, natural-app-use §7).',
    run: cfg.key, chatFile: chatFile.replace(`${ROOT}/`, ''), phrasebookSince: ref || null, newPhrasebookLines: fresh.length,
    chat, app, nearThresholds: nearThresholds(chatKey),
  }
}

export function highlightsMd(h) {
  const L = [`# Reading highlights · ${h.run}`, '', `> ${h.about}`, '', `Chat: \`${h.chatFile}\` · ${h.newPhrasebookLines} phrasebook line(s) new since ${h.phrasebookSince ? h.phrasebookSince.slice(0, 7) : 'the start'}.`, '']
  if (h.chat) {
    L.push(`## Chat turns, riskiest first (${h.chat.turns.length} of ${h.chat.considered} flagged)`, '', '| # | Person | Ch | Turn | Score | Why | Coach → reply |', '| --- | --- | --- | --- | --- | --- | --- |')
    h.chat.turns.forEach((t, i) => L.push(`| ${i + 1} | ${t.person} | ${t.chapter} | ${t.id} | ${t.score} | ${t.why.join('; ')} | ${(t.coach ?? '').replace(/\|/g, '/').slice(0, 90)} → ${(t.reply ?? '—').toString().replace(/\|/g, '/').slice(0, 50)} |`))
    L.push('')
  }
  if (h.app) {
    L.push(`## App sessions, riskiest first (${h.app.sessions.length} of ${h.app.considered} flagged; board seed)`, '', '| # | Person | Session | Day | Ended | Score | Why |', '| --- | --- | --- | --- | --- | --- | --- |')
    h.app.sessions.forEach((s, i) => L.push(`| ${i + 1} | ${s.person} | ${s.sid} | ${s.day} | ${s.ended} | ${s.score} | ${s.why.join('; ')} |`))
    L.push('', `Perfect-path share per person (U5 judges > 0.80): ${Object.entries(h.app.perfectShare).map(([k, v]) => `${k} ${v}`).join(', ')}`, '')
  }
  if (h.nearThresholds.length) {
    L.push('## Gate rates (cohort) against their thresholds', '', '| Check | Value | Pass | How | Seed range |', '| --- | --- | --- | --- | --- |')
    for (const r of h.nearThresholds) L.push(`| ${r.check} | ${r.value} | ${r.pass} | ${r.how} | ${r.range ? r.range.join('–') : ''} |`)
    L.push('')
  }
  return L.join('\n')
}

export function writeHighlights(cfg, opts = {}) {
  const h = highlights(cfg, opts)
  const out = resolve(SERIES, 'lib/drafts', cfg.key)
  mkdirSync(out, { recursive: true })
  writeFileSync(resolve(out, 'highlights.json'), `${JSON.stringify(h, null, 1)}\n`)
  writeFileSync(resolve(out, 'highlights.md'), highlightsMd(h))
  return h
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const { configOf } = await import('./configs/index.mjs')
  const a = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null }
  const h = writeHighlights(configOf(process.argv[2]), { since: a('--since'), top: Number(a('--top') ?? 40) })
  console.log(`highlights: ${h.chat?.turns.length ?? 0} chat turns (of ${h.chat?.considered ?? 0} flagged), ${h.app?.sessions.length ?? 0} app sessions; lib/drafts/${h.run}/highlights.md`)
}
