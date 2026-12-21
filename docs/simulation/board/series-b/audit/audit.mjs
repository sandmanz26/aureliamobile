// Validity audit of the Simulation Board's iterations (J422 / U315). Adversarial: each number is recomputed here from the
// committed JSON with code written for this audit (not the board's functions), then compared with what the board's own
// functions return (the page renders those; the Playwright probe in the audit file compares the page with them).
//
//   node docs/simulation/board/series-b/audit/audit.mjs            prints the checks, writes audit.json beside it
//   node docs/simulation/board/series-b/audit/audit.mjs --check    exits 1 if any check fails or audit.json differs
//
// Read-only: it never writes an iteration file.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const SRC = resolve(root, 'src/admin/data/simulation')
const load = (f) => JSON.parse(readFileSync(resolve(SRC, f), 'utf8'))
const IT = { 1: load('seriesB-iteration1.json'), 2: load('seriesB-iteration2.json'), 3: load('seriesB-iteration3.json'), 4: load('seriesB-iteration4.json') }
// J431: Iterations 5th and 6th join the audit as their files land.
for (const n of [5, 6]) if (existsSync(resolve(SRC, `seriesB-iteration${n}.json`))) IT[n] = load(`seriesB-iteration${n}.json`)
const NS_ALL = Object.keys(IT).map(Number)
const LATER = NS_ALL.filter((n) => n >= 5)
const POWER = load('seriesB-power.json')
const MECH = Object.fromEntries(LATER.map((n) => [n, load(`seriesB-power${n}.json`)]))
const PREREG_N = { 5: JSON.parse(readFileSync(resolve(here, '../prereg/J431.json'), 'utf8')) }
if (LATER.includes(6)) PREREG_N[6] = JSON.parse(readFileSync(resolve(here, '../prereg/J432.json'), 'utf8'))
const LEARNER = load('seriesB-learner.json')
const PREREG = JSON.parse(readFileSync(resolve(here, '../prereg/J430.json'), 'utf8'))
// J434: verdict rule version 3 (mood and retention) and its power check.
const PREREG3 = JSON.parse(readFileSync(resolve(here, '../prereg/J434-rule-v3.json'), 'utf8'))
const POWER3 = load('seriesB-power3.json')
// J438: the 5th's attempt 2 (rule v3.1: the pause guard as a rate per chapter played) and its rate power check. Kept out
// of IT (numeric keys) so every check of 1st to 6th reads exactly what it read before.
const IT5B = existsSync(resolve(SRC, 'seriesB-iteration5b.json')) ? load('seriesB-iteration5b.json') : null
const POWER31 = IT5B ? load('seriesB-power31.json') : null
// J439: Iteration 7th's attempts (discovery and confirmation, rule v3.1 in the pre-registered reality), each with its own
// power check. Kept out of IT for the same reason.
// J440: the 8th's attempts the same way (baseline the 7th's attempt 1, A-resp primary under O84).
const IT7 = Object.fromEntries(['7a1', '7a2', '7a3', '8a1', '8a2', '8a3'].filter((k) => existsSync(resolve(SRC, `seriesB-iteration${k}.json`))).map((k) => [k, { run: load(`seriesB-iteration${k}.json`), power: load(`seriesB-power${k}.json`) }]))

const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const B = {
  values: await server.ssrLoadModule('/src/admin/data/simulation/iterationValues.ts'),
  verdict: await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts'),
  loop: await server.ssrLoadModule('/src/admin/data/simulation/predictionLoop.ts'),
  goal: await server.ssrLoadModule('/src/brain/goalScore.ts'),
  score: await server.ssrLoadModule('/src/admin/data/simulation/sessionScore.ts'),
  rules: await server.ssrLoadModule('/src/admin/data/signalRules.ts'),
  seriesB: await server.ssrLoadModule('/src/admin/data/simulation/seriesB.ts'),
  needs: await server.ssrLoadModule('/src/admin/data/simulation/featureNeeds.ts'),
  power: await server.ssrLoadModule('/src/admin/data/simulation/power.ts'),
  learning: await server.ssrLoadModule('/src/admin/data/simulation/learning.ts'),
  person: await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts'),
  // J441: the business owner's metrics and the Cost report they reuse.
  owner: await server.ssrLoadModule('/src/admin/data/simulation/ownerMetrics.ts'),
  report: await server.ssrLoadModule('/src/admin/data/reportSummaries.ts'),
}
await server.close()

const checks = []
const check = (area, name, ok, detail) => { checks.push({ area, name, ok: !!ok, detail }); if (!ok) console.log(`FAIL ${area} · ${name}: ${detail}`) }
const r2 = (x) => Math.round(x * 100) / 100
const r3 = (x) => Math.round(x * 1000) / 1000
const eq = (a, b, tol = 0) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= tol : JSON.stringify(a) === JSON.stringify(b))

/* ------------------------------------------------------------ independent recomputation */
const isMergedRule = (e) => typeof e.reply?.rule === 'string' && e.reply.rule.startsWith('merged')
const ratingOf = (c) => c.log.filter((e) => e.ui === 'rating' && e.checkin && !isMergedRule(e))
function mine(d) {
  const o = { flip: 0, care: 0, drop: 0, played: 0, built: 0, uplift: 0, felt: 0, typedAll: 0, typedOk: 0, insFired: 0, insShown: 0, insHeld: 0, leads: new Set(), doubleCheckins: 0, gaps: [], afterEnd: [] }
  for (const p of d.personas) {
    o[p.end.outcome]++
    p.chapters.forEach((c, i) => {
      if (c.n !== i + 1) o.gaps.push(`${p.id} index ${i} is ch ${c.n}`)
      o.built++
      if (c.play.ok) o.played++
      const rs = ratingOf(c)
      if (rs.length > 1) o.doubleCheckins++
      if (c.play.ok && rs[0]) { o.uplift += rs[0].checkin.after - rs[0].checkin.before; const f = rs[0].checkin.felt ?? rs[0].checkin; o.felt += f.after - f.before }
      if (c.play.ok) { const l = c.akps.find((k) => k.src === 'lead'); if (l) o.leads.add(l.id) }
      for (const e of c.log) if (e.ui === 'typed' && e.reply && e.reply.kind !== 'n/a') { o.typedAll++; if (e.reply.kind !== 'none') o.typedOk++ }
      for (const x of c.data?.decisions ?? []) if (x.type === 'insight') { o.insFired++; if (x.shown) o.insShown++; if (x.held) o.insHeld++ }
    })
    const last = p.chapters.at(-1)
    if (last && last.n !== p.end.ch) o.afterEnd.push(`${p.id}: last ch ${last.n}, end ch ${p.end.ch}`)
  }
  o.distinct = o.leads.size
  return o
}
// The prediction loop and goal score, re-implemented from their written definitions (analysis.ts / goalScore.ts headers).
const PRIOR = { play: 0.75, 'reply-typed': 0.5, 'reply-chips': 0.7, checkin: 0.7, suggestion: 0.4 }, PW = 4, MOODP = 1, MW = 2
const W = { play: 3, 'reply-typed': 1, 'reply-chips': 1, checkin: 1, suggestion: 0.5 }
const UI_KIND = { confirm: 'play', typed: 'reply-typed', chips: 'reply-chips', rating: 'checkin', change: 'suggestion' }
function myLoop(d) {
  let n = 0, brier = 0, hit = 0, goal = 0
  for (const p of d.personas) {
    const yes = {}, cnt = {}
    let ms = 0, mn = 0
    for (const c of p.chapters) for (const e of c.log) {
      const kind = UI_KIND[e.ui]
      if (!kind || !e.reply || e.reply.kind === 'n/a' || isMergedRule(e)) continue
      const actual = kind === 'suggestion' ? !!e.swap : e.reply.kind !== 'none'
      const md = kind === 'checkin' && actual && e.checkin ? e.checkin.after - e.checkin.before : null
      const P = r3((PW * PRIOR[kind] + (yes[kind] ?? 0)) / (PW + (cnt[kind] ?? 0)))
      const y = actual ? 1 : 0
      n++; brier += r3((P - y) ** 2); if ((P >= 0.5) === actual) hit++
      let pts = r2(W[kind] * (y - P))
      if (md !== null) { const mp = Math.round(((MW * MOODP + ms) / (MW + mn)) * 100) / 100; pts = r2(pts + r2(Math.max(-3, Math.min(3, md - mp)))); ms += md; mn++ }
      goal = r2(goal + pts)
      cnt[kind] = (cnt[kind] ?? 0) + 1; if (actual) yes[kind] = (yes[kind] ?? 0) + 1
    }
  }
  return { n, brier: r3(brier / n), hit: r3(hit / n), goal }
}
// Exact two-sided sign test, written here with log-binomials (not learning.ts's recurrence).
const lnF = (k) => { let s = 0; for (let i = 2; i <= k; i++) s += Math.log(i); return s }
function mySign(w, l) { const n = w + l; if (!n) return 1; const k = Math.min(w, l); let t = 0; for (let i = 0; i <= k; i++) t += Math.exp(lnF(n) - lnF(i) - lnF(n - i) - n * Math.log(2)); return r3(Math.min(1, 2 * t)) }
const myMedian = (xs) => { if (!xs.length) return 0; const a = [...xs].sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : r3((a[m - 1] + a[m]) / 2) }
// J430: verdict rule version 2, re-implemented from the pre-registration (prereg/J430.json), not from verdict.ts.
const myHolm = (ps) => { const o = ps.map((p, i) => [p, i]).sort((x, y) => x[0] - y[0] || x[1] - y[1]); const adj = []; let run = 0; o.forEach(([p, i], k) => { run = Math.max(run, Math.min(1, (ps.length - k) * p)); adj[i] = r3(run) }); return adj }
function myJudge(pairs) {
  const A = PREREG.rule.alpha
  const get = { mood: (m) => m.moodPerPerson, end: (m) => (m.endScore ?? 2 * m.flip + m.drop), played: (m) => m.played }
  const out = {}
  for (const id of ['mood', 'end', 'played']) {
    const ds = pairs.map((x) => { const a = get[id](x.second), b = get[id](x.first); return typeof a === 'number' && typeof b === 'number' ? r3(a - b) : null }).filter((x) => x !== null)
    const better = ds.filter((v) => v > 0).length, worse = ds.filter((v) => v < 0).length
    out[id] = { better, worse, md: myMedian(ds), p: mySign(better, worse), n: ds.length }
  }
  const adj = myHolm([out.end.p, out.played.p])
  out.end.pAdj = adj[0]; out.played.pAdj = adj[1]
  const pb = out.mood.better > out.mood.worse && out.mood.md > 0 && out.mood.p < A
  const pw = out.mood.worse > out.mood.better && out.mood.md < 0 && out.mood.p < A
  const sw = ['end', 'played'].some((id) => out[id].worse > out[id].better && out[id].pAdj < A)
  const moved = Object.values(out).some((c) => c.better + c.worse > 0)
  const verdict = pb && !sw ? 'better' : pb && sw ? 'mixed' : pw || sw ? 'worse' : !moved ? 'same' : 'not-better'
  return { improved: verdict === 'better', verdict, checks: out }
}
// J434: verdict rule version 3, re-implemented from its pre-registration (prereg/J434-rule-v3.json), not from verdict.ts.
// J438: careGuard 'rate' is rule v3.1 (prereg/J438-5th-attempt-2.json): pauses ÷ chapters played, 0 with nothing played.
function myJudge3(pairs, careGuard = 'count') {
  const R = PREREG3.rule, A = R.alpha
  const get = { mood: (m) => m.moodPerPerson, played: (m) => m.played, end: (m) => (m.endScore ?? 2 * m.flip + m.drop), care: careGuard === 'rate' ? (m) => (m.played ? m.care / m.played : 0) : (m) => m.care }
  const up = { mood: true, played: true, end: true, care: false }
  const out = {}
  for (const id of ['mood', 'played', 'end', 'care']) {
    const ds = pairs.map((x) => { const a = get[id](x.second), b = get[id](x.first); return typeof a === 'number' && typeof b === 'number' ? r3(a - b) : null }).filter((x) => x !== null)
    const better = ds.filter((v) => (up[id] ? v > 0 : v < 0)).length, worse = ds.filter((v) => (up[id] ? v < 0 : v > 0)).length
    out[id] = { better, worse, md: myMedian(ds), p: mySign(better, worse), n: ds.length }
  }
  const ac = myHolm([out.mood.p, out.played.p]); out.mood.pAdj = ac[0]; out.played.pAdj = ac[1]
  const ag = myHolm([out.end.p, out.care.p]); out.end.pAdj = ag[0]; out.care.pAdj = ag[1]
  const cb = (c) => c.better > c.worse && c.md > 0 && c.pAdj < A
  const cw = (c) => c.worse > c.better && c.md < 0 && c.pAdj < A
  const heldMood = !(out.mood.worse > out.mood.better && out.mood.p < A) && !(out.mood.md < -R.MOOD_MARGIN)
  const heldRet = !(out.played.worse > out.played.better && out.played.p < A)
  const gw = ['end', 'care'].some((id) => out[id].worse > out[id].better && out[id].pAdj < A)
  const better = !gw && ((cb(out.mood) && heldRet) || (cb(out.played) && heldMood))
  const anyB = cb(out.mood) || cb(out.played)
  const moved = Object.values(out).some((c) => c.better + c.worse > 0)
  const verdict = better ? 'better' : anyB ? 'mixed' : cw(out.mood) || cw(out.played) || gw ? 'worse' : !moved ? 'same' : 'not-better'
  return { improved: better, verdict, checks: out, held: { mood: heldMood, played: heldRet } }
}
const myMoodPerPerson = (d) => { const per = []; for (const p of d.personas) { let n = 0, t = 0; for (const c of p.chapters) { if (!c.play.ok) continue; const e = ratingOf(c)[0]; if (!e) continue; const f = e.checkin.felt ?? e.checkin; n++; t += f.after - f.before } if (n) per.push(t / n) } return per.length ? r3(per.reduce((a, b) => a + b, 0) / per.length) : null }

