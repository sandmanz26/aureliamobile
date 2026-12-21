// J422 audit, check 1c: the page shows exactly the numbers the board's functions compute from the JSON.
// Needs a running dev server: node page-probe.mjs <url> <site-lock value>. Read-only; prints the mismatches.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
const [url, lock, pwPath = '/opt/node22/lib/node_modules/playwright/index.mjs', exe = '/opt/pw-browsers/chromium'] = process.argv.slice(2)
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../../../..')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const Vals = await server.ssrLoadModule('/src/admin/data/simulation/iterationValues.ts')
const Ver = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
const Needs = await server.ssrLoadModule('/src/admin/data/simulation/featureNeeds.ts')
const Reg = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const Trend = await server.ssrLoadModule('/src/admin/data/simulation/trend.ts')
const Owner = await server.ssrLoadModule('/src/admin/data/simulation/ownerMetrics.ts')
const Prog = await server.ssrLoadModule('/src/admin/data/simulation/progressSummary.ts')
const OM = await server.ssrLoadModule('/src/admin/data/simulation/ownerMetrics.ts')
await server.close()
const { librarySnapshot, loadTs } = await import('../lib/snapshot.mjs')
// The export as the library builds it from the run files now (the page must show exactly this).
const LIB = JSON.parse(JSON.stringify(librarySnapshot(await loadTs())))
const files = { 'series-b-iteration-1': 1, 'series-b-iteration-2': 2, 'series-b-iteration-3': 3, 'series-b-iteration-4': 4, 'series-b-iteration-5': 5, 'series-b-iteration-6': 6, 'series-b-iteration-5b': '5b', 'series-b-iteration-7a1': '7a1', 'series-b-iteration-8a1': '8a1' }
const { chromium } = await import(pwPath)
const b = await chromium.launch({ executablePath: exe })
const page = await b.newPage({ viewport: { width: 1440, height: 900 } })
// J444 (speed): every read below runs after the page has rendered (an explicit 30 s wait for its last group); an attribute a
// run does not have (a post-hoc line, a confirmation) is read as null after 2 s instead of 30 s each (the probe took ~20 min).
page.setDefaultTimeout(2000)
await page.addInitScript((l) => { localStorage.setItem('aurelia.site.unlocked', l); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) }, lock)
let n = 0
const bad = []
const cmp = (what, a, b) => { n++; if (a !== b) bad.push(`${what}: page “${a}” vs data “${b}”`) }
for (const [id, k] of Object.entries(files)) {
  const d = JSON.parse(readFileSync(resolve(root, `src/admin/data/simulation/seriesB-iteration${k}.json`), 'utf8'))
  const it = Reg.ITERATIONS.find((x) => x.id === id)
  await page.goto(`${url}/admin/simulation?it=${id}&tab=results`)
  await page.waitForSelector('[data-sim-group="caveats"]', { timeout: 30000 }); await page.waitForTimeout(800)
  const shown = await page.$$eval('[data-sim-value]', (xs) => xs.map((x) => [x.getAttribute('data-sim-value'), x.querySelector('p.text-\\[26px\\]')?.textContent ?? null]))
  for (const [vid, text] of shown) { if (!it.values.includes(vid)) continue; const r = Vals.valueById(vid).read(d); cmp(`${id} ${vid}`, text, r ? r.value : null) }
  if (d.iteration && !it.changes.baseline) {
    const v = Ver.iterationVerdict(d.iteration)
    cmp(`${id} verdict`, await page.getAttribute('[data-sim-iteration-verdict]', 'data-sim-iteration-verdict'), v.judgement.verdict)
    for (const g of v.groups) {
      const t = await page.textContent(`[data-sim-iteration-verdict-group="${g.id}"] [data-sim-chip-count]`)
      const h = g.headline
      cmp(`${id} chip ${g.id}`, t?.trim(), `· ${h.short} ${g.mark === 'down' ? h.t.worse : h.t.better}/${h.t.n} seeds`)
    }
  }
  // J434: the post-hoc rule v3 line (for information, not the verdict) on 5th and 6th only.
  if (d.iteration && !it.changes.baseline) {
    const ph = Ver.iterationVerdict(d.iteration).postHocV3
    cmp(`${id} post-hoc rule v3`, await page.getAttribute('[data-sim-posthoc-v3]', 'data-sim-posthoc-v3').catch(() => null), ph ? ph.verdict : null)
    // J438: the post-hoc rule v3.1 line (the rate guard) on 5th and 6th only; the 5th's attempt 2 is judged by it and
    // shows the pauses counted beside the rate.
    const ph31 = Ver.iterationVerdict(d.iteration).postHocV31
    cmp(`${id} post-hoc rule v3.1`, await page.getAttribute('[data-sim-posthoc-v31]', 'data-sim-posthoc-v31').catch(() => null), ph31 ? ph31.verdict : null)
    if (d.iteration.rule?.careGuard === 'rate') {
      const ps = d.iteration.seeds.rows.map((r) => r[d.iteration.defaultReality ?? 'asIs'])
      const c1 = ps.reduce((a, x) => a + x.first.care, 0), c2 = ps.reduce((a, x) => a + x.second.care, 0)
      cmp(`${id} pauses counted beside the rate`, await page.getAttribute('[data-sim-care-count]', 'data-sim-care-count').catch(() => null), `${c1}-${c2}`)
    }
    // J439: an attempt of the 7th shows its confirmation on fresh seeds and whether it is good (Better on both).
    cmp(`${id} confirmation`, await page.getAttribute('[data-sim-confirmation]', 'data-sim-confirmation').catch(() => null), d.iteration.confirmation ? d.iteration.confirmation.verdict : null)
    cmp(`${id} good`, await page.getAttribute('[data-sim-good]', 'data-sim-good').catch(() => null), d.iteration.confirmation ? (d.iteration.good.good ? 'yes' : 'no') : null)
    // J440: an attempt with a registered assumption shows it at zero (the sensitivity reading), never judged.
    cmp(`${id} sensitivity`, await page.getAttribute('[data-sim-sensitivity]', 'data-sim-sensitivity').catch(() => null), d.iteration.sensitivity ? d.iteration.sensitivity.verdict : null)
  }
  // J433: the header trend's verdict pill, dot marks and the selected step's changes, from this run's own file.
  if (d.iteration && !it.changes.baseline) {
    const s = Trend.trendStep(id, d.iteration.n, d.iteration)
    cmp(`${id} trend verdict`, await page.getAttribute(`[data-sim-trend-step="${k}"]`, 'data-verdict'), Ver.iterationVerdict(d.iteration).judgement.verdict)
    for (const m of Trend.TREND_METRICS) {
      cmp(`${id} trend mark ${m.id}`, await page.getAttribute(`[data-sim-trend-dot="${m.id}:${k}"]`, 'data-mark'), s.points[m.id].mark)
      cmp(`${id} trend delta ${m.id}`, (await page.textContent(`[data-sim-trend-delta="${m.id}"]`))?.trim(), Trend.fmtDelta(m, s.points[m.id].delta))
    }
  }
  // J447: the kept product path (trend.ts keptPath) and the Formula & variables drawer reading this run's manifest
  // (manifests/<key>.json, rebuilt by the library and checked against the file).
  cmp(`${id} trend kept path`, await page.getAttribute('[data-sim-trend-path]', 'data-sim-trend-path'), Trend.keptPath().map((x) => x.replace(/^.*-/, '')).join(','))
  {
    const man = JSON.parse(readFileSync(resolve(root, `docs/simulation/board/series-b/manifests/${k}.json`), 'utf8'))
    await page.click('[data-sim-formula-open]')
    await page.waitForSelector(`[data-sim-formula="${k}"]`, { timeout: 15000 })
    cmp(`${id} formula rule`, await page.getAttribute('[data-sim-formula-rule]', 'data-sim-formula-rule').catch(() => null), man.rule.thresholds ? man.rule.id : null)
    cmp(`${id} formula metrics`, String((await page.$$('[data-sim-formula-metric]')).length), String(man.metrics.length))
    cmp(`${id} formula coach`, (await page.$$eval('[data-sim-formula-coach]', (xs) => xs.map((x) => x.getAttribute('data-sim-formula-coach')))).join(','), man.variables.coach.map((c) => c.id).join(','))
    await page.keyboard.press('Escape')
    await page.waitForSelector('[data-sim-formula]', { state: 'detached', timeout: 5000 })
  }
  // J444: Why, Coverage and Headroom on Results show the one export (seriesB-report.json), checked against the export
  // rebuilt here from the run files by the library itself (lib/snapshot.mjs), not against the page's own module.
  {
    const rep = LIB.runs.find((x) => x.id === id)
    cmp(`${id} why sentence`, (await page.textContent('[data-sim-why-sentence]').catch(() => null))?.trim(), rep.why.sentence)
    cmp(`${id} coverage personas`, (await page.textContent('[data-sim-coverage="personas"] p.text-\\[22px\\]').catch(() => null))?.trim(), `${rep.coverage.personas.n}/${rep.coverage.personas.of}`)
    cmp(`${id} coverage coach`, (await page.textContent('[data-sim-coverage="coach"] p.text-\\[22px\\]').catch(() => null))?.trim(), `${rep.coverage.coach.on}/${rep.coverage.coach.of}`)
    cmp(`${id} coverage sources`, (await page.textContent('[data-sim-coverage="sources"] p.text-\\[22px\\]').catch(() => null))?.trim(), `${rep.coverage.sources.used}/${rep.coverage.sources.registry}`)
    const chips = await page.$$eval('[data-sim-coach]', (xs) => xs.map((x) => `${x.getAttribute('data-sim-coach')}:${x.getAttribute('data-state')}`))
    cmp(`${id} coverage coach chips`, chips.join(','), rep.coverage.coach.rows.map((c) => `${c.id}:${!c.on ? 'off' : c.fired > 0 ? 'fired' : 'silent'}`).join(','))
    const hr = await page.$$eval('[data-sim-headroom]', (xs) => xs.map((x) => `${x.getAttribute('data-sim-headroom')}:${x.getAttribute('data-remaining')}`))
    cmp(`${id} headroom`, hr.join(','), rep.headroom.baseline ? '' : rep.headroom.metrics.map((m) => `${m.id}:${m.remainingPct ?? ''}`).join(','))
  }
  if (it.modules.includes('featureNeeds')) {
    const r = Needs.featureNeeds(d)
    const cards = await page.$$eval('[data-sim-need]', (xs) => xs.map((x) => [x.getAttribute('data-sim-need'), x.querySelector('[data-sim-need-priority]')?.getAttribute('data-sim-need-priority')]))
    cmp(`${id} needs order`, cards.map((c) => c.join(':')).join(','), r.needs.map((x) => `${x.id}:${x.priority}`).join(','))
  }
}
await page.goto(`${url}/admin/simulation?tab=math`); await page.waitForSelector('[data-sim-power-row]', { timeout: 30000 })
const POWER = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-power.json'), 'utf8'))
const rows = await page.$$eval('[data-sim-power-row]', (xs) => xs.map((x) => [x.getAttribute('data-sim-power-row'), [...x.querySelectorAll('td')].slice(1).map((td) => td.textContent.match(/[<>]?\d+(\.\d+)?%/)?.[0] ?? '')]))
const shownNs = await page.$$eval('[aria-label="How often the rule says better, by seeds"] thead th', (xs) => xs.map((x) => parseInt(x.textContent)).filter((x) => !Number.isNaN(x)))
for (const [k, cells] of rows) shownNs.forEach((N, i) => {
  const x = POWER.corrected[String(N)][k].improved, t = cells[i] ?? ''
  const v = Number(t.replace(/[<>%]/g, ''))
  // independent rule: within half a point, and never 0% / 100% unless exact
  const ok = /^[<>]/.test(t) ? (t.startsWith('<') ? x > 0 && x < 0.01 : x < 1 && x > 0.99) : Math.abs(v - x * 100) <= 0.5 && !((v === 0 && x > 0) || (v === 100 && x < 1))
  n++; if (!ok) bad.push(`power ${k} @${N}: page “${t}” vs ${x}`)
})
// J434: rule v3's power table on Loop & math, against its file.
{
  const P3 = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-power3.json'), 'utf8'))
  const rows3 = await page.$$eval('[data-sim-power3-row]', (xs) => xs.map((x) => [x.getAttribute('data-sim-power3-row'), [...x.querySelectorAll('td')].slice(1).map((td) => td.textContent.match(/[<>]?\d+(\.\d+)?%/)?.[0] ?? '')]))
  const ns3 = await page.$$eval('[aria-label="How often rule version 3 says better, by seeds"] thead th', (xs) => xs.map((x) => parseInt(x.textContent)).filter((x) => !Number.isNaN(x)))
  cmp('rule v3 power rows', rows3.map((r) => r[0]).join(','), Object.keys(P3.arms).join(','))
  cmp('rule v3 adopted', await page.textContent('[data-sim-v3-adopted]'), String(P3.adopted))
  for (const [k, cells] of rows3) ns3.forEach((N, i) => {
    const x = P3.corrected[String(N)][k].improved, t = cells[i] ?? ''
    const v = Number(t.replace(/[<>%]/g, ''))
    const ok = /^[<>]/.test(t) ? (t.startsWith('<') ? x > 0 && x < 0.01 : x < 1 && x > 0.99) : Math.abs(v - x * 100) <= 0.5 && !((v === 0 && x > 0) || (v === 100 && x < 1))
    n++; if (!ok) bad.push(`power3 ${k} @${N}: page “${t}” vs ${x}`)
  })
}
// J437: the header's Progress summary button and its sheet, against the runs (not the sheet's own module).
{
  const runs = Object.fromEntries(Object.values(files).map((k) => [k, JSON.parse(readFileSync(resolve(root, `src/admin/data/simulation/seriesB-iteration${k}.json`), 'utf8'))]))
  await page.goto(`${url}/admin/simulation`); await page.waitForSelector('[data-sim-summary-button]', { timeout: 30000 })
  cmp('summary button label', (await page.textContent('[data-sim-summary-button]'))?.trim(), 'Progress summary')
  await page.click('[data-sim-summary-button]')
  await page.waitForSelector('[role="dialog"] [data-sim-summary-need]', { timeout: 30000 })
  cmp('summary url', new URL(page.url()).searchParams.get('summary'), '1')
  const rows = await page.$$eval('[data-sim-summary-row]', (xs) => xs.map((x) => [x.getAttribute('data-sim-summary-row'), x.getAttribute('data-verdict'), x.querySelector('[data-sim-summary-posthoc]')?.getAttribute('data-sim-summary-posthoc') ?? null, x.querySelector('[data-sim-summary-delta="mood"]')?.textContent ?? null, x.querySelector('[data-sim-summary-delta="played"]')?.textContent ?? null]))
  cmp('summary rows', rows.map((r) => r[0]).join(','), Object.values(files).join(','))
  const mood = Trend.TREND_METRICS.find((m) => m.id === 'mood'), played = Trend.TREND_METRICS.find((m) => m.id === 'played')
  for (const [k, verdict, ph, mt, pt] of rows) {
    const run = runs[k].iteration
    const it = Reg.ITERATIONS.find((x) => x.id === `series-b-iteration-${k}`)
    if (it.changes.baseline || !run) { cmp(`summary ${k} baseline`, verdict, 'baseline'); continue }
    const v = Ver.iterationVerdict(run), s = Trend.trendStep(it.id, run.n, run)
    cmp(`summary ${k} verdict`, verdict, v.judgement.verdict)
    cmp(`summary ${k} post hoc`, ph, v.postHocV3 ? v.postHocV3.verdict : null)
    cmp(`summary ${k} mood change`, mt?.includes(Trend.fmtDelta(mood, s.points.mood.delta)), true)
    cmp(`summary ${k} retention change`, pt?.includes(Trend.fmtDelta(played, s.points.played.delta)), true)
    // J440 (O84): a step whose verdict reads A-resp says so in its row (with an ⓘ).
    cmp(`summary ${k} under A-resp`, await page.$(`[data-sim-summary-row="${k}"] [data-sim-summary-aresp]`).then((x) => !!x), s.reality === 'assumed')
  }
  // J444: each row's coverage line and Why, from the export.
  for (const r of LIB.runs) {
    cmp(`summary ${r.key} coverage line`, await page.$(`[data-sim-summary-coverage="${r.key}"]`).then((x) => !!x), true)
    if (!r.why.baseline) cmp(`summary ${r.key} why`, (await page.textContent(`[data-sim-summary-why="${r.key}"]`))?.trim(), r.why.sentence)
  }
  const latest = Reg.ITERATIONS[0], dl = runs[latest.id.match(/(\d+(?:b|a\d+)?)$/)[1]]
  const top = Needs.toBuild(Needs.featureNeeds(dl).needs)
  const want = top.slice(0, Math.min(5, Needs.onTop(top.map((x) => Needs.levelOf(x.priority))))).map((x) => x.id).join(',')
  cmp('summary needs', (await page.$$eval('[data-sim-summary-need]', (xs) => xs.map((x) => x.getAttribute('data-sim-summary-need')))).join(','), want)
  cmp('summary UI notes held', (await page.textContent('[data-sim-summary-held]'))?.trim(), 'Held as notes')
  cmp('summary next', await page.getAttribute('[data-sim-summary-next]', 'data-sim-summary-next'), 'not-planned')
  // J447: wait for the sheet to leave (a fixed 200 ms raced a loaded dev server) rather than a fixed pause.
  await page.keyboard.press('Escape'); await page.waitForSelector('[role="dialog"]', { state: 'detached', timeout: 5000 }).catch(() => {})
  cmp('summary Escape closes', await page.$('[role="dialog"]').then((x) => !!x), false)
  cmp('summary focus returns', await page.evaluate(() => document.activeElement?.hasAttribute('data-sim-summary-button') ?? false), true)
  await page.goto(`${url}/admin/simulation?summary=1`)
  cmp('summary opens from the URL', await page.waitForSelector('[role="dialog"][aria-modal="true"]', { timeout: 30000 }).then(() => true, () => false), true)
}
// J441: the business owner's metrics on Results (every registered iteration, from its own run) and the cost ticker,
// against ownerMetrics.ts on the raw run files; and the Progress summary's block. A new iteration is covered once registered.
{
  const keyOf = (id) => id.match(/(\d+(?:b|a\d+)?)$/)[1]
  const stage = (s) => (s ? `Stage ${s} of 3` : 'Never')
  for (const it of Reg.ITERATIONS) {
    const d = JSON.parse(readFileSync(resolve(root, `src/admin/data/simulation/seriesB-iteration${keyOf(it.id)}.json`), 'utf8'))
    const arm = d.iteration ? Owner.ownerBlock(d.iteration).now : Trend.TREND.steps.find((s) => s.baseline === it.id)?.owner.prev
    if (!arm) continue
    await page.goto(`${url}/admin/simulation?it=${it.id}&tab=results`)
    await page.waitForSelector('[data-sim-owner-metrics]', { timeout: 60000 })
    const v = async (k) => (await page.textContent(`[data-sim-owner-value="${k}"]`))?.trim()
    cmp(`${it.id} owner cost a chapter`, await v('chapter'), Owner.money(arm.perChapter))
    cmp(`${it.id} owner cost a StateFlip`, await v('flip'), Owner.money(arm.perFlip))
    cmp(`${it.id} owner profit`, await v('profit'), Owner.money(arm.profit))
    cmp(`${it.id} owner when`, await v('when'), stage(arm.stage))
    cmp(`${it.id} owner middle person`, (await page.textContent('[data-sim-owner-middle] b'))?.trim(), arm.middle === null ? '–' : String(arm.middle))
    cmp(`${it.id} owner report`, (await page.textContent('[data-sim-owner-report="flip"]'))?.includes(Owner.money(Owner.reportCost().perFlip.today)), true)
  }
  const d = JSON.parse(readFileSync(resolve(root, `src/admin/data/simulation/seriesB-iteration${keyOf(Reg.ITERATIONS[0].id)}.json`), 'utf8'))
  const t = Owner.costTicker(d, d.personas[0])
  await page.goto(`${url}/admin/simulation?tab=simulation`); await page.waitForSelector('[data-sim-ticker]', { timeout: 60000 })
  await page.click('[aria-label="Pause log"]').catch(() => {})
  for (let i = 0; i < 4; i++) await page.click('[data-sim-log-step="next"]')
  await page.waitForTimeout(900)
  const ch = Number(await page.getAttribute('[data-sim-ticker]', 'data-sim-ticker'))
  cmp('ticker steps a chapter at a time', ch, 5)
  cmp('ticker all ten so far', (await page.textContent('[data-sim-ticker-all]'))?.trim(), Owner.money(t.points[ch - 1].all))
  cmp('ticker this chapter', (await page.textContent('[data-sim-ticker-chapter]'))?.trim(), `+${Owner.money(t.chapterCost.get(ch))}`)
  await page.goto(`${url}/admin/simulation?summary=1`); await page.waitForSelector('[data-sim-summary-owner]', { timeout: 60000 })
  const ids = await page.$$eval('[data-sim-summary-owner-row]', (xs) => xs.map((x) => x.getAttribute('data-sim-summary-owner-row')))
  cmp('summary owner rows', ids.join(','), Prog.ownerRows().map((r) => r.id).join(','))
  cmp('summary owner covers every iteration', ids.length, Reg.ITERATIONS.length)
}
// J457: an app-exploration run (?app=app-dry): the label, and each person's app sessions on the phone are the sample's.
{
  const sample = JSON.parse(readFileSync(resolve(root, 'src/sim/app/samples/app-dry.json'), 'utf8'))
  await page.goto(`${url}/admin/simulation?tab=simulation&app=app-dry`); await page.waitForSelector('[data-merged-replay]', { timeout: 60000 })
  cmp('app run label', await page.getAttribute('[data-app-run]', 'data-app-run'), 'app-dry')
  const text = await page.textContent('[data-merged-replay]')
  cmp('app run: Maya’s app sessions', /(\d+) app sessions/.exec(text)?.[1], String(sample.persons.maya.sessions.length))
  await page.goto(`${url}/admin/simulation?tab=simulation`); await page.waitForSelector('[data-sim-frame]', { timeout: 60000 })
  cmp('chat-only run: no merged replay', await page.$('[data-merged-replay]'), null)
}
await b.close()
console.log(`${n - bad.length} of ${n} page numbers match the data`)
for (const x of bad) console.log('MISMATCH', x)
process.exit(bad.length ? 1 : 0)
