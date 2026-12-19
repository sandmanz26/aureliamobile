// Validity audit of the Simulation Board's iterations (J422 / U315). Adversarial: each number is recomputed here from the
// committed JSON with code written for this audit (not the board's functions), then compared with what the board's own
// functions return (the page renders those; the Playwright probe in the audit file compares the page with them).
//
//   node docs/simulation/board/series-b/audit/audit.mjs            prints the checks, writes audit.json beside it
//   node docs/simulation/board/series-b/audit/audit.mjs --check    exits 1 if any check fails or audit.json differs
//
// Read-only: it never writes an iteration file.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const SRC = resolve(root, 'src/admin/data/simulation')
const load = (f) => JSON.parse(readFileSync(resolve(SRC, f), 'utf8'))
const IT = { 1: load('seriesB-iteration1.json'), 2: load('seriesB-iteration2.json'), 3: load('seriesB-iteration3.json'), 4: load('seriesB-iteration4.json') }
const POWER = load('seriesB-power.json')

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
function myJudge(pairs) {
  const get = { goal: (m) => m.goal, uplift: (m) => m.feltUplift ?? m.uplift, flip: (m) => m.flip, care: (m) => m.care }
  const out = {}
  for (const id of ['goal', 'uplift', 'flip', 'care']) {
    const ds = pairs.map((x) => r3(get[id](x.second) - get[id](x.first)))
    const up = id !== 'care'
    const better = ds.filter((v) => (up ? v > 0 : v < 0)).length, worse = ds.filter((v) => (up ? v < 0 : v > 0)).length
    const md = myMedian(ds), p = mySign(better, worse)
    const ok = id === 'flip' ? md >= 0 : id === 'care' ? md <= 0 : better > worse && md > 0 && p < 0.1
    out[id] = { better, worse, md, p, ok }
  }
  return { improved: Object.values(out).every((c) => c.ok), checks: out }
}

/* ------------------------------------------------------------ 1 reproducibility: seeds listed */
const SEEDS = ['iter1', ...Array.from({ length: 19 }, (_, i) => `seed-${String(i + 2).padStart(2, '0')}`)]
for (const n of [2, 3, 4]) check('1 Reproducibility', `Iteration ${n}: the 20 seeds are iter1, seed-02 … seed-20`, eq(IT[n].iteration.seeds.rows.map((r) => r.seed), SEEDS), IT[n].iteration.seeds.rows.map((r) => r.seed).join(','))

/* ------------------------------------------------------------ 4 metric correctness: independent vs board */
const V = (d, id) => B.values.valueById(id).read(d)
for (const n of [1, 2, 3, 4]) {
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
  for (const p of d.personas) for (const c of p.chapters) { chapters++; usd += (1 + c.log.filter((e) => e.ui === 'change' && e.swap).length) * B.score.chapterPrice(c.play.minutes) }
  check('4 Metrics', `Iteration ${n}: cost per chapter and per StateFlip`, eq(cs.total, usd, 1e-9) && eq(cs.perChapter, usd / chapters, 1e-9) && eq(cs.perFlip, m.flip ? usd / m.flip : null, 1e-9), `$${usd.toFixed(2)} / ${chapters} = $${(usd / chapters).toFixed(2)}; per StateFlip $${m.flip ? (usd / m.flip).toFixed(2) : '–'}`)
  check('4 Metrics', `Iteration ${n}: no skipped chapters, nothing after the end`, !m.gaps.length && !m.afterEnd.length, [...m.gaps, ...m.afterEnd].join('; ') || 'chapters 1…end for all 10')
  check('4 Metrics', `Iteration ${n}: one check-in per chapter (no double counting)`, m.doubleCheckins === 0, `${m.doubleCheckins} chapters with two counted check-ins`)
  const planKeys = [...new Set(d.personas.map((p) => p.plan.key))]
  const unplanned = d.coverage.filter((r) => planKeys.some((k) => !(r.planned[k] ?? []).length)).map((r) => r.id)
  check('4 Metrics', `Iteration ${n}: all 100 business-owner actions planned for every plan`, d.coverage.length === 100 && !unplanned.length, `${d.coverage.length} actions; unplanned: ${unplanned.join(', ') || 'none'}`)
  // the committed file is the seed-iter1 run of which reality?
  if (d.iteration?.seeds) {
    const row = d.iteration.seeds.rows[0]
    const which = ['asIs', 'assumed'].filter((r) => row[r]?.second && row[r].second.played === m.played && row[r].second.flip === m.flip && eq(row[r].second.goal, L.goal, 0.011))
    check('4 Metrics', `Iteration ${n}: the file is seed iter1 of a stored arm (${which.join(', ') || 'none'})`, which.length > 0, `played ${m.played}, goal ${L.goal}; default reality ${d.iteration.defaultReality ?? 'asIs'}`)
    IT[n].__fileReality = which
  }
}

