#!/usr/bin/env node
/**
 * Weekly delivery report (9–10 Dec 2026) → PDF, for the business owner.
 *
 *   node scripts/report/build-weekly-delivery.mjs [--png DIR]
 *
 * Same approach as build-akp-2-1-report.mjs: one HTML document of A4 pages,
 * Mulish embedded, printed with Playwright's chromium. Figures come from
 * weekly-delivery-data.json, which is computed from the data modules
 * (brainReadiness, simulationQuality, aiSpeedQuality, productGoals, …) by a
 * temporary vitest extractor; never type a figure in here. Screenshots are
 * the fresh captures in docs/reports/weekly-2026-12-10/ (admin at 1280px,
 * app at 402px, framed as a phone here).
 */
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { INK, INK2, INK3, LINE, SOFT, GOLD } from './charts.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../..')
const D = JSON.parse(readFileSync(resolve(here, 'weekly-delivery-data.json'), 'utf8'))
const SHOTS = resolve(root, 'docs/reports/weekly-2026-12-10')
const OUT_PDF = resolve(root, 'docs/reports/2026-12-10-weekly-delivery.pdf')
const OUT_HTML = resolve(process.env.TMPDIR ?? '/tmp', 'weekly-delivery.html')
const font = readFileSync(resolve(root, 'public/fonts/mulish-variable.woff2')).toString('base64')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const pct = (x) => `${Math.round(x * 100)}%`
// Embedded as JPEG (ImageMagick), which the PDF keeps as is; WebP would be
// re-encoded losslessly by the printer and the PDF would triple in size.
const img = (name) => `data:image/jpeg;base64,${execFileSync('convert', [`${SHOTS}/${name}.webp`, '-resize', '1400x>', '-quality', '80', 'jpeg:-'], { maxBuffer: 64e6 }).toString('base64')}`

/** A desktop screenshot with a caption. */
const shot = (name, caption, crop = 0) =>
  `<figure class="shot"><div class="frame" ${crop ? `style="max-height:${crop}px"` : ''}><img src="${img(name)}"/></div><figcaption>${caption}</figcaption></figure>`
/** A 402px app screenshot inside a phone frame. */
const phone = (name, caption) => `<figure class="phone"><div class="bezel"><img src="${img(name)}"/></div><figcaption>${caption}</figcaption></figure>`

