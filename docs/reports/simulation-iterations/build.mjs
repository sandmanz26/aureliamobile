// The business owner's PDF report of Simulation iterations 1st to 8th (J445), version 2: built ONLY from the simulation
// library's one export, src/admin/data/simulation/seriesB-report.json (the product owner: one data source for the board,
// the progress summary and the PDF, so they cannot disagree). Every number on a page is a value of that file, formatted;
// src/admin/data/simulation/library.test.ts rebuilds this HTML from the export and checks every printed number.
// English: its reader is the business owner. Each row is compared with its own baseline on the same seeds.
//   node docs/reports/simulation-iterations/build.mjs          writes report.html and renders the PDF (playwright)
//   node docs/reports/simulation-iterations/build.mjs --html   writes report.html only
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(here, '../../..')
export const PDF = 'aurelia-simulation-iterations-1-8-v2.pdf'

/* ---------- formatting: the only ways a number is printed (numbersOf mirrors them) ---------- */
const fx = (x, d) => Math.abs(x).toFixed(d)
const usd = (x) => `$${fx(x, 2)}`
const pc = (x) => (x === null || x === undefined ? '–' : `${x < 10 ? fx(x, 1) : fx(x, 0)}%`)
const sgn = (x, d) => `${x > 0 ? '+' : x < 0 ? '−' : '±'}${fx(x, d)}`
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Every string a number of the export may be printed as (the test's whitelist), plus page numbers and the date. */
export function numbersOf(report) {
  const out = new Set()
  const add = (x) => {
    if (typeof x !== 'number' || !Number.isFinite(x)) return
    for (let d = 0; d <= 3; d++) out.add(fx(x, d))
    out.add(String(Math.abs(x)))
    if (Number.isInteger(x)) out.add(Math.abs(x).toLocaleString('en-US'))
  }
  const walk = (x) => { if (typeof x === 'number') add(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk) }
  walk(report)
  for (let i = 1; i <= 12; i++) out.add(String(i))
  for (const s of ['2026', '20', '1–8', '10']) out.add(s)
  return out
}

/* ---------- pieces ---------- */
const VERDICT = { better: ['Better', 'p-better'], same: ['Same', 'p-same'], 'not-better': ['Not better', 'p-not'], worse: ['Worse', 'p-not'], mixed: ['Mixed', 'p-same'] }
const pill = (v, extra = '') => (v ? `<span class="pill ${VERDICT[v][1]}">${VERDICT[v][0]}${extra}</span>` : '<span class="pill p-base">Start</span>')
const arrow = (p, up = true, d = 2) => {
  if (!p) return '–'
  const good = p.mark === 'up', bad = p.mark === 'down'
  const cls = good ? 'up' : bad ? 'down' : 'eq'
  const sym = good || bad ? ((p.delta > 0) === up ? (good ? '▲' : '▼') : good ? '▼' : '▲') : '='
  return `<span class="${cls}">${sym}</span> ${fx(p.prev, d)} → ${fx(p.now, d)}`
}
const KEPT = new Set(['1', '3', '5b', '7a1', '8a1'])
const foot = (n) => `<div class="foot"><span>Simulated · 10 fictional people · not real users · numbers from seriesB-report.json</span><span>${n}</span></div>`
const ok = (b) => (b ? '<span class="up">✓</span>' : '<span class="eq">–</span>')

export function buildHtml(R) {
  const run = (k) => R.runs.find((x) => x.key === k)
  const steps = R.runs.filter((r) => r.step)
  const r8 = run('8a1'), r5b = run('5b'), r4 = run('4')
  const m8 = r8.step.points.mood, d5 = r5b.step.points.drop
  const css = readFileSync(resolve(here, 'report.css'), 'utf8')
  let page = 0
  const P = (body, cls = '') => `<section class="page${cls ? ` ${cls}` : ''}">\n${body}\n  ${foot(++page)}\n</section>\n`

  const cover = P(`  <div class="eyebrow">Aurelia · Simulation Board · Series B · 20 Dec 2026 · version 2</div>
  <div style="display:flex;flex-direction:column;gap:5mm;margin-top:6mm">
    <h1>Simulation iterations 1–8:<br>what improved, and why</h1>
    <div class="bar-gold"></div>
    <p class="sub">10 made-up people chat with the AI coach, chapter by chapter. Simulated, not real users.</p>
  </div>
  <div class="grid3" style="margin-top:auto">
    <div class="card cream"><div class="icon">↑</div><h3>People keep going</h3><div class="big">${fx(d5.prev, 2)} → ${fx(d5.now, 2)}</div><p>people of 10 who stop, 5th·2<br>(fewer in ${d5.better} of ${d5.n} runs)</p></div>
    <div class="card cream"><div class="icon">☺</div><h3>Mood moves up</h3><div class="big">${sgn(m8.delta, 2)}</div><p>mood per person in the 8th<br>(${fx(m8.prev, 2)} → ${fx(m8.now, 2)}, better in ${m8.better} of ${m8.n} runs)</p></div>
    <div class="card cream"><div class="icon">$</div><h3>Cost per StateFlip</h3><div class="big">${usd(r8.step.owner.now.perFlip)}</div><p>today in the simulation<br>target ${usd(R.costReport.planPerFlip)}: the next big job</p></div>
  </div>`)

  const how = P(`  <div><div class="eyebrow">Before the numbers</div><h2>How to read this report</h2></div>
  <div class="grid3">
    <div class="card"><div class="icon">⇄</div><h3>Each step vs the one before</h3><p>Every iteration is compared with its own baseline, on the same simulated lives. Look at the <b>change</b>, not the raw number.</p></div>
    <div class="card"><div class="icon">✓</div><h3>Only winners are kept</h3><p>A step that does not help is dropped. The next step builds on the best product so far.</p></div>
    <div class="card"><div class="icon">⚑</div><h3>"Better" must repeat</h3><p>From the 7th on, a win must hold again on fresh runs before it counts.</p></div>
  </div>
  <div class="card cream" style="flex-direction:row;gap:8mm;align-items:center"><div class="icon" style="flex:none">?</div><p style="font-size:12pt"><b style="color:var(--ink)">What counts as better:</b> mood or retention clearly up, the other not worse, and safety never worse. Cost is shown, never used to judge.</p></div>
  <div class="legend"><span><span class="pill p-better">Better</span> clearly improved</span><span><span class="pill p-same">Same</span> no change</span><span><span class="pill p-not">Not better</span> no clear gain</span><span><span class="dot"></span>kept</span><span><span class="dot o"></span>dropped</span></div>`)

  const NEW = { 1: 'Start: coach + data sources', 2: 'Insights as cards', 3: 'Real life, varied replies, Insight agent', 4: 'Many more practices', 5: 'Way back after missed days', 6: 'Known life event kept in view', '5b': '+ One chapter a day, pace', '7a1': 'Coach keeps what works', '8a1': 'Starts from people like you' }
  const of = (n, p) => `${n} · ${pc(p)}`
  const covRow = (r) => {
    const c = r.coverage
    const world = `${c.seeds.reality === 'assumed' ? 'A-resp' : 'Basic'}${c.seeds.sensitivity ? ' + A-cohort' : ''} · ${c.seeds.confirmation ? `${c.seeds.discovery}+${c.seeds.confirmation}` : c.seeds.discovery || 1}`
    return `      <tr><td class="n">${r.short}</td><td>${c.personas.n}</td><td>${of(c.needs.goals, c.needs.pctGoals)}</td><td>${of(c.needs.cells, c.needs.pctCells)}</td><td>${of(c.needs.stateflips, c.needs.pctStateflips)}</td>`
      + `<td>${c.akps.inRun > 100 ? `<b>${of(c.akps.inRun, c.akps.pctInRun)}</b>` : of(c.akps.inRun, c.akps.pctInRun)} <span class="s2">used ${c.akps.used} · led ${c.akps.leadingWellness}</span></td>`
      + `<td>${c.coach.on}</td><td>${of(c.sources.used, c.sources.pctRegistry)}</td><td>${c.life.tested ? c.life.events : '–'}</td><td>${world}</td><td>${NEW[r.key]}</td></tr>`
  }
  const c8 = r8.coverage
  const covered = P(`  <div><div class="eyebrow">What each iteration covered</div><h2>What was in the simulation</h2></div>
  <table class="cov">
    <thead><tr><th>Step</th><th>People</th><th>Needs<br>(of ${c8.needs.goalsOf})</th><th>Need × severity<br>(of ${c8.needs.cellsOf})</th><th>StateFlips<br>(of ${R.catalogue.stateflips})</th><th>Practices (AKP)<br>(of ${R.catalogue.wellness.toLocaleString('en-US')})</th><th>Coach<br>(of ${R.coachModules})</th><th>Data sources<br>(of ${R.catalogue.sources})</th><th>Life events</th><th>World · runs</th><th>New in this step</th></tr></thead>
    <tbody>
${R.runs.map(covRow).join('\n')}
    </tbody>
  </table>
  <p class="note">Practices: named in the run, of the admin catalogue's ${R.catalogue.wellness.toLocaleString('en-US')} wellness strategies (${R.catalogue.all.toLocaleString('en-US')} AKPs in all); used in a chapter; led a played chapter. Need × severity: mild, moderate, severe. For context only, the business owner's figures, not ours: his prototype ${R.context.prototype.toLocaleString('en-US')} AKPs, about ${R.context.talkedOf.toLocaleString('en-US')} talked of; ${R.context.fromWorkbooks} of ours came from his workbooks, ${R.context.reviewed} reviewed yet.</p>
  <div class="grid3" style="grid-template-columns:repeat(4,1fr);gap:5mm">
    <div class="card cream"><h3>Not covered yet</h3><p>Foggy head (${c8.needs.missing.length} of ${c8.needs.goalsOf} needs) · ${c8.needs.stateflipsMissing} StateFlips · ${c8.akps.notInRun.toLocaleString('en-US')} practices</p></div>
    <div class="card cream"><h3>Data sources used</h3><p>Google Calendar, Todoist, Apple Health, Health Connect. Not yet: ${c8.sources.notYet} more, incl. Garmin, Fitbit, Oura, Whoop</p></div>
    <div class="card cream"><h3>Same in every step</h3><p>All ${c8.actions.of} coach actions are in every plan (${c8.actions.reached} reached someone in the 8th)</p></div>
    <div class="card cream"><h3>Read it as</h3><p>Coverage was kept the same on purpose, so each step tests one change. Wider coverage comes next.</p></div>
  </div>
`, 'tight')
  const chain = [['1', 'Coach with data sources (watch, calendar, to-dos)'], ['3', 'Real life added: sick kids, deadlines, travel. Kept as the more realistic world'], ['5b', 'A way back after missed days + one chapter a day'], ['7a1', 'Coach keeps the practice that works for you'], ['8a1', 'Coach starts from what helped people like you. <b>Best so far</b>']]
  const dropped = [['2', 'Insights shown as cards'], ['4', `${r4.coverage.akps.offeredWellness} practices to pick from`], ['5', 'Way back only. Folded into 5th·2'], ['6', 'Remembering a known life event']]
  const good = (r) => (r.why.readings.confirmation?.verdict === 'better' ? ' ✓' : '')
  const path = P(`  <div><div class="eyebrow">The path</div><h2>The product that was kept, step by step</h2></div>
  <div class="chain">
${chain.map(([k, d], i) => `    ${i ? '<div class="arrow">→</div>\n    ' : ''}<div class="step${k === '8a1' ? ' best' : ''}"><div class="t">${run(k).short}</div><span style="align-self:flex-start">${pill(run(k).step?.verdict, run(k).step ? good(run(k)) : '')}</span><div class="d">${d}</div></div>`).join('\n')}
  </div>
  <div><div class="eyebrow" style="margin-bottom:3mm">Tried and dropped</div><div class="drops">
${dropped.map(([k, d]) => `    <div class="step"><div class="t">${run(k).short}</div><span style="align-self:flex-start">${pill(run(k).step.verdict)}</span><div class="d">${d}</div></div>`).join('\n')}
  </div></div>`)

  const numbers = P(`  <div><div class="eyebrow">The numbers</div><h2>What each step changed</h2></div>
  <table>
    <thead><tr><th>Step</th><th>Verdict</th><th>Mood per person</th><th>Chapters played</th><th>Reach StateFlip</th><th>Stop</th><th>Cost per StateFlip</th></tr></thead>
    <tbody>
${steps.map((r) => { const p = r.step.points, o = r.step.owner; const cu = o.now.perFlip < o.prev.perFlip; return `      <tr class="${KEPT.has(r.key) ? 'kept' : 'drop'}"><td class="n">${r.short}</td><td>${pill(r.step.verdict, good(r))}</td><td>${arrow(p.mood)}</td><td>${arrow(p.played, true, 0)}</td><td>${arrow(p.flip, true, 1)}</td><td>${arrow(p.drop, false, 1)}</td><td><span class="${o.paired.perFlip.p < 0.05 ? (cu ? 'up' : 'down') : 'eq'}">${cu ? '▼' : '▲'}</span> ${usd(o.prev.perFlip)} → ${usd(o.now.perFlip)}</td></tr>` }).join('\n')}
    </tbody>
  </table>
  <div class="legend"><span><span class="up">green</span> = clearly better for people or cost</span><span><span class="down">red</span> = clearly worse</span><span><span class="eq">=</span> no clear change</span><span>Per run of 10 people · each row vs its own baseline, same runs</span></div>`)

  const hBar = (m) => {
    if (m.ceiling === null) return `<td colspan="2" class="eq">${m.now === null ? 'not read here' : 'not measurable yet'}</td>`
    const w = Math.max(2, Math.min(100, m.reachedPct ?? 0))
    const val = (x) => (m.id === 'costFlip' ? usd(x) : fx(x, 2))
    return `<td><div class="hb"><div style="width:${w}%"></div></div><span class="s">${val(m.now)} of ${m.lowerIsBetter ? 'floor' : 'ceiling'} ${val(m.ceiling)}</span></td><td class="n">${(m.remainingPct ?? 0) <= 0.05 ? '0%' : pc(m.remainingPct)} left</td>`
  }
  const head = R.runs.filter((r) => !r.headroom.baseline)
  const headroom = P(`  <div><div class="eyebrow">Headroom</div><h2>How far each step is from the simulation's ceiling</h2></div>
  <table class="head">
    <thead><tr><th>Step</th><th>Mood per person</th><th></th><th>Practice fit</th><th></th><th>Cost per StateFlip</th><th></th></tr></thead>
    <tbody>
${head.map((r) => { const g = (id) => r.headroom.metrics.find((x) => x.id === id); return `      <tr><td class="n">${r.short}</td>${hBar(g('mood'))}${hBar(g('fit'))}${hBar(g('costFlip'))}</tr>` }).join('\n')}
    </tbody>
  </table>
  <div class="card cream"><p style="font-size:11pt"><b style="color:var(--ink)">The simulation's ceiling, set by its own assumptions; not the product's real limit.</b> Mood and fit: a coach that always picks each person's truly best practice, on the same runs. Up to the 6th the world's rules let no coach choice move mood, so the ceiling is where the run is. Retention: not measurable yet. Cost: a floor at the fewest chapters to a StateFlip. When headroom is near 0, the next lesson needs the real pilot.</p></div>`)

  const why = P(`  <div><div class="eyebrow">Why</div><h2>One line per step, computed from the run</h2></div>
  <table class="why"><tbody>
${steps.map((r) => `      <tr><td class="what">${r.short} ${pill(r.step.verdict)}</td><td>${esc(r.why.sentence)}</td></tr>`).join('\n')}
  </tbody></table>`)

  const maxD = Math.max(...steps.map((r) => Math.abs(r.step.points.mood.delta)))
  const bars = steps.map((r, i) => { const d = r.step.points.mood.delta, h = Math.max(2, (Math.abs(d) / maxD) * 100), x = 52 + i * 58, fill = r.step.points.mood.mark === 'up' ? '#f2b705' : r.step.points.mood.mark === 'down' ? '#c2452d' : '#8a7d70'; return `<rect x="${x}" y="${d >= 0 ? 160 - h : 160}" width="40" height="${h}" fill="${fill}"/><text x="${x + 20}" y="${d >= 0 ? 182 : 182 + h}">${r.short}</text><text x="${x + 20}" y="${d >= 0 ? 152 - h : 152}" font-weight="800" fill="#2b1d14">${sgn(d, 2)}</text>` }).join('')
  const cost = r8.step.owner.now.perFlip, tgt = R.costReport.planPerFlip
  const glance = P(`  <div><div class="eyebrow">At a glance</div><h2>Mood, staying and cost</h2></div>
  <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:9mm;align-items:start">
    <div class="card"><h3>Change in mood per person, each step</h3>
      <svg viewBox="0 0 520 300" width="100%"><line x1="40" y1="160" x2="510" y2="160" stroke="#2b1d14" stroke-width="1.2"/><g font-size="12" fill="#6b5a4c" text-anchor="middle">${bars}</g></svg></div>
    <div style="display:flex;flex-direction:column;gap:7mm">
      <div class="card"><h3>People who stop (of 10)</h3>
        <svg viewBox="0 0 360 110" width="100%"><g font-size="12" fill="#6b5a4c"><text x="0" y="30">Before</text><rect x="70" y="16" width="${(d5.prev / d5.prev) * 212}" height="20" rx="6" fill="#ece4d9"/><text x="290" y="31" font-weight="800" fill="#2b1d14">${fx(d5.prev, 2)}</text><text x="0" y="72">5th·2</text><rect x="70" y="58" width="${(d5.now / d5.prev) * 212}" height="20" rx="6" fill="#2f8a4c"/><text x="${80 + (d5.now / d5.prev) * 212}" y="73" font-weight="800" fill="#2b1d14">${fx(d5.now, 2)}</text></g><text x="0" y="104" font-size="11" fill="#9a8a7c">A way back + one chapter a day</text></svg></div>
      <div class="card"><h3>Cost per StateFlip vs target</h3>
        <svg viewBox="0 0 360 120" width="100%"><g font-size="12" fill="#6b5a4c"><text x="0" y="30">Today (8th)</text><rect x="90" y="16" width="200" height="20" rx="6" fill="#ff881b"/><text x="298" y="31" font-weight="800" fill="#2b1d14">${usd(cost)}</text><text x="0" y="72">Target</text><rect x="90" y="58" width="${(tgt / cost) * 200}" height="20" rx="6" fill="#2f8a4c"/><text x="${98 + (tgt / cost) * 200}" y="73" font-weight="800" fill="#2b1d14">${usd(tgt)}</text></g><text x="0" y="110" font-size="11" fill="#9a8a7c">Chat turns not priced yet, so today is a floor.</text></svg></div>
    </div>
  </div>`)

  const s8 = r8.why.readings.safety
  const takeaways = P(`  <div><div class="eyebrow">What it means</div><h2>Four things to remember</h2></div>
  <div class="grid3" style="grid-template-columns:repeat(4,1fr)">
    <div class="card"><div class="icon">1</div><h3>Every kept step improved</h3><p>Steps that did not help were dropped, not shipped.</p></div>
    <div class="card"><div class="icon">2</div><h3>A dip is not a step back</h3><p>3rd made life harder on purpose. 4th was a failed test, dropped.</p></div>
    <div class="card"><div class="icon">3</div><h3>Safety never got worse</h3><p>Safety pauses per 100 chapters: ${fx(s8.before, 1)} → ${fx(s8.now, 1)} in the 8th.</p></div>
    <div class="card"><div class="icon">4</div><h3>The pilot must confirm</h3><p>Mood gains assume people respond to practices differently. Only real check-ins can prove it.</p></div>
  </div>
  <div class="card cream"><h3>Next</h3><p style="font-size:12pt">Lower the cost per StateFlip toward ${usd(tgt)} · change only the coach's thinking, no new screens · every iteration from a config in the simulation library.</p></div>`)

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Simulation iterations 1–8</title>
<style>
${css}</style>
</head>
<body>
${cover}${how}${covered}${path}${numbers}${headroom}${why}${glance}${takeaways}</body>
</html>
`
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const R = JSON.parse(readFileSync(resolve(ROOT, 'src/admin/data/simulation/seriesB-report.json'), 'utf8'))
  writeFileSync(resolve(here, 'report.html'), buildHtml(R))
  console.log('wrote report.html')
  if (!process.argv.includes('--html')) {
    const playwright = '/opt/node22/lib/node_modules/playwright/index.mjs' // a variable, so a test that imports this file does not need it (CI has no such path)
    const { chromium } = await import(/* @vite-ignore */ playwright)
    const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
    const p = await b.newPage({ viewport: { width: 1123, height: 794 } })
    await p.goto(`file://${resolve(here, 'report.html')}`)
    await p.evaluate(() => document.fonts.ready)
    await p.pdf({ path: resolve(here, PDF), width: '297mm', height: '210mm', printBackground: true })
    const out = process.argv.find((a) => a.startsWith('--pages='))?.slice(8)
    if (out) { const pages = await p.$$('section.page'); for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: `${out}/p${i + 1}.png` }) }
    console.log('pages', (await p.$$('section.page')).length, 'font', await p.evaluate(() => document.fonts.check('16px Mulish')))
    await b.close()
  }
}