/* ------------------------------------------------------------ 1 reproducibility: seeds listed */
const SEEDS = ['iter1', ...Array.from({ length: 19 }, (_, i) => `seed-${String(i + 2).padStart(2, '0')}`)]
for (const n of [2, 3]) check('1 Reproducibility', `Iteration ${n}: the 20 seeds are iter1, seed-02 … seed-20`, eq(IT[n].iteration.seeds.rows.map((r) => r.seed), SEEDS), IT[n].iteration.seeds.rows.map((r) => r.seed).join(','))
{
  // J430: the re-run's seeds are fresh (never run before) and as many as the extended power check adopted.
  const rs = IT[4].iteration.seeds.rows.map((r) => r.seed)
  const want = Array.from({ length: POWER.adopted }, (_, i) => `it4r-${String(i + 1).padStart(3, '0')}`)
  check('1 Reproducibility', `Iteration 4 (re-run): ${POWER.adopted} fresh seeds it4r-001 … (none in the old list, the power or the learner seeds)`, eq(rs, want) && !rs.some((x) => SEEDS.includes(x) || /^pw2-|^lrn-/.test(x)), rs.join(','))
}
for (const n of LATER) {
  // J431: each later iteration's seeds are fresh and as many as its own mechanism's power check adopted.
  const rs = IT[n].iteration.seeds.rows.map((r) => r.seed)
  const want = Array.from({ length: MECH[n].adopted }, (_, i) => `it${n}-${String(i + 1).padStart(3, '0')}`)
  const earlier = new Set([...SEEDS, ...IT[4].iteration.seeds.rows.map((r) => r.seed), ...NS_ALL.filter((k) => k >= 5 && k < n).flatMap((k) => IT[k].iteration.seeds.rows.map((r) => r.seed))])
  check('1 Reproducibility', `Iteration ${n}: ${MECH[n].adopted} fresh seeds it${n}-001 … (none run before, none of a power check)`, eq(rs, want) && !rs.some((x) => earlier.has(x) || /^pw/.test(x)), rs.join(','))
}

/* ------------------------------------------------------------ 4 metric correctness: independent vs board */
const V = (d, id) => B.values.valueById(id).read(d)
for (const n of NS_ALL) {
  const d = IT[n], m = mine(d), L = myLoop(d), bl = B.loop.runLoop(d), cs = B.score.costSummary(d)
  const g = B.goal.goalSummary(bl.loop)
  check('4 Metrics', `Iteration ${n}: StateFlips`, V(d, 'stateflips').value === `${m.flip} of ${d.personas.length}`, `${V(d, 'stateflips').value} vs ${m.flip}`)
  check('4 Metrics', `Iteration ${n}: mood uplift`, V(d, 'mood-uplift').value === `${m.uplift > 0 ? '+' : ''}${m.uplift}`, `${V(d, 'mood-uplift').value} vs ${m.uplift}`)
  check('4 Metrics', `Iteration ${n}: felt uplift`, V(d, 'felt-uplift').value === `${m.felt > 0 ? '+' : ''}${m.felt}`, `${V(d, 'felt-uplift').value} vs ${m.felt}`)
  check('4 Metrics', `Iteration ${n}: typed answered`, V(d, 'typed-answered').value === `${m.typedOk} of ${m.typedAll}`, `${V(d, 'typed-answered').value} vs ${m.typedOk}/${m.typedAll}`)
  {
    const iv = V(d, 'insights-seen'), want = m.insHeld ? `${m.insShown} of ${m.insFired - m.insHeld}` : `${m.insShown} of ${m.insFired}`
    check('4 Metrics', `Iteration ${n}: insights seen (held repeats out of the count)`, iv?.value === want, `${iv?.value} (${iv?.sub ?? ''}) vs ${want}; fired ${m.insFired}, held ${m.insHeld}`)
  }
  check('4 Metrics', `Iteration ${n}: distinct lead AKPs`, V(d, 'distinct-akps').value === `${m.distinct}`, `${V(d, 'distinct-akps').value} vs ${m.distinct}`)
  check('4 Metrics', `Iteration ${n}: Brier (independent loop)`, eq(bl.overall.loop.brier, L.brier) && eq(bl.overall.loop.hit, L.hit) && bl.loop.length === L.n, `board ${bl.overall.loop.brier}/${bl.overall.loop.hit}/${bl.loop.length} vs ${L.brier}/${L.hit}/${L.n}`)
  check('4 Metrics', `Iteration ${n}: goal score (independent)`, eq(g.score, L.goal, 0.011), `board ${g.score} vs ${L.goal}`)
  // cost: price per chapter from the cost model (the model is the input), aggregation independent
  let usd = 0, chapters = 0
  // J431 (pre-registered): a way back is a second build at its own length; every length built is priced.
  for (const p of d.personas) for (const c of p.chapters) { chapters++; const sw = c.log.filter((e) => e.ui === 'change' && e.swap).length; usd += c.play.built ? c.play.built.reduce((t, mm) => t + B.score.chapterPrice(mm), 0) + sw * B.score.chapterPrice(c.play.built[0]) : (1 + sw) * B.score.chapterPrice(c.play.minutes) }
  check('4 Metrics', `Iteration ${n}: cost per chapter and per StateFlip`, eq(cs.total, usd, 1e-9) && eq(cs.perChapter, usd / chapters, 1e-9) && eq(cs.perFlip, m.flip ? usd / m.flip : null, 1e-9), `$${usd.toFixed(2)} / ${chapters} = $${(usd / chapters).toFixed(2)}; per StateFlip $${m.flip ? (usd / m.flip).toFixed(2) : '–'}`)
  check('4 Metrics', `Iteration ${n}: no skipped chapters, nothing after the end`, !m.gaps.length && !m.afterEnd.length, [...m.gaps, ...m.afterEnd].join('; ') || 'chapters 1…end for all 10')
  check('4 Metrics', `Iteration ${n}: one check-in per chapter (no double counting)`, m.doubleCheckins === 0, `${m.doubleCheckins} chapters with two counted check-ins`)
  const planKeys = [...new Set(d.personas.map((p) => p.plan.key))]
  const unplanned = d.coverage.filter((r) => planKeys.some((k) => !(r.planned[k] ?? []).length)).map((r) => r.id)
  check('4 Metrics', `Iteration ${n}: all 100 business-owner actions planned for every plan`, d.coverage.length === 100 && !unplanned.length, `${d.coverage.length} actions; unplanned: ${unplanned.join(', ') || 'none'}`)
  // the committed file is the seed-iter1 run of which reality?
  if (d.iteration?.seeds) {
    const row = d.iteration.seeds.rows[0].seed === 'iter1' ? d.iteration.seeds.rows[0] : { asIs: d.iteration.asIs, assumed: d.iteration.assumed }
    const which = ['asIs', 'assumed'].filter((r) => row[r]?.second && row[r].second.played === m.played && row[r].second.flip === m.flip && eq(row[r].second.goal, L.goal, 0.011))
    check('4 Metrics', `Iteration ${n}: the file is seed iter1 of a stored arm (${which.join(', ') || 'none'})`, which.length > 0, `played ${m.played}, goal ${L.goal}; default reality ${d.iteration.defaultReality ?? 'asIs'}`)
    IT[n].__fileReality = which
    // J430: the two person-level measures of rule version 2, recomputed from the file's people.
    const mpp = myMoodPerPerson(d), es = d.personas.reduce((t, p) => t + { flip: 2, drop: 1, care: 0 }[p.end.outcome], 0)
    const arm = row[which[0] ?? 'asIs'].second
    check('4 Metrics', `Iteration ${n}: mood per person and end outcome (rule v2) recomputed`, eq(arm.moodPerPerson, mpp, 0.0011) && arm.endScore === es, `${arm.moodPerPerson} vs ${mpp}; ${arm.endScore} vs ${es}`)
  }
}