const ITEMS = [
  {
    n: 1, title: 'Iterate AKP with red-team roasting', hours: 3,
    outcome: `AKP readiness ${D.akp} (target ${D.akpTarget}); 14 red-team findings, each with a fix`,
    promised: 'Stress-test the AKP structure with a red team and iterate it, so the AI brain builds from a smaller, cleaner core.',
    delivered: [
      `AKP 3.0: every AKP kept, sorted into core, extended and dormant tiers; the chapter builder now chooses from the core only.`,
      `A red team of six roles (AI engineer, wellness and clinical, product, data, business and marketing, a skeptical investor) found 14 issues; each has a fix on the page.`,
      `"What is better than before" compares 2.1 and 3.0 like for like: naming errors, orphans and duplicates are now 0; ids are frozen.`,
      `AKP readiness for the backend team is ${D.akp} of 100: a JSON export and schema exist, and the orphans are mapped or retired.`,
      'Your concerns are cards, each marked Fixed or Partly, with what changed.',
    ],
    shots: [['akp3-hero', 'AKP 3.0 — the hero: tiers, backend readiness, StateFlips buildable from the core.'], ['akp3-concerns', 'Your concerns and what 3.0 changes, after the like-for-like comparison.']],
    path: 'Admin → Knowledge → AKP 3.0',
  },
  {
    n: 2, title: 'Update UI (v7 → v8 Wrapped cards → v9 simplicity)', hours: 4,
    outcome: `v9 shows ${Math.abs(D.v9Change)}% fewer words than v8 (${D.v9.before} → ${D.v9.after})`,
    promised: 'Carry the v7 app forward into a simpler, more consumer-like experience.',
    delivered: [
      'v8: a collectible card deck in the Wrapped style, styled as Aurelia (espresso and gold, phase chips), with the stacked "For you" swipe deck.',
      'v9: onboarding in three questions, no coins, one Progress view, sharing only from the journey story.',
      `Words on the main screens measured in the browser at phone size: ${D.v9.before} in v8, ${D.v9.after} in v9 (${D.v9Change}%).`,
      'Both versions sit behind the design picker on staging; production is unchanged.',
    ],
    phones: [['v8-deck', 'v8 — the "For you" card deck.'], ['v9-create', 'v9 — Create.'], ['v9-onboarding', 'v9 — onboarding, step 1 of 3.']],
    shots: [['v9-words', 'Words on screen, v8 → v9, per screen.', 330]],
    path: 'App (staging) → design picker v8 / v9; Admin → Reports → v9 before / after',
  },
  {
    n: 3, title: 'Forecast roadmap', hours: 3,
    outcome: 'Roadmap v3: four phases with gates, worst-case branches and an Aurelia Pro lane',
    promised: 'Forecast the path from prototype to market, with time, cost and the risks.',
    delivered: [
      'Four phases from 14 Dec 2026 (Foundation, Closed pilot, Soft launch, Scale), each ending in a go / no-go gate with KPIs.',
      'A worst-case branch at every gate (backend late, suppliers, safety, retention, channels, funding, no pay), with trigger and contingency.',
      'Aurelia Pro, the corporate wellness track, planned as its own lane with Pro gates 0–3.',
      'Every duration and cost is a range; the backend phase still rests on your 200-hour figure until the Backend API Plan v2 is read.',
    ],
    shots: [['roadmap-timeline', 'Timeline: phases, gates, branches and the Aurelia Pro lane.'], ['roadmap-phases', 'Phases view: four phases, four gates.', 300]],
    path: 'Admin → Overview → Roadmap',
  },
  {
    n: 4, title: 'Iterate UI based on the AI brain', hours: 8,
    outcome: `Progress, chat and the feature list now read the AI brain; ${D.appFeatures} features reviewed`,
    promised: 'Let the AI brain drive what the app shows and what we build next.',
    delivered: [
      'v9 Progress: shift tiles, a chapter bar chart with the forecast to the goal, and a bottom sheet per chapter, all read from the model and labelled Example.',
      'Proactive chat: Aurelia speaks first from the connected data sources, or asks to connect one.',
      `Feature review v2: ${D.appFeatures} app features walked through by ${D.agents.toLocaleString('en-US')} simulated people; the top ${D.top.length} start with "${D.top[0]}".`,
      `What's next: ${D.nextFeatures} feature specs in Now / Next / Later, from our data and a competitor scan.`,
    ],
    phones: [['v9-shifts', 'v9 Progress — your shifts and chapter bars.'], ['v9-sheet', 'v9 — the chapter bottom sheet.'], ['v9-chat', 'Proactive chat — Aurelia speaks first.']],
    shots: [['feature-review', 'Feature review v2 — what each feature could move (simulated).', 380]],
    path: "Admin → Overview → Feature review / What's next; App (staging, v9) → Progress",
  },
  {
    n: 5, title: 'Wired to metric targets', hours: 2,
    outcome: `North Star target ${D.northStar.target} vs ${D.northStar.now} now (simulated); ${D.goalsAt} of ${D.goals} goals at target`,
    promised: 'Tie every version and feature to a metric target.',
    delivered: [
      `One North Star, "${D.northStar.label}": ${D.northStar.target} per 1,000 sign-ups = back after a week × feels better. Simulated now: ${D.northStar.now} (${pct(D.d7)} × ${pct(D.felt)}).`,
      `A metric tree of ${D.goals} goals in seven groups, one source of targets used by every page.`,
      "What's next carries a feature improvement report: each feature against its goal.",
      'Predictions: a forecast range and the chance of each target per roadmap phase, and the features ranked by how much they raise it.',
    ],
    shots: [['goals-northstar', 'Product goals — the North Star and its formula.', 315], ['predictions', 'Predictions — each function over the roadmap.', 315]],
    path: 'Admin → Overview → Product goals / Predictions',
  },
  {
    n: 6, title: 'Wellness simulator', hours: 6,
    outcome: `A session generated in ${D.fast.p50}–${Math.round(D.fast.p95)}s at $${D.fast.cost.toFixed(2)} (simulated, fast preset)`,
    promised: 'Your castle of lego blocks: pick a person, see what Aurelia builds, and judge it.',
    delivered: [
      'Criteria → AKPs → chapter plan: a person (or one of the 1,000 personas) leads to StateFlips, the AKPs used and a day-by-day plan.',
      'Media and a sound script per chapter: practice, voice, music, ambience and image on a timeline, with a reference sound and a .txt export.',
      `Champions: the AKP that wins each StateFlip slot carries a badge (${D.champions} slots across ${D.flipsWithChampion} StateFlips).`,
      'Repetition: the dose of practice (spaced revisits, deloads, belts), with a training calendar.',
      `Speed: fast preset ${D.fast.p50}s median, ${D.fast.p95}s at the 95th percentile, first audio in ${D.fast.firstAudio}s, $${D.fast.cost.toFixed(2)} a session; target ${D.targetSeconds[0]}–${D.targetSeconds[1]}s.`,
    ],
    shots: [['sim-akps', 'Criteria and the AKPs Aurelia would use, champion badge included.', 315], ['sim-media', 'The media and sound script timeline per chapter.', 315]],
    path: 'Admin → Wellness model → Wellness simulator (Repetition: → Chapters)',
  },
  {
    n: 7, title: 'Dashboard', hours: 1,
    outcome: `Thinking ${D.thinking} / production ${D.real} / simulation quality ${D.quality}`,
    promised: 'One page that says how ready the AI brain is.',
    delivered: [
      `Three headline numbers that share no part: model thinking readiness ${D.thinking}, production readiness ${D.real}, simulation quality ${D.quality} (target ${D.qualityTarget}).`,
      `AKP readiness ${D.akp}: ten engineering checks for the backend team, and the one lever left (chapter plans).`,
      'A goals strip under the numbers: the North Star and the key goals with their status.',
    ],
    shots: [['dashboard', 'Dashboard — three headline numbers and the goals strip.', 315], ['dashboard-akp', 'AKP readiness — checks and what to do next.', 300]],
    path: 'Admin → Overview → Dashboard',
  },
]
const totalHours = ITEMS.reduce((t, x) => t + x.hours, 0)