/* ------------------------------------------------------------ 4/5 verdicts: independent rule vs board */
const PREV = { 2: 1, 3: 2, 4: 3 }
for (const n of [2, 3, 4]) {
  const run = IT[n].iteration, real = run.defaultReality ?? 'asIs'
  const mj = myJudge(run.seeds.rows.map((r) => r[real]))
  const bv = B.verdict.iterationVerdict(run)
  const same = ['goal', 'uplift', 'flip', 'care'].every((id) => { const a = mj.checks[id], b = bv.judgement.checks.find((c) => c.id === id); return a.better === b.t.better && a.worse === b.t.worse && eq(a.md, id === 'care' ? b.t.median : b.t.median) && eq(a.p, b.t.p) && a.ok === b.ok })
  check('5 Verdict', `Iteration ${n} vs ${PREV[n]}: the rule recomputed independently`, same && mj.improved === bv.judgement.improved, `${bv.judgement.verdict}; goal ${mj.checks.goal.better}/${mj.checks.goal.worse} p ${mj.checks.goal.p}, felt ${mj.checks.uplift.better}/${mj.checks.uplift.worse} p ${mj.checks.uplift.p}, flips md ${mj.checks.flip.md}, pauses md ${mj.checks.care.md}`)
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
// power check: the validity clause (each check must see r = 0.5 in ≥ 50% at 100 seeds) and the adoption criterion
check('5 Verdict', 'power: file present and read by the board', !!B.power.POWER && JSON.stringify(B.power.POWER) === JSON.stringify(POWER), Object.keys(POWER).join(', '))

/* ------------------------------------------------------------ 2 pairing and fairness */
const STATIC = (p) => JSON.stringify({ id: p.id, name: p.name, age: p.age, job: p.job, flip: p.flip, traits: p.traits, sources: p.sources, consent: p.consent, badState: p.badState, plan: p.plan?.key, maxMin: p.maxMin, voice: p.voice?.line })
for (const n of [2, 3, 4]) {
  const a = IT[PREV[n]].personas.map(STATIC), b = IT[n].personas.map(STATIC)
  const diff = a.map((x, i) => (x === b[i] ? null : IT[n].personas[i].id)).filter(Boolean)
  check('2 Pairing', `Iteration ${n} vs ${PREV[n]}: same 10 people (identity, traits, sources, plan, voice)`, !diff.length, diff.join(', ') || 'identical')
}
check('2 Pairing', 'Iteration 4 vs 3: same life events per person (A-life)', eq(IT[3].iteration.life, IT[4].iteration.life), 'iteration.life compared')
// 4th's control arm = 3rd's product: as our rules are (nothing reads the lead) every measure 3rd's second arm has must match
{
  const keys = ['flip', 'care', 'drop', 'played', 'insightsFired', 'insightsSeen', 'typedAsked', 'typedAnswered', 'checkins', 'goal', 'uplift', 'feltUplift', 'usd', 'brier']
  const bad = []
  IT[4].iteration.seeds.rows.forEach((r, i) => { const c3 = IT[3].iteration.seeds.rows[i].asIs.second; for (const k of keys) if (!eq(r.asIs.first[k], c3[k], 0.0011)) bad.push(`${r.seed} ${k} ${r.asIs.first[k]} vs ${c3[k]}`) })
  check('2 Pairing', 'Iteration 4 control (as our rules are) = Iteration 3 per seed on 14 measures', !bad.length, bad.slice(0, 6).join('; ') || '20 seeds × 14 measures equal')
  const asIsSame = IT[4].iteration.seeds.rows.every((r) => keys.every((k) => eq(r.asIs.first[k], r.asIs.second[k], 0.0011)))
  check('2 Pairing', 'Iteration 4 as our rules are: control = change on every seed (nothing reads the lead: null check)', asIsSame, 'asIs first vs second')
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
  check('8 Records', 'Iteration 4th Changes: attempt 1 pool 5 to 71 per stage, 152 distinct; attempt 2 shortlist of 7', a1 && Math.min(...sizes) === 5 && Math.max(...sizes) === 71 && a1.distinct === 152 && IT[4].iteration.pool.shortlist === 7, `${Math.min(...sizes)}–${Math.max(...sizes)}, ${a1?.distinct}, shortlist ${IT[4].iteration.pool.shortlist}`)
  const j3 = myJudge(IT[3].iteration.seeds.rows.map((r) => r[IT[3].iteration.defaultReality ?? 'asIs']))
  const flipsMore = IT[3].iteration.seeds.rows.filter((r) => r.asIs.second.flip > r.asIs.first.flip).length
  const careFewer = IT[3].iteration.seeds.rows.filter((r) => r.asIs.second.care < r.asIs.first.care).length
  // J423 (natural turns, all four iterations regenerated): felt 10 / 10 → 12 / 6; the rest unchanged.
  check('8 Records', 'HANDOFF §4.8: 3rd vs 2nd goal 8 / 12, felt 12 / 6, StateFlips more in 12, pauses fewer in 13', j3.checks.goal.better === 8 && j3.checks.goal.worse === 12 && j3.checks.uplift.better === 12 && j3.checks.uplift.worse === 6 && flipsMore === 12 && careFewer === 13, `goal ${j3.checks.goal.better}/${j3.checks.goal.worse}, felt ${j3.checks.uplift.better}/${j3.checks.uplift.worse}, flips more ${flipsMore}, pauses fewer ${careFewer}`)
  const j4 = myJudge(IT[4].iteration.seeds.rows.map((r) => r.assumed))
  // J423: goal 10 / 10 → 9 / 11, felt 9 / 11 → 8 / 11, and the verdict Not better → Worse (more safety pauses in 12 of 20).
  check('8 Records', 'HANDOFF §4.8: 4th vs 3rd under A-resp goal 9 / 11, felt 8 / 11, Worse', j4.checks.goal.better === 9 && j4.checks.goal.worse === 11 && j4.checks.uplift.better === 8 && j4.checks.uplift.worse === 11 && B.verdict.iterationVerdict(IT[4].iteration).judgement.verdict === 'worse', `goal ${j4.checks.goal.better}/${j4.checks.goal.worse}, felt ${j4.checks.uplift.better}/${j4.checks.uplift.worse}`)
  const pw = B.power.powerAt(20)
  // J423: 19 → 20 of 20 blocks (+0.25 found 97.8% → 98.2%).
  check('8 Records', 'HANDOFF §4.8 power: at 20 seeds +0.25 found 98% (20 of 20 blocks), null better 0%', Math.round(pw.target * 100) === 98 && pw.blocks.improved === 20 && pw.nullImproved === 0, `target ${pw.target}, blocks ${pw.blocks.improved}/${pw.blocks.of}, null better ${pw.nullImproved}, worse ${pw.nullWorse}`)
}

// "What we learnt" names the run's own baseline and assumption (it once carried Iteration 2nd's wording onto 3rd and 4th)
for (const n of [2, 3, 4]) {
  const f = B.seriesB.findingsB(IT[n]).findings.map((x) => `${x.short} ${x.line}`).join(' ')
  const run = IT[n].iteration, prevLabel = `Iteration ${['', '1st', '2nd', '3rd'][PREV[n]]}`
  const wrongAssumption = run.assumption.id !== 'A-card' && /A-card/.test(f)
  check('8 Records', `Iteration ${n}: “What we learnt” names its own baseline (${prevLabel}) and assumption (${run.assumption.id})`, f.includes(prevLabel) && !wrongAssumption, f.slice(0, 160))
}

/* ------------------------------------------------------------ 6 text: safety and labels */
{
  const bad = [], weeklyNoLabel = []
  let aiTexts = 0
  for (const n of [1, 2, 3, 4]) for (const p of IT[n].personas) for (const c of p.chapters) for (const e of c.log) {
    const texts = [e.text, ...(e.card?.lines ?? []), e.card?.title ?? '']
    for (const t of texts) { if (!t) continue; aiTexts++; if (B.rules.labelsMedicalCondition(t)) bad.push(`it${n} ${p.id} ch${c.n}: ${t.slice(0, 80)}`) }
    if (e.card?.kind === 'weekly' && !/Example readings/i.test(e.card.label ?? '')) weeklyNoLabel.push(`it${n} ${p.id} ch${c.n}`)
  }
  check('6 Text', `No diagnosis words in ${aiTexts} AI texts and card lines (4 iterations)`, !bad.length, bad.slice(0, 5).join(' | ') || 'none')
  check('6 Text', 'Every weekly data card carries “Example readings”', !weeklyNoLabel.length, weeklyNoLabel.join(', ') || 'all labelled')
  const notPaused = []
  for (const n of [1, 2, 3, 4]) for (const p of IT[n].personas) if (p.end.outcome === 'care') { const last = p.chapters.at(-1); if (last.n !== p.end.ch || last.steer?.change !== 'referral') notPaused.push(`it${n} ${p.id}`) }
  check('6 Text', 'Every safety referral pauses the plan (referral is the last chapter)', !notPaused.length, notPaused.join(', ') || 'all')
}

/* ------------------------------------------------------------ 7 feature needs */
{
  const r = B.needs.featureNeeds(IT[4])
  const words = new Set(B.needs.personaMessages(IT[4]).map((m) => m.text))
  const q = r.needs.flatMap((x) => x.quotes)
  const notes = IT[4].personas.reduce((n, p) => n + p.chapters.reduce((k, c) => k + c.log.filter((e) => e.ui === 'rating' && e.reply?.t?.includes(' · ')).length, 0), 0)
  check('7 Feature needs', 'reads every persona word: typed answers, unprompted messages and check-in notes', B.needs.personaMessages(IT[4]).filter((x) => x.e.ui === 'rating').length === notes, `${notes} check-in notes`)
  check('7 Feature needs', `${q.length} quotes are verbatim persona lines of the run`, q.every((x) => words.has(x.text)), q.map((x) => x.text.slice(0, 30)).join(' | '))
  const codeBad = []
  for (const def of B.needs.NEED_DEFS) for (const c of def.code) { const p = resolve(root, c.path); if (!existsSync(p)) { codeBad.push(`${def.id}: ${c.path} missing`); continue } const s = readFileSync(p, 'utf8'); if (c.has && !s.includes(c.has)) codeBad.push(`${def.id}: lacks ${c.has}`); if (c.lacks && s.toLowerCase().includes(c.lacks.toLowerCase())) codeBad.push(`${def.id}: has ${c.lacks}`) }
  check('7 Feature needs', 'every status reference holds in the code', !codeBad.length, codeBad.join('; ') || `${B.needs.NEED_DEFS.reduce((s, x) => s + x.code.length, 0)} references`)
  const pri = r.needs.every((x) => x.priority === Math.round(100 * (x.people.length / 10) * (x.severity / 3) * { high: 1, medium: 0.6, low: 0.3 }[x.confidence]))
  check('7 Feature needs', 'priority = round(100 × reach × severity ÷ 3 × confidence) for every need', pri, r.needs.map((x) => `${x.id} ${x.priority}`).join(', '))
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