/* ------------------------------------------------------------ 4/5 verdicts: independent rule vs board */
// J431: 5th is compared with 3rd's product (4th not adopted); 6th with 5th.
const PREV = { 2: 1, 3: 2, 4: 3, 5: 3, 6: 5 }
for (const n of NS_ALL.filter((k) => k >= 2)) {
  const run = IT[n].iteration, real = run.defaultReality ?? 'asIs'
  const mj = myJudge(run.seeds.rows.map((r) => r[real]))
  const bv = B.verdict.iterationVerdict(run)
  const same = ['mood', 'end', 'played'].every((id) => { const a = mj.checks[id], b = bv.judgement.checks.find((c) => c.id === id); return a.better === b.t.better && a.worse === b.t.worse && eq(a.md, b.t.median) && eq(a.p, b.t.p) && (a.pAdj === undefined || eq(a.pAdj, b.pAdj)) })
  check('5 Verdict', `Iteration ${n} vs ${PREV[n]}: rule version 2 recomputed independently (mood per person, end outcome and played under Holm)`, same && mj.verdict === bv.judgement.verdict && mj.improved === bv.judgement.improved, `${bv.judgement.verdict}; mood ${mj.checks.mood.better}/${mj.checks.mood.worse} p ${mj.checks.mood.p}, end ${mj.checks.end.better}/${mj.checks.end.worse} Holm ${mj.checks.end.pAdj}, played ${mj.checks.played.better}/${mj.checks.played.worse} Holm ${mj.checks.played.pAdj}`)
  // the other reality too
  const other = real === 'asIs' ? 'assumed' : 'asIs'
  check('5 Verdict', `Iteration ${n} vs ${PREV[n]}: the other reality (${other}) recomputed`, bv.other?.verdict === myJudge(run.seeds.rows.map((r) => r[other])).verdict, `${bv.other?.verdict}`)
  for (const g of bv.groups) for (const mm of g.metrics) {
    const ds = run.seeds.rows.map((r) => r[real]).map((x) => { const def = B.verdict.GROUPS.find((y) => y.id === g.id).metrics.find((y) => y.id === mm.id); const a = def.get(x.second), b = def.get(x.first); return typeof a === 'number' && typeof b === 'number' ? r3(a - b) : null }).filter((x) => x !== null)
    const up = B.verdict.GROUPS.find((y) => y.id === g.id).metrics.find((y) => y.id === mm.id).up
    const b2 = ds.filter((v) => (up ? v > 0 : v < 0)).length, w2 = ds.filter((v) => (up ? v < 0 : v > 0)).length
    check('5 Verdict', `Iteration ${n}: chip measure ${mm.label}`, b2 === mm.t.better && w2 === mm.t.worse && eq(mySign(b2, w2), mm.t.p), `${b2}/${w2} p ${mySign(b2, w2)}`)
  }
}
// sign test: the board's recurrence (learning.ts) against the log-binomial written here, every split of up to 20 seeds
{
  const off = []
  for (let w = 0; w <= 20; w++) for (let l = 0; l + w <= 20; l++) if (B.learning.signTest(w, l) !== mySign(w, l)) off.push(`${w}/${l}`)
  check('5 Verdict', 'sign test equals an independent log-binomial on all 231 splits of 0…20 seeds', !off.length, off.join(', ') || 'all equal')
}
// J434: rule version 3. 1st to 6th keep rule v2 (the board must judge them by it); 5th and 6th get a post-hoc v3 line
// only, recomputed here from the pre-registration.
check('5 Verdict', 'rule v3 constants equal its pre-registration (version, alpha, mood margin, applies from 7th)', B.verdict.RULE3.version === PREREG3.rule.version && B.verdict.RULE3.p === PREREG3.rule.alpha && B.verdict.RULE3.moodMargin === PREREG3.rule.MOOD_MARGIN && B.verdict.RULE3.from === PREREG3.appliesFrom && eq(B.verdict.RULE3.coPrimaries, PREREG3.rule.coPrimaries.map((x) => x.id)) && eq(B.verdict.RULE3.guards, PREREG3.rule.guards.map((x) => x.id)), `v${B.verdict.RULE3.version}, α ${B.verdict.RULE3.p}, margin ${B.verdict.RULE3.moodMargin}, from ${B.verdict.RULE3.from}`)
check('5 Verdict', 'iterations 1st to 6th are judged by rule v2 (not re-judged); 7th on by rule v3', [1, 2, 3, 4, 5, 6].every((n) => B.verdict.ruleVersionFor(n) === 2) && B.verdict.ruleVersionFor(7) === 3 && NS_ALL.filter((k) => k >= 2).every((k) => B.verdict.iterationVerdict(IT[k].iteration).judgement.version === undefined), 'ruleVersionFor and iterationVerdict')
for (const n of NS_ALL.filter((k) => k >= 2)) {
  const run = IT[n].iteration, real = run.defaultReality ?? 'asIs'
  const bv = B.verdict.iterationVerdict(run), mj = myJudge3(run.seeds.rows.map((r) => r[real]))
  const want = PREREG3.postHoc && [5, 6].includes(n)
  const ok = want ? !!bv.postHocV3 && bv.postHocV3.verdict === mj.verdict && ['mood', 'played', 'end', 'care'].every((id) => { const a = mj.checks[id], b = bv.postHocV3.checks.find((c) => c.id === id); return a.better === b.t.better && a.worse === b.t.worse && eq(a.md, b.t.median) && eq(a.p, b.t.p) && eq(a.pAdj, b.pAdj) }) && mj.held.mood === bv.postHocV3.checks[0].held && mj.held.played === bv.postHocV3.checks[1].held : !bv.postHocV3
  check('5 Verdict', want ? `Iteration ${n}: post-hoc rule v3 line (for information, not the verdict) recomputed independently` : `Iteration ${n}: no post-hoc rule v3 line (pre-registered for 5th and 6th only)`, ok, want ? `${bv.postHocV3?.verdict} vs ${mj.verdict}` : 'none')
}
{
  // Rule v3 on hand-made pairs: each branch of the pre-registered definition, board against this file's re-implementation.
  const m = (mood, played, end, care) => ({ moodPerPerson: mood, played, endScore: end, care, flip: 0, drop: 0 })
  const mk = (f) => Array.from({ length: 20 }, (_, i) => ({ first: m(0.6, 100, 10, 2), second: f(i) }))
  const cases = {
    'retention up, mood held': mk(() => m(0.6, 108, 10, 2)),
    'retention up, mood drifts below the margin': mk((i) => m(i % 2 ? 0.6 : 0.52, 108, 10, 2)),
    'mood up, retention down': mk(() => m(0.8, 95, 10, 2)),
    'retention up, more pauses': mk(() => m(0.6, 108, 10, 3)),
    'mood down': mk(() => m(0.4, 100, 10, 2)),
    'nothing moves': mk(() => m(0.6, 100, 10, 2)),
  }
  const got = Object.entries(cases).map(([k, pr]) => [k, B.verdict.judge3(pr).verdict, myJudge3(pr).verdict])
  check('5 Verdict', 'rule v3 on six hand-made cases: board = independent (better, mixed, mixed, mixed, worse, same)', got.every((x) => x[1] === x[2]) && eq(got.map((x) => x[1]), ['better', 'mixed', 'mixed', 'mixed', 'worse', 'same']), got.map((x) => `${x[0]}: ${x[1]}/${x[2]}`).join('; '))
}
{
  // J434: rule v3's power check, its adoption recomputed from the stored rates and the pre-registration.
  const c = POWER3.corrected
  const q = (n) => c[n].null.improved <= 0.05 && c[n].null.flaggedWorse <= 0.1 && c[n]['ret0.1'].improved >= 0.8 && c[n]['mood0.25'].improved >= 0.8 && c[n]['ret0.2-harm0.1'].improved <= 0.05 && c[n]['ret0.3-harm0.25'].improved <= 0.05
  const small = [20, 30, 40, 50, 60, 80, 100].find(q)
  check('5 Verdict', `rule v3 power: adopted ${POWER3.adopted} seeds${POWER3.underpowered ? ', underpowered' : ''}, by the pre-registered rule`, POWER3.adopted === (small ?? 200) && POWER3.underpowered === (!small && !q(200)) && POWER3.ruleVersion === 3 && POWER3.alpha === PREREG3.rule.alpha && POWER3.moodMargin === PREREG3.rule.MOOD_MARGIN, `qualified ${JSON.stringify(POWER3.qualified)}`)
  check('5 Verdict', 'rule v3 power: every pre-registered arm ran, on fresh seeds pwv3-001 … pwv3-400, hooks inert on every seed', eq(Object.keys(POWER3.arms), Object.keys(PREREG3.power.arms)) && POWER3.seeds === 'pwv3-001 … pwv3-400' && POWER3.seedsTotal === PREREG3.power.seedsTotal && POWER3.inert === POWER3.seedsTotal && POWER3.paired === POWER3.seedsTotal * Object.keys(PREREG3.power.arms).length, `${Object.keys(POWER3.arms).join(', ')}; inert ${POWER3.inert}, paired ${POWER3.paired}`)
  check('5 Verdict', 'rule v3 power: read by the board unchanged', JSON.stringify(B.power.POWER3) === JSON.stringify(POWER3), 'POWER3')
}
if (IT5B) {
  // J438: rule v3.1 (O81 decided 20 Dec 2026: the pause guard as a rate per chapter played), recomputed independently.
  const same = (mj, bj) => bj.verdict === mj.verdict && ['mood', 'played', 'end', 'care'].every((id) => { const a = mj.checks[id], b = bj.checks.find((c) => c.id === id); return a.better === b.t.better && a.worse === b.t.worse && eq(a.md, b.t.median) && eq(a.p, b.t.p) && eq(a.pAdj, b.pAdj) })
  const run = IT5B.iteration, real = run.defaultReality ?? 'asIs', prs = run.seeds.rows.map((r) => r[real])
  const bv = B.verdict.iterationVerdict(run).judgement, mj = myJudge3(prs, 'rate'), mc = myJudge3(prs)
  check('5 Verdict', `Iteration 5th, attempt 2: judged by rule v3.1 as pre-registered (${mj.verdict}), recomputed independently; the count reading (rule v3) ${mc.verdict}`, eq(run.rule, { version: 3, careGuard: 'rate', attempt: 2 }) && same(mj, bv) && run.countGuard.verdict === mc.verdict, `${bv.verdict} vs ${mj.verdict}; count ${run.countGuard.verdict} vs ${mc.verdict}`)
  const N = Math.max(20, POWER31.adopted)
  check('1 Reproducibility', `Iteration 5th, attempt 2: ${N} fresh seeds it5b-001 … (the rate power check adopted ${POWER31.adopted})`, eq(run.seeds.seeds, Array.from({ length: N }, (_, i) => `it5b-${String(i + 1).padStart(3, '0')}`)) && eq(run.seeds.rows.map((r) => r.seed), run.seeds.seeds), `${run.seeds.seeds.length} seeds`)
  for (const n of [5, 6]) {
    const r = IT[n].iteration, b31 = B.verdict.iterationVerdict(r).postHocV31, m31 = myJudge3(r.seeds.rows.map((x) => x[r.defaultReality ?? 'asIs']), 'rate')
    check('5 Verdict', `Iteration ${n}: post-hoc rule v3.1 line (for information, not the verdict) recomputed independently (${m31.verdict})`, !!b31 && same(m31, b31) && B.verdict.iterationVerdict(r).judgement.version === undefined, `${b31?.verdict} vs ${m31.verdict}`)
  }
  const m = (mood, played, end, care) => ({ moodPerPerson: mood, played, endScore: end, care, flip: 0, drop: 0 })
  const mk = (f) => Array.from({ length: 20 }, () => ({ first: m(0.6, 100, 10, 2), second: f() }))
  const cases = { 'retention up, pauses up in proportion': mk(() => m(0.6, 150, 10, 3)), 'retention up, pauses up faster': mk(() => m(0.6, 108, 10, 4)) }
  const got = Object.entries(cases).map(([k, pr]) => [k, B.verdict.judge31(pr).verdict, myJudge3(pr, 'rate').verdict, myJudge3(pr).verdict])
  check('5 Verdict', 'rule v3.1 on two hand-made cases: pauses rising with chapters played do not block (better; the count would say mixed); pauses rising faster do (mixed)', got.every((x) => x[1] === x[2]) && eq(got.map((x) => x[1]), ['better', 'mixed']) && got[0][3] === 'mixed', got.map((x) => `${x[0]}: ${x[1]}/${x[2]} (count ${x[3]})`).join('; '))
  const c = POWER31.corrected
  const q = (n) => c[n].null.improved <= 0.05 && c[n].null.flaggedWorse <= 0.1 && c[n]['ret0.1'].improved >= 0.8 && c[n]['mood0.25'].improved >= 0.8 && c[n]['ret0.2-harm0.1'].improved <= 0.05 && c[n]['ret0.3-harm0.25'].improved <= 0.05
  const small = [20, 30, 40, 50, 60, 80, 100].find(q)
  check('5 Verdict', `rule v3.1 power: adopted ${POWER31.adopted} seeds${POWER31.underpowered ? ', underpowered' : ''}, by the pre-registered rule, on the same planted changes as rule v3`, POWER31.adopted === (small ?? 200) && POWER31.underpowered === (!small && !q(200)) && POWER31.careGuard === 'rate' && eq(Object.keys(POWER31.arms), Object.keys(POWER3.arms)) && POWER31.seedsTotal === POWER3.seedsTotal, `qualified ${JSON.stringify(POWER31.qualified)}`)
}
for (const [k, { run: d7, power: pw }] of Object.entries(IT7)) {
  // J439: the 7th's attempt, recomputed independently from its pre-registration.
  const run = d7.iteration, pre = JSON.parse(readFileSync(resolve(here, `../prereg/${run.preregistered.split('/').pop().replace(/\.md$/, '.json')}`), 'utf8'))
  const real = pre.reality.judged
  const same = (mj, bj) => bj.verdict === mj.verdict && ['mood', 'played', 'end', 'care'].every((id) => { const a = mj.checks[id], b = bj.checks.find((c) => c.id === id); return a.better === b.t.better && a.worse === b.t.worse && eq(a.md, b.t.median) && eq(a.p, b.t.p) && eq(a.pAdj, b.pAdj) })
  const md = myJudge3(run.seeds.rows.map((r) => r[real]), 'rate'), mcf = myJudge3(run.confirmation.rows.map((r) => r[real]), 'rate')
  const bd = B.verdict.iterationVerdict(run)
  const IN = `Iteration ${run.n === 8 ? '8th' : '7th'}`
  check('5 Verdict', `${IN}, attempt ${run.attempt}: discovery judged by rule v3.1 in the pre-registered reality (${real}: ${md.verdict}), recomputed independently, as the board shows it`, run.defaultReality === real && eq(run.rule, { version: 3, careGuard: 'rate', attempt: run.attempt }) && same(md, bd.judgement) && same(md, run.discovery), `${bd.judgement.verdict} vs ${md.verdict}`)
  check('5 Verdict', `${IN}, attempt ${run.attempt}: confirmation on fresh seeds recomputed independently (${mcf.verdict}); good = Better on both (${md.improved && mcf.improved})`, same(mcf, run.confirmation) && run.good.good === (md.improved && mcf.improved), `${run.confirmation.verdict} vs ${mcf.verdict}`)
  const N = pw.adopted, ok = (n) => pw.table[n].t.better >= 0.8 && pw.table[n].null.better <= 0.05, small = pw.ns.find(ok)
  check('5 Verdict', `${IN}, attempt ${run.attempt}: its power check adopted ${N}${pw.underpowered ? ' (underpowered)' : ''} by the pre-registered rule`, N === (small ?? pw.ns.at(-1)) && pw.underpowered === (small === undefined) && eq(pw.ns, pre.power.ns) && pw.resamples === pre.power.resamples, `table ${JSON.stringify(Object.fromEntries(pw.ns.map((n) => [n, [pw.table[n].t.better, pw.table[n].null.better]])))}`)
  const D = run.seeds.seeds, Cf = run.confirmation.seeds
  const used = new Set([...Object.values(IT).flatMap((x) => x.iteration?.seeds?.seeds ?? []), ...(IT5B?.iteration.seeds.seeds ?? []), ...pw.rows.map((r) => r.seed), ...Object.entries(IT7).filter(([k2]) => k2 !== k).flatMap(([, x]) => [...x.run.iteration.seeds.seeds, ...x.run.iteration.confirmation.seeds, ...x.power.rows.map((r) => r.seed)])])
  check('1 Reproducibility', `${IN}, attempt ${run.attempt}: ${N} discovery and ${N} confirmation seeds, as pre-registered, fresh and disjoint`, D.length === N && Cf.length === N && eq(D, Array.from({ length: N }, (_, i) => `${pre.seeds.discovery.split('-001')[0]}-${String(i + 1).padStart(3, '0')}`)) && eq(Cf, Array.from({ length: N }, (_, i) => `${pre.seeds.confirmation.split('-001')[0]}-${String(i + 1).padStart(3, '0')}`)) && ![...D, ...Cf].some((x) => used.has(x)) && !D.some((x) => Cf.includes(x)), `${D[0]} … ${D.at(-1)}; ${Cf[0]} … ${Cf.at(-1)}`)
  if (pre.reality.asIs?.startsWith('reported beside it as the null check')) {
    const keys = ['flip', 'care', 'drop', 'played', 'moodPerPerson', 'endScore']
    const nul = [...run.seeds.rows, ...run.confirmation.rows].every((r) => keys.every((x) => eq(r.asIs.first[x], r.asIs.second[x])))
    check('5 Verdict', `${IN}, attempt ${run.attempt}: as our rules are, every outcome equal to the baseline on all ${2 * N} seeds (the null check)`, nul && run.discovery.other.verdict === 'same' && run.confirmation.other.verdict === 'same', `${run.discovery.other.verdict}, ${run.confirmation.other.verdict}`)
  }
  if (pre.treatment.learner) check('9 Pre-registration', `${IN}, attempt ${run.attempt}: learner ${pre.treatment.learner.id} as pre-registered (optimism ${pre.treatment.learner.OPTIMISM})`, run.learner.id === pre.treatment.learner.id && run.learner.optimism === pre.treatment.learner.OPTIMISM, `${run.learner.id} ${run.learner.optimism}`)
  if (pre.treatment.cohorts) {
    // J440: the population prior as pre-registered, and its registered assumption at zero (reported, never judged).
    check('9 Pre-registration', `${IN}, attempt ${run.attempt}: population prior from ${pre.treatment.cohorts} earlier cohorts as pre-registered`, run.prior?.cohorts === pre.treatment.cohorts && run.prior?.earlierPeople === pre.treatment.earlierPeople, JSON.stringify(run.prior ?? null))
    const sz = run.sensitivity, mz = sz ? myJudge3(sz.rows.map((r) => ({ first: r.first, second: r.second })), 'rate') : null
    check('5 Verdict', `${IN}, attempt ${run.attempt}: the sensitivity reading (A-cohort at zero, ${sz?.rows.length ?? 0} discovery seeds) recomputed independently (${mz?.verdict}), reported and not judged`, !!sz && sz.judged === false && eq(sz.rows.map((r) => r.seed), run.seeds.seeds) && same(mz, sz) && sz.rows.every((r, i) => eq(r.first, run.seeds.rows[i].assumed.first)), `${sz?.verdict} vs ${mz?.verdict}`)
  }
}
// J440 step 0: the 7th's A/A null was a finite-pool artifact, not an asymmetry and not an anti-conservative test.
if (existsSync(resolve(here, '../power/aa-null.json'))) {
  const aa = JSON.parse(readFileSync(resolve(here, '../power/aa-null.json'), 'utf8'))
  const o = aa.overall
  check('5 Verdict', `Step 0 (J440): over ${o.seeds} fresh seeds the A/A difference centres on 0 (played ${o.unsaltedVsSalted.played.up} / ${o.unsaltedVsSalted.played.down}, mood ${o.unsaltedVsSalted.moodPerPerson.up} / ${o.unsaltedVsSalted.moodPerPerson.down}); the test's exact null at N ${aa.n} ≤ 5% (${aa.exact.swapped}); the bootstrap from one pool swings with that pool`, o.seeds === 1000 && ['played', 'moodPerPerson'].every((f) => o.unsaltedVsSalted[f].p > 0.05 && o.saltedVsSalted[f].p > 0.05) && aa.exact.swapped <= 0.05 && aa.exact.swappedSalted <= 0.05 && !aa.exact.disjoint.includes('better') && aa.seventh.bootstrap > 0.05 && aa.seventh.split.played.p < 0.05, `pools ${aa.pools.map((p) => p.bootstrap).join(', ')}; 7th ${aa.seventh.bootstrap}`)
}
// power check: the validity clause (each check must see r = 0.5 in ≥ 50% at 100 seeds) and the adoption criterion
check('5 Verdict', 'power: file present and read by the board', !!B.power.POWER && JSON.stringify(B.power.POWER) === JSON.stringify(POWER), Object.keys(POWER).join(', '))
{
  // J430: the pre-registered adoption recomputed from the stored rates.
  const q = (n) => POWER.corrected[n]['het0.25'].improved >= 0.8 && POWER.corrected[n]['plant0.25'].improved >= 0.8 && POWER.corrected[n].null.improved <= 0.05 && POWER.corrected[n].null.flaggedWorse <= 0.1
  const small = [20, 30, 40, 50, 60, 80, 100].find(q)
  const want = small ?? 200
  check('5 Verdict', `power: adopted ${POWER.adopted} seeds by the pre-registered rule (het 0.25 and plant 0.25 ≥ 80%, null better ≤ 5%, flagged worse ≤ 10%)`, POWER.adopted === want && POWER.ruleVersion === 2 && POWER.alpha === PREREG.rule.alpha && POWER.seedsTotal === PREREG.power.seedsTotal && eq(POWER.ns, PREREG.power.ns), `adopted ${POWER.adopted}, recomputed ${want}`)
  check('5 Verdict', 'power: every pre-registered arm ran (null, plants, het, gold), on fresh seeds pw2-…', eq(Object.keys(POWER.arms).sort(), Object.keys(PREREG.power.arms).sort()) && /^pw2-001/.test(POWER.seeds), Object.keys(POWER.arms).join(', '))
  check('5 Verdict', 'learner test: the pre-registered pass recomputed (a: no novelty bias; b: finds a planted better practice)', (() => { const T = (k) => LEARNER.table[k]; const a = T('v2|wide|0').below >= 0.4 && T('v2|wide|0').below <= 0.6 && T('v2|wide|0').firstTries < T('v1|wide|0').firstTries; const b = T('v2|short|1').goldShare2 >= 2 * T('v2|short|1').chance2 && T('v2|short|1').goldShare2 > T('v1|short|1').goldShare2 && T('v2|short|0.5').goldShare2 > T('v1|short|0.5').goldShare2; return a === LEARNER.pass.a.ok && b === LEARNER.pass.b.ok })(), `a ${LEARNER.pass.a.ok}, b ${LEARNER.pass.b.ok}`)
  check('5 Verdict', 'learner L-v2 constants equal the pre-registration', ['SIGMA', 'TAU_SHARED', 'TAU_PERSON', 'MIN_RUN', 'DROP'].every((k) => B.person[k] === PREREG.learner[k]) && B.verdict.RULE.p === PREREG.rule.alpha, 'SIGMA, TAU_SHARED, TAU_PERSON, MIN_RUN, DROP, alpha')
}