const pages = []
const page = (html, cls = '') => pages.push({ html, cls })

/* Cover */
page(`
<div class="kicker">Aurelia · delivery report</div>
<h1 class="cover-title">Weekly delivery — 9–10 Dec 2026</h1>
<p class="cover-sub">The ${ITEMS.length} items promised this week (${totalHours} hours), what was delivered, where to see each on staging, and the decisions we need from you.</p>
<div class="cover-stats">
  <div><b>${ITEMS.length} / ${ITEMS.length}</b><span>items done</span></div>
  <div><b>${totalHours}h</b><span>promised</span></div>
  <div><b>${D.akp}</b><span>AKP readiness</span></div>
  <div><b>${D.thinking} / ${D.real}</b><span>thinking / production</span></div>
</div>
<div class="cover-foot"><span>Prepared for the business owner</span><span>All figures simulated unless stated</span></div>`, 'cover')

/* Summary */
page(`
<div class="kicker">One-page summary</div>
<h1>All ${ITEMS.length} items done, ${totalHours} hours</h1>
<p class="lede">Every figure is read from the app's own models on 10 Dec. They are simulated: no real users, suppliers or backend exist yet.</p>
<table class="sum"><thead><tr><th>#</th><th>Item</th><th>Hours</th><th>Status</th><th>Outcome</th></tr></thead><tbody>
${ITEMS.map((x) => `<tr><td>${x.n}</td><td><b>${esc(x.title)}</b></td><td>${x.hours}h</td><td><span class="done">Done</span></td><td>${esc(x.outcome)}</td></tr>`).join('')}
<tr class="tot"><td></td><td><b>Total</b></td><td><b>${totalHours}h</b></td><td></td><td></td></tr>
</tbody></table>
<div class="tiles">
  <div class="tile"><div class="big">${D.akp}</div><div class="lab">AKP readiness</div><div class="sub">target ${D.akpTarget}</div></div>
  <div class="tile"><div class="big">${D.thinking} · ${D.real} · ${D.quality}</div><div class="lab">Thinking · production · simulation quality</div><div class="sub">three numbers, no shared part</div></div>
  <div class="tile"><div class="big">${D.northStar.now} → ${D.northStar.target}</div><div class="lab">North Star, now vs target</div><div class="sub">per 1,000 sign-ups, simulated</div></div>
  <div class="tile"><div class="big">${D.v9Change}%</div><div class="lab">Words, v9 vs v8</div><div class="sub">${D.v9.before} → ${D.v9.after}</div></div>
  <div class="tile"><div class="big">${D.fast.p50}–${Math.round(D.fast.p95)}s</div><div class="lab">Session generated</div><div class="sub">$${D.fast.cost.toFixed(2)} each, simulated</div></div>
  <div class="tile"><div class="big">${D.champions}</div><div class="lab">Champion slots</div><div class="sub">across ${D.flipsWithChampion} StateFlips</div></div>
</div>`)