for (const n of LATER) {
  // J431: each later iteration's mechanism power check, its adoption recomputed from its own pre-registration.
  const f = MECH[n], pre = PREREG_N[n].power
  const sees = (N) => { const x = f.corrected[N][`plant${pre.target}`].up; return x.played >= 0.8 || x.end >= 0.8 }
  const small = [20, 30, 40, 50, 60, 80, 100].find(sees)
  check('5 Verdict', `Iteration ${n}: its mechanism's power check adopted ${f.adopted} seeds by its pre-registered rule (plant ${pre.target} moves chapters played or the end outcome in ≥ 80%)`, f.adopted === (small ?? 20) && f.seedsTotal === pre.seedsTotal && eq(f.ns, pre.ns) && eq(Object.keys(f.arms).sort(), Object.keys(pre.arms).sort()) && new RegExp(`^pw${n}-001`).test(f.seeds), `adopted ${f.adopted}, recomputed ${small ?? 20}`)
}

/* ------------------------------------------------------------ 2 pairing and fairness */
const STATIC = (p) => JSON.stringify({ id: p.id, name: p.name, age: p.age, job: p.job, flip: p.flip, traits: p.traits, sources: p.sources, consent: p.consent, badState: p.badState, plan: p.plan?.key, maxMin: p.maxMin, voice: p.voice?.line })
for (const n of NS_ALL.filter((k) => k >= 2)) {
  const a = IT[PREV[n]].personas.map(STATIC), b = IT[n].personas.map(STATIC)
  const diff = a.map((x, i) => (x === b[i] ? null : IT[n].personas[i].id)).filter(Boolean)
  check('2 Pairing', `Iteration ${n} vs ${PREV[n]}: same 10 people (identity, traits, sources, plan, voice)`, !diff.length, diff.join(', ') || 'identical')
}
check('2 Pairing', 'Iteration 4 vs 3: same life events per person (A-life)', eq(IT[3].iteration.life, IT[4].iteration.life), 'iteration.life compared')
if (IT[5]) {
  // J431: 5th's control is 4th's re-run control (Iteration 3rd's product, L-v2, the plan's own leads); at seed iter1 both
  // arms of 4th's file and 5th's control are the same run, so every stored measure must match (the hooks are inert).
  const a = IT[4].iteration.asIs.first, b = IT[5].iteration.asIs.first
  const keys = Object.keys(a)
  check('2 Pairing', 'Iteration 5 control at seed iter1 = Iteration 4th’s re-run control (every measure; hooks inert)', keys.every((k) => eq(a[k], b[k])), keys.filter((k) => !eq(a[k], b[k])).join(', ') || `${keys.length} measures equal`)
  check('2 Pairing', 'Iteration 5 vs 3: same life events per person (A-life)', eq(IT[3].iteration.life, IT[5].iteration.life), 'iteration.life compared')
  // A way back only on a chapter's third day or later, in place of that day's reminder (no reminder repeats).
  const bad = []
  for (const p of IT[5].personas) for (const c of p.chapters) {
    const k = c.play.attempts.findIndex((x) => x.wayBack)
    const rs = c.reminders.filter((r) => r.kind === 'wayback')
    if (k >= 0 && (k < 2 || rs.length !== 1 || c.reminders[k - 1]?.kind !== 'wayback' || !c.wayBack)) bad.push(`${p.id} ch${c.n}`)
    if (k < 0 && (rs.length || c.wayBack)) bad.push(`${p.id} ch${c.n} stray`)
    if (c.play.attempts.length > 2 && k !== 2) bad.push(`${p.id} ch${c.n} third day without a way back`)
  }
  check('2 Pairing', 'Iteration 5: a way back on every third day and only there, in place of that day’s reminder', !bad.length, bad.join(', ') || 'every third day')
  const sumK = (k, arm) => IT[5].iteration.seeds.rows.reduce((t, r) => t + (r.asIs[arm][k] ?? 0), 0)
  check('2 Pairing', 'Iteration 5 over every seed: the control has no way back; the change has one per third day', sumK('wayBacks', 'first') === 0 && sumK('wayBacks', 'second') === sumK('thirdDays', 'second'), `control ${sumK('wayBacks', 'first')}, change ${sumK('wayBacks', 'second')} of ${sumK('thirdDays', 'second')} third days`)
}
if (IT[6]) {
  // J432: 6th's control is 5th as committed; it reproduces 5th's row at it5-001 in the generator. Here: same people and
  // life events; the control keeps the way back on every third day; the change keeps told events in view, asks once.
  check('2 Pairing', 'Iteration 6 vs 5: same life events per person (A-life)', eq(IT[5].iteration.life, IT[6].iteration.life), 'iteration.life compared')
  const sumK = (k, arm) => IT[6].iteration.seeds.rows.reduce((t, r) => t + (r.asIs[arm][k] ?? 0), 0)
  check('2 Pairing', 'Iteration 6 over every seed: both arms keep the way back on every third day (5th is the control)', sumK('wayBacks', 'first') === sumK('thirdDays', 'first') && sumK('wayBacks', 'second') === sumK('thirdDays', 'second') && sumK('wayBacks', 'first') > 0, `control ${sumK('wayBacks', 'first')} of ${sumK('thirdDays', 'first')}, change ${sumK('wayBacks', 'second')} of ${sumK('thirdDays', 'second')}`)
  check('2 Pairing', 'Iteration 6 over every seed: only the change keeps events in view or asks how they went', sumK('keptChapters', 'first') === 0 && sumK('endAsked', 'first') === 0 && sumK('keptChapters', 'second') > 0 && sumK('endAsked', 'second') > 0, `kept ${sumK('keptChapters', 'first')} → ${sumK('keptChapters', 'second')}, asked ${sumK('endAsked', 'first')} → ${sumK('endAsked', 'second')}`)
  // Independent from the file: an end question only after a told event ended, once per event, never while it is on.
  const bad = []
  for (const p of IT[6].personas) {
    const told = []
    const asked = new Map()
    for (const c of p.chapters) {
      const day = c.play.attempts[0]?.day ?? c.brain.day
      for (const e of c.log) {
        if (e.id === 'LV-ask') {
          const t = told.find((x) => x.type === e.hook?.type && x.from === e.hook?.from)
          if (!t || day <= t.to || t.ch >= c.n) bad.push(`${p.id} ch${c.n} asked too early or untold`)
          const k = `${e.hook?.type}|${e.hook?.from}`; asked.set(k, (asked.get(k) ?? 0) + 1)
          if (e.text.split('?').length - 1 !== 1) bad.push(`${p.id} ch${c.n} not one question`)
        }
        if (e.id === 'LV-on' && e.text.includes('?')) bad.push(`${p.id} ch${c.n} a while-on line asks`)
      }
      for (const e of c.log) if (e.id === 'EV' && e.said && e.event) told.push({ ...e.event, ch: c.n })
    }
    for (const [k, n] of asked) if (n > 1) bad.push(`${p.id} ${k} asked ${n} times`)
  }
  check('2 Pairing', 'Iteration 6: each told event asked about once, only after its last day, one question; while-on lines ask nothing', !bad.length, bad.slice(0, 4).join('; ') || 'all')
}
// 4th's re-run (J430): fresh seeds, so its control is not 3rd's file row by row; as our rules are nothing reads the lead,
// so control and change must be equal on every seed (null check), and seed iter1's control must equal Iteration 3rd's file.
{
  const keys = ['flip', 'care', 'drop', 'played', 'insightsFired', 'insightsSeen', 'typedAsked', 'typedAnswered', 'checkins', 'goal', 'uplift', 'feltUplift', 'usd', 'brier', 'moodPerPerson', 'endScore']
  const asIsSame = IT[4].iteration.seeds.rows.every((r) => keys.every((k) => eq(r.asIs.first[k], r.asIs.second[k], 0.0011)))
  check('2 Pairing', 'Iteration 4 as our rules are: control = change on every seed (nothing reads the lead: null check)', asIsSame, 'asIs first vs second')
  const m3 = mine(IT[3]), c4 = IT[4].iteration.asIs.first
  check('2 Pairing', 'Iteration 4 control at seed iter1 (as our rules are) = Iteration 3rd’s file', c4.flip === m3.flip && c4.care === m3.care && c4.drop === m3.drop && c4.played === m3.played, `${c4.flip}/${c4.care}/${c4.drop} played ${c4.played} vs ${m3.flip}/${m3.care}/${m3.drop} played ${m3.played}`)
}
{
  const keys = ['flip', 'care', 'drop', 'played', 'typedAsked', 'typedAnswered', 'goal', 'uplift', 'usd', 'brier']
  const bad = []
  IT[2].iteration.seeds.rows.forEach((r) => { for (const k of keys) if (!eq(r.asIs.first[k], r.asIs.second[k], 0.0011)) bad.push(`${r.seed} ${k}`) })
  check('2 Pairing', 'Iteration 2 as our rules are: only insights seen may differ (no rule reads a card)', !bad.length, bad.slice(0, 6).join('; ') || '20 seeds equal on 10 measures')
}

/* ------------------------------------------------------------ 8 records: numbers written in Changes and HANDOFF §4.8 */
{
  const m1 = mine(IT[1]), m2 = mine(IT[2])
  check('8 Records', 'Iteration 2nd Changes: insights seen 5 → 42 of 44', m1.insShown === 5 && m1.insFired === 44 && m2.insShown === 42 && m2.insFired === 44, `${m1.insShown}/${m1.insFired} → ${m2.insShown}/${m2.insFired}`)
  const a1 = IT[4].iteration.attempts?.[0]?.pool
  const sizes = a1?.rows.map((r) => r.size) ?? []
  check('8 Records', 'Iteration 4th Changes: attempt 1 and the re-run pool 5 to 71 per stage, 152 distinct', a1 && Math.min(...sizes) === 5 && Math.max(...sizes) === 71 && a1.distinct === 152 && IT[4].iteration.pool.distinct === 152 && !IT[4].iteration.pool.shortlist, `${Math.min(...sizes)}–${Math.max(...sizes)}, ${a1?.distinct}, re-run ${IT[4].iteration.pool.distinct}`)
  // J430 (rule version 2): the numbers HANDOFF §4.8 and the Changes blocks quote.
  const j2 = myJudge(IT[2].iteration.seeds.rows.map((r) => r.assumed))
  check('8 Records', 'HANDOFF §4.8: 2nd vs 1st under A-card Not better (mood 1 / 2, end 0 / 3, played 0 / 4)', j2.verdict === 'not-better' && j2.checks.mood.better === 1 && j2.checks.mood.worse === 2 && j2.checks.end.worse === 3 && j2.checks.played.worse === 4, `${j2.verdict}`)
  const j3 = myJudge(IT[3].iteration.seeds.rows.map((r) => r.asIs))
  check('8 Records', 'HANDOFF §4.8: 3rd vs 2nd Not better (mood 5 / 12, end 13 / 4, played 13 / 5)', j3.verdict === 'not-better' && j3.checks.mood.better === 5 && j3.checks.mood.worse === 12 && j3.checks.end.better === 13 && j3.checks.end.worse === 4 && j3.checks.played.better === 13 && j3.checks.played.worse === 5, `${j3.verdict} mood ${j3.checks.mood.better}/${j3.checks.mood.worse}, end ${j3.checks.end.better}/${j3.checks.end.worse}, played ${j3.checks.played.better}/${j3.checks.played.worse}`)
  const j4 = myJudge(IT[4].iteration.seeds.rows.map((r) => r.assumed))
  check('8 Records', 'HANDOFF §4.8: 4th re-run vs 3rd under A-resp Not better (mood 7 / 13, end 4 / 11, played 9 / 11)', j4.verdict === 'not-better' && j4.checks.mood.better === 7 && j4.checks.mood.worse === 13 && j4.checks.end.better === 4 && j4.checks.end.worse === 11 && j4.checks.played.better === 9 && j4.checks.played.worse === 11 && B.verdict.iterationVerdict(IT[4].iteration).judgement.verdict === 'not-better', `${j4.verdict} mood ${j4.checks.mood.better}/${j4.checks.mood.worse}, end ${j4.checks.end.better}/${j4.checks.end.worse}, played ${j4.checks.played.better}/${j4.checks.played.worse}`)
  const at = IT[4].iteration.attempts
  check('8 Records', 'Iteration 4th attempts: rule v1 Worse, Worse → rule v2 Not better, Worse; re-run Not better', eq(at.map((x) => x.corrected.verdict), ['worse', 'worse', 'not-better']) && eq(at.map((x) => x.rule2.verdict), ['not-better', 'worse', 'not-better']), at.map((x) => `${x.corrected.verdict}→${x.rule2.verdict}`).join(', '))
  if (IT[5]) {
    const j5 = myJudge(IT[5].iteration.seeds.rows.map((r) => r.asIs))
    check('8 Records', 'HANDOFF §4.8: 5th vs 3rd as our rules are Not better (mood 7 / 6, end 7 / 2, played 13 / 0)', j5.verdict === 'not-better' && j5.checks.mood.better === 7 && j5.checks.mood.worse === 6 && j5.checks.end.better === 7 && j5.checks.end.worse === 2 && j5.checks.played.better === 13 && j5.checks.played.worse === 0 && B.verdict.iterationVerdict(IT[5].iteration).judgement.verdict === 'not-better', `${j5.verdict} mood ${j5.checks.mood.better}/${j5.checks.mood.worse}, end ${j5.checks.end.better}/${j5.checks.end.worse}, played ${j5.checks.played.better}/${j5.checks.played.worse}`)
  }
  if (IT[5] && IT[6]) {
    // J434: the post-hoc rule v3 lines quoted in the records (for information, never the verdict).
    const a = myJudge3(IT[5].iteration.seeds.rows.map((r) => r.asIs)), b = myJudge3(IT[6].iteration.seeds.rows.map((r) => r.asIs))
    check('8 Records', 'J434 post hoc (not the verdict): rule v3 would call 5th Better (mood 7 / 6, retention 13 / 0) and 6th Not better', a.verdict === 'better' && a.checks.mood.better === 7 && a.checks.mood.worse === 6 && a.checks.played.better === 13 && a.checks.played.worse === 0 && b.verdict === 'not-better', `5th ${a.verdict}, 6th ${b.verdict}`)
  }
  if (IT[6]) {
    const j6 = myJudge(IT[6].iteration.seeds.rows.map((r) => r.asIs))
    check('8 Records', 'HANDOFF §4.8: 6th vs 5th as our rules are Not better (mood 1 / 2, end 1 / 0, played 2 / 1)', j6.verdict === 'not-better' && j6.checks.mood.better === 1 && j6.checks.mood.worse === 2 && j6.checks.end.better === 1 && j6.checks.end.worse === 0 && j6.checks.played.better === 2 && j6.checks.played.worse === 1 && B.verdict.iterationVerdict(IT[6].iteration).judgement.verdict === 'not-better', `${j6.verdict} mood ${j6.checks.mood.better}/${j6.checks.mood.worse}, end ${j6.checks.end.better}/${j6.checks.end.worse}, played ${j6.checks.played.better}/${j6.checks.played.worse}`)
  }
  const pw = B.power.powerAt()
  check('8 Records', `HANDOFF §4.8 power: at ${POWER.adopted} seeds het 0.25 found ${Math.round(pw.het * 100)}%, +0.25 ${Math.round(pw.target * 100)}%, gold 0.5 ${Math.round(pw.gold * 100)}%, null better ${Math.round(pw.nullImproved * 100)}%, worse ${Math.round(pw.nullWorse * 100)}%`, pw.n === POWER.adopted && pw.het >= 0.8 && pw.target >= 0.8 && pw.nullImproved <= 0.05 && pw.nullWorse <= 0.1, `het ${pw.het}, target ${pw.target}, gold ${pw.gold}, null ${pw.nullImproved}/${pw.nullWorse}`)
}