/* One page per item */
for (const x of ITEMS) {
  const phones = x.phones ? `<div class="phones">${x.phones.map(([n, c]) => phone(n, c)).join('')}</div>` : ''
  page(`
<div class="ph"><div class="kicker">Item ${x.n} of ${ITEMS.length} · ${x.hours}h · <span class="done">Done</span></div><h1>${esc(x.title)}</h1></div>
<div class="two">
  <div><h2>Promised</h2><p class="body">${esc(x.promised)}</p></div>
  <div><h2>Where to see it</h2><p class="body path">${esc(x.path)}</p></div>
</div>
<h2>Delivered</h2>
<ul class="points">${x.delivered.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
${phones}
${(x.shots ?? []).map(([n, c, crop]) => shot(n, c, crop ?? (x.phones ? 300 : 318))).join('')}`)
}

/* Bonus */
const BONUS = [
  ['AI speed and quality', `A latency and quality budget per session: the fast preset makes one in ${D.fast.p50}s median at $${D.fast.cost.toFixed(2)}, with fallbacks and a cache plan.`],
  ['Champions', `An AKP tournament: ${D.champions} slot champions from ${D.championAkps} distinct AKPs, every StateFlip covered; shown as a badge in the simulator.`],
  ['Repetition', 'The chapter repetition model: dose, spaced revisits, deloads, belts, minimum dose and streak tolerance.'],
  ['Proactive chat', 'Aurelia opens the chat with what it noticed in the connected data sources, and something to play.'],
  ['Aurelia Pro', 'Corporate wellness as a planned track on the roadmap, with its own gates and B2B goals.'],
  ['Admin typography and menu', 'A denser type scale with tabular figures, and a two-level menu with an icon per page.'],
  ['Check-in bug fix', 'The daily check-in now appears after the first message, not over the first screen.'],
]
page(`
<div class="kicker">Beyond the plan</div>
<h1>Bonus delivered</h1>
<table class="sum"><tbody>${BONUS.map(([a, b]) => `<tr><td style="width:150px"><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>
${shot('repetition', 'Repetition: the dose of practice, with the training calendar.', 330)}
<div class="callout"><b>An honest note.</b> All numbers in this report are simulated or computed from models. Production readiness stays at <b>${D.real}</b> until a backend, connected suppliers and a pilot with real people exist. A simulated "very disappointed" of ${pct(D.ellis)} is not evidence.</div>`)

/* Decisions */
const DECISIONS = [
  ['Funnel targets and the 10 metrics', 'Confirm the targets, what "pays" means, and when "very disappointed" is asked.'],
  ['Aurelia Pro', 'Go or no-go, and the pricing.'],
  ['Repetition as the live plan', 'Make the repetition model the plan the app runs, instead of one chapter after another.'],
  ['Backend API Plan v2', 'Please send the PDF itself; only screenshots have reached us, so the roadmap uses your 200-hour figure.'],
  ['Backend and pilot start', 'The start date for the backend build and for the pilot.'],
]
page(`
<div class="kicker">Your turn</div>
<h1>Decisions we need from you</h1>
<p class="lede">A short reply in chat is enough for each.</p>
<table class="sum dec"><thead><tr><th>#</th><th>Decision</th><th>What we need</th></tr></thead><tbody>
${DECISIONS.map((d, i) => `<tr><td>${i + 1}</td><td><b>${esc(d[0])}</b></td><td>${esc(d[1])}</td></tr>`).join('')}
</tbody></table>`)

const total = pages.length
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>Weekly Delivery Report</title><style>
@font-face { font-family: 'Mulish'; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 200 1000; }
@page { size: A4; margin: 0; }
:root { --ink: ${INK}; --ink2: ${INK2}; --ink3: ${INK3}; --line: ${LINE}; --soft: ${SOFT}; --gold: ${GOLD}; --esp: #3C2405; }
* { box-sizing: border-box; }
html, body { margin: 0; background: #E9E6E1; }
body { font-family: 'Mulish', sans-serif; color: var(--ink); font-size: 10px; line-height: 1.45; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 297mm; padding: 14mm 13.5mm 17mm; position: relative; overflow: hidden; background: #fff; margin: 0 auto 8mm; break-after: page; }
@media print { body { background: #fff; } .page { margin: 0; } }
.page:last-child { break-after: auto; }
.foot { position: absolute; left: 13.5mm; right: 13.5mm; bottom: 8mm; display: flex; justify-content: space-between; font-size: 8px; color: var(--ink3); border-top: 1px solid var(--line); padding-top: 5px; }
.kicker { font-size: 8.5px; letter-spacing: .12em; text-transform: uppercase; font-weight: 800; color: var(--gold); }
h1 { font-size: 20px; line-height: 1.2; margin: 3px 0 8px; font-weight: 800; }
h2 { font-size: 11px; margin: 10px 0 4px; font-weight: 800; }
.lede { font-size: 10.5px; color: var(--ink2); margin: 0 0 8px; }
p.body { margin: 0; color: var(--ink2); }
.path { font-weight: 700; color: var(--ink); }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
ul.points { margin: 2px 0 8px; padding-left: 16px; }
ul.points li { margin-bottom: 4px; color: var(--ink2); }
.done { display: inline-block; padding: 1px 7px; border-radius: 99px; background: #DDF3E8; color: #1D6B45; font-weight: 800; font-size: 8.5px; letter-spacing: 0; text-transform: none; }
table.sum { width: 100%; border-collapse: collapse; margin: 6px 0 12px; }
table.sum th { text-align: left; font-size: 8.5px; text-transform: uppercase; letter-spacing: .06em; color: var(--ink3); border-bottom: 1.5px solid var(--ink); padding: 4px 6px; }
table.sum td { border-bottom: 1px solid var(--line); padding: 6px; vertical-align: top; }
table.sum tr.tot td { border-bottom: none; }
table.dec td:first-child { width: 20px; color: var(--gold); font-weight: 800; }
.tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.tile { border: 1px solid var(--line); border-top: 3px solid var(--gold); border-radius: 8px; padding: 9px 11px; }
.tile .big { font-size: 18px; font-weight: 800; }
.tile .lab { font-size: 9px; font-weight: 700; color: var(--ink2); }
.tile .sub { font-size: 8.5px; color: var(--ink3); }
figure { margin: 8px 0 0; }
figcaption { font-size: 8.5px; color: var(--ink3); margin-top: 4px; }
.shot .frame { border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
.shot img { width: 100%; display: block; }
.phones { display: flex; gap: 14px; justify-content: center; }
.phone { width: 150px; text-align: center; }
.phone .bezel { background: #1a1209; border-radius: 22px; padding: 6px; box-shadow: 0 2px 6px rgba(0,0,0,.18); }
.phone img { width: 100%; display: block; border-radius: 17px; max-height: 300px; object-fit: cover; object-position: top; }
.callout { margin-top: 12px; border-left: 3px solid var(--gold); background: #FFFBEB; padding: 9px 12px; border-radius: 0 8px 8px 0; }
.page.cover { background: linear-gradient(160deg, #241503 0%, #3C2405 58%, #574E42 100%); color: #fff; padding: 40mm 20mm; }
.cover .kicker { color: #FFD242; }
.cover-title { font-size: 34px; line-height: 1.15; margin: 10px 0 14px; }
.cover-sub { font-size: 13px; line-height: 1.55; color: #E4E1DC; max-width: 520px; }
.cover-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 60px; }
.cover-stats div { border-top: 2px solid #FFD242; padding-top: 8px; }
.cover-stats b { display: block; font-size: 22px; }
.cover-stats span { font-size: 9px; color: #CBC4B8; text-transform: uppercase; letter-spacing: .08em; }
.cover-foot { position: absolute; left: 20mm; right: 20mm; bottom: 16mm; display: flex; justify-content: space-between; font-size: 9px; color: #CBC4B8; border-top: 1px solid rgba(255,255,255,.2); padding-top: 8px; }
</style></head><body>
${pages.map((p, i) => `<section class="page ${p.cls}">${p.html}${p.cls === 'cover' ? '' : `<div class="foot"><span><b>Aurelia</b> · Weekly delivery, 9–10 Dec 2026</span><span>${i + 1} / ${total}</span></div>`}</section>`).join('\n')}
</body></html>`
writeFileSync(OUT_HTML, html)

let chromium
try { ({ chromium } = await import('playwright')) } catch { ({ chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')) }
const browser = await chromium.launch()
const pg = await browser.newPage({ viewport: { width: 794, height: 1123 } })
await pg.goto('file://' + OUT_HTML)
await pg.evaluate(() => document.fonts.ready)
const issues = await pg.evaluate(() => {
  const out = []
  document.querySelectorAll('.page').forEach((p, i) => {
    const limit = p.getBoundingClientRect().bottom - 60
    p.querySelectorAll('figure, table, ul, .callout, .tiles').forEach((el) => { if (el.getBoundingClientRect().bottom > limit) out.push(`page ${i + 1}: ${el.tagName.toLowerCase()} runs into the footer`) })
  })
  return out
})
if (issues.length) console.log('Layout warnings:\n' + issues.join('\n'))
mkdirSync(dirname(OUT_PDF), { recursive: true })
await pg.pdf({ path: OUT_PDF, format: 'A4', printBackground: true, preferCSSPageSize: true })
console.log(`PDF: ${OUT_PDF.replace(root + '/', '')} (${total} pages, ${(statSync(OUT_PDF).size / 1e6).toFixed(1)} MB)`)
await browser.close()