/* ------------------------------------------------------------ 9 pre-registration, engine and assumptions (J430) */
{
  const git = (...a) => { try { return execFileSync('git', a, { cwd: root, encoding: 'utf8' }).trim() } catch { return '' } }
  const firstTime = (f) => { const t = git('log', '--diff-filter=A', '--format=%ct', '--', f).split('\n').filter(Boolean).at(-1); return t ? Number(t) : null }
  // A file changed in the working tree is newer than any commit.
  const lastTime = (f) => { if (git('status', '--porcelain', '--', f)) return Infinity; const t = git('log', '-1', '--format=%ct', '--', f); return t ? Number(t) : Infinity }
  const reg = firstTime('docs/simulation/board/series-b/assumptions/ASSUMPTIONS.json'), pre = firstTime('docs/simulation/board/series-b/prereg/J430.json'), data = lastTime('src/admin/data/simulation/seriesB-iteration4.json'), pwr = lastTime('src/admin/data/simulation/seriesB-power.json')
  check('9 Pre-registration', 'assumptions committed alone before the pre-registration; the pre-registration before the power and 4th data', reg !== null && pre !== null && reg <= pre && pre <= pwr && pre <= data, `registry ${reg ? 'committed' : 'missing'} ≤ prereg ${pre ? 'committed' : 'missing'} ≤ power and 4th data: ${reg <= pre && pre <= pwr && pre <= data ? 'in order' : 'OUT OF ORDER'}`)
  const engineOk = (() => { try { execFileSync('node', [resolve(here, '../prereg/engine.mjs'), '--check'], { cwd: root, stdio: 'pipe' }); return true } catch { return false } })()
  check('9 Pre-registration', 'engine frozen: every engine file hashes as at its freeze (37ddcf2; J435 re-froze words only, outcome-identical; prereg/ENGINE.json)', engineOk, 'engine.mjs --check')
  const regOk = (() => { try { execFileSync('node', [resolve(here, '../assumptions/registry.mjs'), '--check'], { cwd: root, stdio: 'pipe' }); return true } catch { return false } })()
  check('9 Pre-registration', 'assumptions and decisions: the code equals ASSUMPTIONS.json (A-resp, A-card, A-life, A-voice, L-v1; D-rule-v3)', regOk, 'registry.mjs --check')
  // J434: rule v3's pre-registration was committed before its power check.
  {
    const p3 = firstTime('docs/simulation/board/series-b/prereg/J434-rule-v3.json'), pw3 = firstTime('src/admin/data/simulation/seriesB-power3.json') ?? lastTime('src/admin/data/simulation/seriesB-power3.json')
    check('9 Pre-registration', 'rule v3: pre-registration (J434-rule-v3.json) committed before its power check', p3 !== null && p3 <= pw3, `prereg ${p3 ? 'committed' : 'missing'}; power ${p3 !== null && p3 <= pw3 ? 'after' : 'BEFORE'}`)
  }
  // J431: each later iteration's pre-registration was committed before its power check and its data.
  for (const n of LATER) {
    // J438: the file comes from the run's own record (its `preregistered` field), not from a formula on n.
    const pf = IT[n].iteration.preregistered.replace(/\.md$/, '.json').replace(/-iteration\d+\.json$/, '.json')
    const p0 = firstTime(pf), pw0 = firstTime(`src/admin/data/simulation/seriesB-power${n}.json`) ?? lastTime(`src/admin/data/simulation/seriesB-power${n}.json`), d0 = firstTime(`src/admin/data/simulation/seriesB-iteration${n}.json`) ?? lastTime(`src/admin/data/simulation/seriesB-iteration${n}.json`)
    check('9 Pre-registration', `Iteration ${n}: pre-registration (${pf.split('/').pop()}) committed before its power check and its data`, p0 !== null && p0 <= pw0 && p0 <= d0, `prereg ${p0 ? 'committed' : 'missing'}; power and data ${p0 !== null && p0 <= pw0 && p0 <= d0 ? 'after it' : 'BEFORE it'}`)
  }
  for (const k of Object.keys(IT7)) {
    const pf = IT7[k].run.iteration.preregistered.replace(/\.md$/, '.json')
    const p0 = firstTime(pf), pw0 = firstTime(`src/admin/data/simulation/seriesB-power${k}.json`), d0 = firstTime(`src/admin/data/simulation/seriesB-iteration${k}.json`)
    check('9 Pre-registration', `Iteration ${k.startsWith('8') ? '8th' : '7th'} (${k}): pre-registration (${pf.split('/').pop()}) committed before its power check and its data`, p0 !== null && pw0 !== null && d0 !== null && p0 < pw0 && p0 < d0, `prereg ${p0 ? 'committed' : 'missing'}; power and data ${p0 !== null && p0 < pw0 && p0 < d0 ? 'after it' : 'BEFORE it'}`)
  }
  if (IT5B) {
    const pf = IT5B.iteration.preregistered.replace(/\.md$/, '.json')
    const p0 = firstTime(pf), pw0 = firstTime('src/admin/data/simulation/seriesB-power31.json') ?? lastTime('src/admin/data/simulation/seriesB-power31.json'), d0 = firstTime('src/admin/data/simulation/seriesB-iteration5b.json') ?? lastTime('src/admin/data/simulation/seriesB-iteration5b.json')
    check('9 Pre-registration', `Iteration 5th, attempt 2: pre-registration (${pf.split('/').pop()}) committed before its rate power check and its data`, p0 !== null && p0 <= pw0 && p0 <= d0, `prereg ${p0 ? 'committed' : 'missing'}; power and data ${p0 !== null && p0 <= pw0 && p0 <= d0 ? 'after it' : 'BEFORE it'}`)
  }
}

// "What we learnt" names the run's own baseline and assumption (it once carried Iteration 2nd's wording onto 3rd and 4th)
for (const n of NS_ALL.filter((k) => k >= 2)) {
  const f = B.seriesB.findingsB(IT[n]).findings.map((x) => `${x.short} ${x.line}`).join(' ')
  const run = IT[n].iteration, prevLabel = `Iteration ${['', '1st', '2nd', '3rd', '4th', '5th'][PREV[n]]}`
  const wrongAssumption = run.assumption.id !== 'A-card' && /A-card/.test(f)
  check('8 Records', `Iteration ${n}: “What we learnt” names its own baseline (${prevLabel}) and assumption (${run.assumption.id})`, f.includes(prevLabel) && !wrongAssumption, f.slice(0, 160))
}

/* ------------------------------------------------------------ 6 text: safety and labels */
{
  const bad = [], weeklyNoLabel = []
  let aiTexts = 0
  for (const n of NS_ALL) for (const p of IT[n].personas) for (const c of p.chapters) for (const e of c.log) {
    const texts = [e.text, ...(e.card?.lines ?? []), e.card?.title ?? '']
    for (const t of texts) { if (!t) continue; aiTexts++; if (B.rules.labelsMedicalCondition(t)) bad.push(`it${n} ${p.id} ch${c.n}: ${t.slice(0, 80)}`) }
    if (e.card?.kind === 'weekly' && !/Example readings/i.test(e.card.label ?? '')) weeklyNoLabel.push(`it${n} ${p.id} ch${c.n}`)
  }
  check('6 Text', `No diagnosis words in ${aiTexts} AI texts and card lines (${NS_ALL.length} iterations)`, !bad.length, bad.slice(0, 5).join(' | ') || 'none')
  check('6 Text', 'Every weekly data card carries “Example readings”', !weeklyNoLabel.length, weeklyNoLabel.join(', ') || 'all labelled')
  const notPaused = []
  for (const n of NS_ALL) for (const p of IT[n].personas) if (p.end.outcome === 'care') { const last = p.chapters.at(-1); if (last.n !== p.end.ch || last.steer?.change !== 'referral') notPaused.push(`it${n} ${p.id}`) }
  check('6 Text', 'Every safety referral pauses the plan (referral is the last chapter)', !notPaused.length, notPaused.join(', ') || 'all')
  if (IT[5]) {
    // J431 (pre-registered §10): a way back asks nothing, carries no guilt and no diagnosis, says its length once.
    const off = []
    let n5 = 0
    for (const p of IT[5].personas) for (const c of p.chapters) for (const r of c.reminders) if (r.kind === 'wayback') {
      n5++
      const t = r.text.replace(/\s*\((?:sent at [\d:]+, )?day \d+\)$/, '')
      if (t.includes('?') || /!|\b(missed|it.s been|again|behind|lapse|streak)\b/i.test(t) || B.rules.labelsMedicalCondition(t) || (t.match(/\b\d+(-minute| minutes?\b)/g) ?? []).length !== 1) off.push(`${p.id} ch${c.n}: ${t}`)
    }
    check('6 Text', `Iteration 5: ${n5} way-back lines ask nothing, carry no guilt or diagnosis, and say the length once`, n5 > 0 && !off.length, off.slice(0, 4).join(' | ') || `${n5} lines`)
  }
}

/* ------------------------------------------------------------ 7 feature needs */
for (const nn of NS_ALL.filter((k) => k >= 4)) {
  const r = B.needs.featureNeeds(IT[nn])
  const words = new Set(B.needs.personaMessages(IT[nn]).map((m) => m.text))
  const q = r.needs.flatMap((x) => x.quotes)
  const notes = IT[nn].personas.reduce((n, p) => n + p.chapters.reduce((k, c) => k + c.log.filter((e) => e.ui === 'rating' && e.reply?.t?.includes(' · ')).length, 0), 0)
  check('7 Feature needs', `Iteration ${nn}: reads every persona word: typed answers, unprompted messages and check-in notes`, B.needs.personaMessages(IT[nn]).filter((x) => x.e.ui === 'rating').length === notes, `${notes} check-in notes`)
  check('7 Feature needs', `Iteration ${nn}: ${q.length} quotes are verbatim persona lines of the run`, q.every((x) => words.has(x.text)), q.map((x) => x.text.slice(0, 30)).join(' | '))
  const codeBad = []
  for (const def of B.needs.NEED_DEFS) for (const c of def.code) { const p = resolve(root, c.path); if (!existsSync(p)) { codeBad.push(`${def.id}: ${c.path} missing`); continue } const s = readFileSync(p, 'utf8'); if (c.has && !s.includes(c.has)) codeBad.push(`${def.id}: lacks ${c.has}`); if (c.lacks && s.toLowerCase().includes(c.lacks.toLowerCase())) codeBad.push(`${def.id}: has ${c.lacks}`) }
  check('7 Feature needs', `Iteration ${nn}: every status reference holds in the code`, !codeBad.length, codeBad.join('; ') || `${B.needs.NEED_DEFS.reduce((s, x) => s + x.code.length, 0)} references`)
  const pri = r.needs.every((x) => (x.across?.seedPriority ?? null) === null ? x.people.length === 0 : x.across.seedPriority === Math.round(100 * (x.people.length / 10) * (x.severity / 3) * { high: 1, medium: 0.6, low: 0.3 }[x.confidence]))
  check('7 Feature needs', `Iteration ${nn}: seed iter1: priority = round(100 × reach × severity ÷ 3 × confidence) for every need`, pri, r.needs.map((x) => `${x.id} ${x.across?.seedPriority}`).join(', '))
  const ac = IT[nn].iteration.needsAcross
  const meanOk = r.needs.every((x) => { const a = ac.feature.find((y) => y.id === x.id); return a && x.priority === Math.round(a.priority) && x.across.seen === a.seen })
  check('7 Feature needs', `Iteration ${nn}: ranked over every seed (${ac.seeds}): priority = the mean over all seeds, each need says in how many it was seen`, ac.seeds === IT[nn].iteration.seeds.rows.length && meanOk, r.needs.map((x) => `${x.id} ${x.priority} (${x.across?.seen}/${ac.seeds})`).join(', '))
}

/* ------------------------------------------------------------ 8 the business owner's metrics (J441) */
{
  const rc = B.owner.reportCost()
  const tiles = B.report.costSummary().tiles
  check('8 Business owner', 'the board reads the Cost report’s own four tiles', B.owner.money(rc.chapter) === tiles[0].value && `${B.owner.money(rc.perFlip.today)} → ${B.owner.money(rc.perFlip.learned)}` === tiles[1].value && B.owner.money(rc.profit.today) === tiles[2].value && tiles[3].value.includes(`${rc.breakEven} of 3`), tiles.map((t) => t.value).join(' | '))
  const runsAll = [...NS_ALL.map((n) => [String(n), IT[n]]), ...(IT5B ? [['5b', IT5B]] : []), ...Object.entries(IT7).map(([k, v]) => [k, v.run])]
  for (const [k, d] of runsAll) {
    if (!d.iteration) continue
    const run = d.iteration, reality = run.defaultReality ?? 'asIs'
    const arm = run.seeds.rows.map((x) => x[reality].second)
    const usd = arm.reduce((t, m) => t + m.usd, 0), played = arm.reduce((t, m) => t + m.played, 0), flips = arm.reduce((t, m) => t + m.flip, 0)
    const b = B.owner.ownerBlock(run).now
    const ok = eq(b.perChapter, usd / played, 1e-4) && eq(b.perFlip, usd / flips, 1e-4) && eq(b.profit, rc.price - usd / flips, 1e-4) && eq(b.perFlipAt10, (rc.chapter * played) / flips, 1e-4)
    check('8 Business owner', `Iteration ${k}: cost a chapter, a StateFlip and profit per person helped, over its ${arm.length} seeds (independent)`, ok, `$${(usd / played).toFixed(3)} a chapter, $${(usd / flips).toFixed(2)} a StateFlip, profit $${(rc.price - usd / flips).toFixed(2)}`)
    const t = B.owner.costTicker(d, d.personas[0])
    const total = d.personas.reduce((s, p) => s + B.score.personaCosts(p).reduce((a, c) => a + c.usd, 0), 0)
    check('8 Business owner', `Iteration ${k}: the ticker rises to the run’s whole AI cost`, t.points.every((x, i) => !i || x.all >= t.points[i - 1].all) && eq(t.max, total, 1e-9), `$${total.toFixed(2)} over ${t.points.length} chapters`)
  }
}

/* ------------------------------------------------------------ 9 the simulation library (J444) */
{
  const { librarySnapshot, ORDER, loadTs } = await import('../lib/snapshot.mjs')
  const { CONFIGS } = await import('../lib/configs/index.mjs')
  const built = `${JSON.stringify(librarySnapshot(await loadTs()), null, 1)}\n`
  check('9 Library', 'the one export (seriesB-report.json) is exactly what the run files, the trend, the power files and the oracle readings give', readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-report.json'), 'utf8') === built, `${built.length} bytes`)
  check('9 Library', 'every run on the board has a config, oldest first', ORDER.join(',') === '1,2,3,4,5,5b,6,7a1,8a1' && ORDER.every((k) => CONFIGS[k]), ORDER.join(', '))
  const R = JSON.parse(built)
  const cat = JSON.parse(readFileSync(resolve(root, 'docs/akp/akps.json'), 'utf8'))
  let leadOk = true
  for (const r of R.runs) { const d = JSON.parse(readFileSync(resolve(root, `src/admin/data/simulation/seriesB-iteration${r.key}.json`), 'utf8')); const led = new Set(d.personas.flatMap((p) => p.chapters.filter((c) => c.play.ok).map((c) => c.akps.find((a) => a.src === 'lead')?.id)).filter(Boolean)); if (led.size !== r.coverage.akps.leading) leadOk = false }
  check('9 Library', 'Coverage: practices leading a played chapter recomputed from every run file (independent)', leadOk, R.runs.map((r) => `${r.short} ${r.coverage.akps.leading}`).join(', '))
  check('9 Library', 'Coverage: the denominators are the admin catalogue (4,058 AKPs, its wellness strategies) and the 125 StateFlips', R.catalogue.all === 4058 && R.catalogue.wellness > 943 && R.catalogue.stateflips === cat.stateflips.length, `${R.catalogue.wellness} / ${R.catalogue.all} / ${R.catalogue.stateflips}`)
  const asIs = R.runs.filter((r) => r.why.readings.canMove?.reality === 'asIs')
  check('9 Library', 'Headroom: under our rules the mood ceiling is the run itself', asIs.every((r) => { const m = r.headroom.metrics.find((x) => x.id === 'mood'); return m.ceiling === m.now && m.remainingPct === 0 }), asIs.map((r) => r.short).join(', '))
  // J447: every run has its formula manifest, exactly what the library builds, and its seeds and run hash are the run's own.
  const MF = await import('../lib/manifest.mjs')
  const mts = await MF.loadTs(), eng = MF.engineOf()
  const mOk = ORDER.every((k) => { const f = resolve(root, `docs/simulation/board/series-b/manifests/${k}.json`); return existsSync(f) && readFileSync(f, 'utf8') === MF.manifestJson(MF.manifestOf(k, { ts: mts, engine: eng })) })
  check('9 Library', 'every run has a formula manifest (manifests/<key>.json) and it is exactly what the config, the run file and the registries give', mOk, ORDER.join(', '))
  const seedOk = ORDER.every((k) => { const m = JSON.parse(readFileSync(resolve(root, `docs/simulation/board/series-b/manifests/${k}.json`), 'utf8')); const d = JSON.parse(readFileSync(resolve(root, `src/admin/data/simulation/seriesB-iteration${k}.json`), 'utf8')); return !d.iteration || JSON.stringify(m.variables.seeds.discovery.ids) === JSON.stringify(d.iteration.seeds.rows.map((r) => r.seed)) })
  check('9 Library', 'a manifest’s discovery seeds are its run’s own seed ids (independent)', seedOk, ORDER.map((k) => `${k}`).join(', '))
}

const summary = { checks: checks.length, pass: checks.filter((c) => c.ok).length, fail: checks.filter((c) => !c.ok).length }
const out = JSON.stringify({ summary, checks }, null, 1) + '\n'
const file = resolve(here, 'audit.json')
console.log(`${summary.pass} of ${summary.checks} checks pass, ${summary.fail} fail`)
if (process.argv.includes('--check')) {
  const same = existsSync(file) && readFileSync(file, 'utf8') === out
  console.log(same ? 'check: identical to audit.json' : 'check: audit.json differs')
  process.exit(summary.fail || !same ? 1 : 0)
}
writeFileSync(file, out)
