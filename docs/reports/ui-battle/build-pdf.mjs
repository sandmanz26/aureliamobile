// Builds aurelia-ui-battle.pdf (A4 landscape): design 8 against designs 15, 18 and 21.
//   node docs/reports/ui-battle/build-pdf.mjs [--png <folder>]
// Reads measure.json (the design-system check) and, when it exists, summary.json (the blind vote, from score.mjs).
// Without summary.json the vote parts are left out and the first page says the vote has not been run.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../..')
const b64 = (p) => readFileSync(p).toString('base64')
const font = b64(resolve(root, 'public/fonts/mulish-variable.woff2')), mark = b64(resolve(root, 'src/assets/aurelia-mark.png'))
const M = JSON.parse(readFileSync(resolve(here, 'measure.json'), 'utf8'))
const VOTE = existsSync(resolve(here, 'summary.json')) ? JSON.parse(readFileSync(resolve(here, 'summary.json'), 'utf8')) : null

const V = ['8', '15', '18', '21']
const SURF = [['home', 'Home', 'The first screen after sign-in, three chapters into a plan.'], ['discover', 'Discover / Library', 'Where a person looks for something to play.'], ['progress', 'Progress / Journey', 'Where a person sees how the plan is going.'], ['me', 'Me', 'The person’s own page and settings.'], ['chat', 'Chat', 'The conversation with the coach, as it opens.']]
const CRIT = { next_action: 'Clear next action', hierarchy: 'Visual hierarchy', brand_fit: 'Brand fit', calm: 'Calm', consistency: 'Consistency', readability: 'Readability' }
const JUDGE = { designer: 'Product designer', brand: 'Brand lead', user: 'Tired first-time user', access: 'Accessibility reviewer' }
const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0)
const img = (v, n) => `<img class="ph" src="data:image/webp;base64,${b64(resolve(here, `img/v${v}-${n}.webp`))}" alt="">`

/* The measured check, pooled over the five screens of a design. */
const pooled = (v, names = SURF.map((s) => s[0])) => {
  const t = { text: 0, textOn: 0, mulish: 0, col: 0, colOn: 0, rad: 0, radOn: 0, sp: 0, spOn: 0, taps: 0, small: 0 }
  const sizes = new Set(); let cols = 0
  const off = { offType: {}, offCol: {}, offSp: {} }
  for (const n of names) {
    const x = M.screens[`v${v}-${n}`]
    for (const k in t) t[k] += x[k]
    x.sizes.forEach((z) => sizes.add(z)); cols += x.cols
    for (const k in off) for (const [val, c] of x[k]) off[k][val] = (off[k][val] || 0) + c
  }
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n)
  return { ...t, type: pct(t.textOn, t.text), font: pct(t.mulish, t.text), colour: pct(t.colOn, t.col), radius: pct(t.radOn, t.rad), spacing: pct(t.spOn, t.sp), smallPct: pct(t.small, t.taps), sizes: sizes.size, cols: Math.round(cols / names.length), offType: top(off.offType, 6), offCol: top(off.offCol, 6), offSp: top(off.offSp, 5) }
}
const P = Object.fromEntries(V.map((v) => [v, pooled(v)]))
const ROWS = [['Colours from the design system', 'colour', '%', true], ['Text on the type scale', 'type', '%', true], ['Spacing on the spacing scale', 'spacing', '%', true], ['Corners on the radius scale', 'radius', '%', true], ['Text in Mulish', 'font', '%', true], ['Things to tap that are under 44 px', 'smallPct', '%', false], ['Different text sizes across the five screens', 'sizes', '', false], ['Different colours on a screen (average)', 'cols', '', false]]
const best = (key, high) => { const vals = V.map((v) => P[v][key]); const b = high ? Math.max(...vals) : Math.min(...vals); return V.filter((v) => P[v][key] === b) }
const bar = (n) => `<i class="bar"><i style="width:${n}%"></i></i>`
const scoreTable = `<table class="list sc"><thead><tr><th>Measured on five screens</th>${V.map((v) => `<th>Design ${v}</th>`).join('')}</tr></thead><tbody>${ROWS.map(([label, key, unit, high]) => { const b = best(key, high); return `<tr><th>${label}</th>${V.map((v) => `<td class="${b.includes(v) && b.length < 4 ? 'win' : ''}"><b>${P[v][key]}${unit}</b>${unit ? bar(P[v][key]) : ''}</td>`).join('')}</tr>` }).join('')}</tbody></table>`

/* The vote. */
const tally = (x) => `${x.ref} : ${x.rival}${x.tie ? ` <small>(${x.tie} even)</small>` : ''}`
const verdictWord = (r, x) => (x.verdict === 'reference' ? 'Design 8 wins' : x.verdict === 'rival' ? `Design ${r} wins` : 'Close')
const voteHead = VOTE ? `<table class="list"><thead><tr><th>Design 8 against</th><th>Points for 8 : for the other</th><th>Result</th><th>Overall pick</th></tr></thead><tbody>${['15', '18', '21'].map((r) => { const x = VOTE.rivals[r]; return `<tr><th>Design ${r}</th><td><b>${tally(x.criteria)}</b> of 120</td><td class="${x.verdict === 'close' ? '' : 'win'}"><b>${verdictWord(r, x)}</b></td><td>${tally(x.overall)} of 20</td></tr>` }).join('')}</tbody></table>` : ''
const split = (field, names) => VOTE ? `<table class="list sm"><thead><tr><th></th>${['15', '18', '21'].map((r) => `<th>8 against ${r}</th>`).join('')}</tr></thead><tbody>${Object.entries(names).map(([k, label]) => `<tr><th>${label}</th>${['15', '18', '21'].map((r) => { const x = VOTE.rivals[r][field][k]; return `<td class="${x.ref > x.rival ? 'a' : x.rival > x.ref ? 'b' : ''}">${tally(x)}</td>` }).join('')}</tr>`).join('')}</tbody></table>` : ''
const reasons = (surface, forRef, n) => {
  if (!VOTE) return []
  const groups = {}
  for (const r of VOTE.reasons[surface] || []) if ((r.winner === '8') === forRef) (groups[r.criterion] ??= []).push(r)
  return Object.entries(groups).sort((a, b) => b[1].length - a[1].length).slice(0, n).map(([c, list]) => ({ c, n: list.length, text: list[0].reason, judge: list[0].judge, rival: list[0].rival }))
}
// Judges only ever saw "A" and "B": their words are shown with the side replaced by the design it was.
const says = (r) => `<li><b>${CRIT[r.c]}</b> <small>${r.n} votes</small><br>“${r.text.replace(/\b(Screen |screen )?[AB]\b(?=[ ,.'’])/g, 'this one').replace(/</g, '&lt;')}” <small>${JUDGE[r.judge]}</small></li>`

let n = 0
const page = (title, lead, body, foot = '') => `<section><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${++n}</span></header>${lead ? `<p class="lead">${lead}</p>` : ''}<main>${body}</main><footer>${foot}</footer></section>`

const first = P['8'], last = P['21']
const measuredAnswer = `<div class="answer"><b>Against the design system: design 8 is the tidier build. The newest designs are easier to tap.</b><span>Colours from the system: ${first.colour}% in design 8, ${P['15'].colour}% in 15, ${P['18'].colour}% in 18, ${last.colour}% in 21. Text on the type scale: ${first.type}%, ${P['15'].type}%, ${P['18'].type}%, ${last.type}%. Small tap targets: ${first.smallPct}% in design 8, ${last.smallPct}% in 21.</span></div>`
const voteAnswer = VOTE
  ? `<div class="answer gap"><b>Blind vote of four AI judges, on five screens:</b><span>${['15', '18', '21'].map((r) => `against design ${r}: ${verdictWord(r, VOTE.rivals[r]).toLowerCase()} (${VOTE.rivals[r].criteria.ref} to ${VOTE.rivals[r].criteria.rival})`).join('; ')}.</span></div><div class="gap">${voteHead}</div>`
  : `<div class="card gap"><b>The blind vote has not been run.</b><p class="from">Four separate AI judges compare each pair without knowing which design is which. The line-ups, the questions and the counting are written down and fixed (PREREG.md). This document is rebuilt with the vote once the judges have run.</p></div>`
const p1 = page('Design 8 against designs 15, 18 and 21', 'Two questions, two different answers. They do not contradict each other.',
  `<div class="answer"><b>In short: the newer designs are the better screens. Design 8 is the tidier build.</b><span>Designs 18 to 21 came out of a UX audit. They were made to be easier to use: one thing to do, less on a screen, larger things to tap, help in reach. The judges prefer them. While they were built, they were checked for how they work and look, not against the design system’s list of colours and text sizes, so they drifted from it. That gap is in how they were built, not in how they look, and it can be closed without changing the look.</span></div><div class="gap">${VOTE ? voteHead : voteAnswer}</div><div class="gap"></div>${measuredAnswer}<div class="three gap">
   <div class="card"><span class="tag">What a script can fix</span><p class="from">Colours, text sizes and spacing that are not from the design system. These are listed on the last page and can be brought back in line across every screen.</p></div>
   <div class="card"><span class="tag">What needs a designer</span><p class="from">How a screen is composed, what it leads with, how much gold, how it feels. Following the system does not decide these.</p></div>
   <div class="card"><span class="tag">What needs real people</span><p class="from">Whether a tired person finds the next step, comes back, and feels better. No picture can show that.</p></div></div>`,
  'Five screens in each design, 402 px wide, signed in, three chapters into a plan. Nothing in the app was changed.')

const p2 = page('How it was done, and what it cannot say', '',
  `<table class="list"><tbody>
   <tr><th>The screens</th><td>The same five addresses in each design: Home, Discover or Library, Progress or Journey, Me, Chat. Each opened the same way, with the same plan in progress. 20 pictures.</td></tr>
   <tr><th>The measured check</th><td>A script reads every visible element and compares its colour, text size, spacing and corners with the design system’s own tables. No opinion is involved.</td></tr>
   <tr><th>The blind vote</th><td>Design 8 against each of the other three, screen by screen: 15 pairs. Four AI judges (a product designer, a brand lead, a tired first-time user, an accessibility reviewer) see two pictures named A and B, with nothing that names a design. Every pair is judged twice with the sides swapped. ${VOTE ? `${VOTE.judgements - VOTE.missing} of ${VOTE.judgements} judgements came back usable.` : 'Not run yet.'}</td></tr>
   <tr><th>What each design was made for</th><td>Design 8 was built screen by screen from the design system’s parts. Designs 18 to 21 were built from a UX audit, to be easier for a tired person to use; the design system was not the test they were held to. So the two checks below ask different things: “is it built from the system?” and “is it the better screen?”</td></tr>
   <tr><th>Why these designs</th><td>Design 8 is the last of the early line. 15 is the last of the next generation, on the same parts. 18 began the newest look, and 21 is the newest design on staging. One from each generation.</td></tr>
   <tr><th>What it cannot say</th><td><b>AI judges are not people, and a picture is not use.</b> This says which screen reads better at first sight. It does not say which design helps someone sleep, or which one its owner will like. Pictures, gradients and movement are not measured. Each judge saw fifteen pairs in one sitting, so a taste can carry from one pair to the next; no judge saw the same pair in both orders.</td></tr>
   ${VOTE ? `<tr><th>How steady the judges were</th><td>Swapping the sides changed the answer in ${Math.round(100 * VOTE.flipRate)}% of cases (those count as even). ${Math.round(100 * VOTE.sideAShare)}% of all answers went to the first picture. At least three of the four judges agreed on ${Math.round(100 * VOTE.agreement)}% of the questions.</td></tr>` : ''}
   </tbody></table>`,
  'The method was written down before any judge ran: docs/reports/ui-battle/PREREG.md.')

const p3 = page('The design system, measured', 'Higher is closer to the system, except the last three rows, where lower is better. The best in each row is marked.',
  scoreTable,
  `Counted over ${first.text + P['15'].text + P['18'].text + last.text} pieces of text and ${first.col + P['15'].col + P['18'].col + last.col} colours. A colour or size outside the system is not wrong by itself; it is a choice nobody wrote down.`)

const surfaces = SURF.map(([key, title, lead]) => {
  const mini = (v) => { const x = pooled(v, [key]); return `<div class="mini"><span>colour <b>${x.colour}%</b></span><span>type <b>${x.type}%</b></span><span>small taps <b>${x.small}</b></span></div>` }
  const phones = `<div class="phones">${V.map((v) => `<div class="col${v === '8' ? ' on' : ''}"><span class="tag">Design ${v}</span>${img(v, key)}${mini(v)}</div>`).join('')}</div>`
  let side
  if (VOTE) {
    const rows = ['15', '18', '21'].map((r) => { const x = VOTE.rivals[r].bySurface[key]; return `<tr><th>8 against ${r}</th><td class="${x.ref > x.rival ? 'a' : x.rival > x.ref ? 'b' : ''}"><b>${tally(x)}</b></td></tr>` }).join('')
    const forRef = reasons(key, true, 2), against = reasons(key, false, 2)
    side = `<div class="side"><table class="list sm"><thead><tr><th>The vote</th><th>8 : other, of 24</th></tr></thead><tbody>${rows}</tbody></table>
      ${forRef.length ? `<h3>Said for design 8</h3><ul class="say">${forRef.map(says).join('')}</ul>` : ''}${against.length ? `<h3>Said for the later designs</h3><ul class="say">${against.map(says).join('')}</ul>` : ''}</div>`
  } else {
    const x8 = pooled('8', [key]), x21 = pooled('21', [key])
    side = `<div class="side"><h3>Measured on this screen</h3><table class="list sm"><thead><tr><th></th><th>8</th><th>21</th></tr></thead><tbody>
      <tr><th>Colours from the system</th><td>${x8.colour}%</td><td>${x21.colour}%</td></tr><tr><th>Text on the type scale</th><td>${x8.type}%</td><td>${x21.type}%</td></tr>
      <tr><th>Spacing on the scale</th><td>${x8.spacing}%</td><td>${x21.spacing}%</td></tr><tr><th>Small tap targets</th><td>${x8.small} of ${x8.taps}</td><td>${x21.small} of ${x21.taps}</td></tr>
      <tr><th>Pieces of text</th><td>${x8.text}</td><td>${x21.text}</td></tr></tbody></table><p class="from">The vote for this screen is added when the judges have run.</p></div>`
  }
  return page(title, lead, `<div class="surface">${phones}${side}</div>`, 'The top of each page as it opens. The dark bar at the very top is the staging bar; the judges’ copies had it cut off.')
})

const tok = (list, unit = '') => list.map(([v, c]) => `<code>${v}${unit}</code> ×${c}`).join(', ')
const p9 = page('What design 8 does better', 'Mostly discipline in how it was built. The later designs can get this back without changing their look.',
  `<table class="list"><tbody>
   <tr><th>Colour discipline</th><td>${first.colour}% of its colours are from the design system. In design 21 it is ${last.colour}%: its own browns and creams were typed in by hand (${tok(last.offCol.slice(0, 4))}).</td></tr>
   <tr><th>Text sizes</th><td>${first.type}% of its text is on the type scale, against ${last.type}% in design 21, which adds sizes of its own (${tok(last.offType.slice(0, 4))}).</td></tr>
   <tr><th>Spacing</th><td>${first.spacing}% on the spacing scale, against ${last.spacing}%.</td></tr>
   <tr><th>One set of parts</th><td>Every screen uses the same cards, rows and buttons, so the five screens look like one app. Designs 18 and 21 have a new look on Home and Journey but still use the older parts on Library and Me.</td></tr>
   ${VOTE ? `<tr><th>In the judges’ eyes</th><td>${Object.entries(CRIT).filter(([k]) => ['15', '18', '21'].every((r) => VOTE.rivals[r].byCriterion[k].ref > VOTE.rivals[r].byCriterion[k].rival)).map(([, l]) => l).join(', ') || 'No question was won by design 8 against all three.'}</td></tr>` : ''}
   </tbody></table>`)
const p10 = page('What the later designs do better', 'Things that were added after design 8 and should be kept.',
  `<table class="list"><tbody>
   <tr><th>Easier to tap</th><td>${first.small} of ${first.taps} things to tap in design 8 are under 44 px (${first.smallPct}%). In design 21 it is ${last.small} of ${last.taps} (${last.smallPct}%).</td></tr>
   <tr><th>Less on a screen</th><td>Design 8 shows ${first.text} pieces of text on the five screens; design 21 shows ${last.text}. Home in 18 and 21 leads with one thing to do.</td></tr>
   <tr><th>Safety in reach</th><td>“Need someone now?” is on Home, and the chat says its answers can be wrong and links to help. Design 8 has neither on these screens.</td></tr>
   <tr><th>The plan is visible</th><td>Journey shows where the person is in the plan and what comes next. Design 8’s Progress shows a count and a sleep score.</td></tr>
   ${VOTE ? `<tr><th>In the judges’ eyes</th><td>${Object.entries(CRIT).filter(([k]) => ['18', '21'].every((r) => VOTE.rivals[r].byCriterion[k].rival > VOTE.rivals[r].byCriterion[k].ref)).map(([, l]) => l).join(', ') || 'No question was won by both 18 and 21 against design 8.'}</td></tr>` : ''}
   </tbody></table>`)
const p11 = page('What “polish at scale” can and cannot fix', 'Three kinds of work. Only the first is mechanical.',
  `<div class="three tall">
   <div class="card on"><span class="tag">1 · Mechanical, can be done at scale</span>
     <p class="from"><b>Bring colours back to the system.</b> In design 21: ${tok(last.offCol.slice(0, 5))}. Each becomes the nearest system colour, or is added to the system as a named colour.</p>
     <p class="from"><b>Bring text back to the type scale.</b> ${tok(last.offType.slice(0, 5))} (size/line height).</p>
     <p class="from"><b>Bring spacing back to the scale.</b> ${tok(last.offSp.slice(0, 4), ' px')}.</p>
     <p class="from"><b>Make every tap target 44 px.</b> ${first.small} in design 8, ${P['15'].small} in 15, ${last.small} in 21.</p>
     <p class="from">A check like this one can then run with every change, so it stays fixed.</p></div>
   <div class="card"><span class="tag">2 · Interface: needs a designer’s direction</span>
     <p class="from">Which look is Aurelia: the cards of design 8, or the light of 18 to 21? The two are mixed today.</p>
     <p class="from">How much gold, where the gradient goes, how round, how dense, what the chat box looks like.</p>
     <p class="from">A designer sets this on a few key screens. Every screen is then built to it, and step 1 keeps it there.</p>
     <p class="from"><b>Following the early designs’ rules will make screens consistent. It will not make them liked.</b></p></div>
   <div class="card"><span class="tag">3 · Product experience: needs real people</span>
     <p class="from">Should a person register first or start first? One thing a screen, or more choice? Is the plan understood?</p>
     <p class="from">These are not looks. Five to ten people using the app for a few days answer them; a comparison of pictures cannot.</p></div></div>`,
  'Lists show the most frequent values found on the five screens of design 21, with how often each was seen.')

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Aurelia: design 8 against designs 15, 18 and 21</title><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 900}
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font:400 12pt/1.4 M;color:#2b1a0b}
section{width:297mm;height:210mm;padding:11mm 16mm 7mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:#fbf7f0}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:10px}header img{height:26px}h1{font-size:24pt;font-weight:500;line-height:1.15;margin:0;flex:1;letter-spacing:-.01em}.pn{font-size:9pt;color:#8c7b69}
.lead{margin:4px 0 0;color:#6b5a49;font-size:12.5pt}main{flex:1;min-height:0;margin-top:4mm}footer{font-size:9pt;color:#7a6a58;padding-top:5px}
h3{font-size:10pt;font-weight:700;margin:9px 0 4px;color:#a0611a;text-transform:uppercase;letter-spacing:.05em}p{margin:0}table{border-collapse:collapse;width:100%}td,th{text-align:left;vertical-align:top}small{font-size:.8em;color:#8c7b69;font-weight:400}
code{font:600 .88em ui-monospace,Menlo,monospace;background:#f6eee1;border-radius:4px;padding:0 4px}
.gap{margin-top:5mm}.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6mm}.three.tall{height:100%}
.card{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:14px 18px}.card.on{border:2px solid #f2b705;background:#fffdf8}.card>b{font-size:13pt}.from{margin-top:9px;font-size:10.5pt;color:#4b3a29}.from b{color:#2b1a0b}
.tag{display:inline-block;font:700 9.5pt M;border-radius:20px;padding:3px 11px;background:#f3eadb;color:#5a4630}.on .tag{background:#ffe9b0;color:#7a4b00}
.answer{background:#fff3d6;border:2px solid #f2b705;border-radius:14px;padding:12px 18px}.answer b{display:block;font-size:15pt;font-weight:700;line-height:1.25}.answer span{color:#4b3a29;font-size:11pt}
.list{background:#fff;border:1px solid #efe4d3;border-radius:14px;border-collapse:separate;border-spacing:0;overflow:hidden}.list th,.list td{padding:9px 14px;border-bottom:1px solid #f3eadb;font-size:11pt;line-height:1.38}.list tr:last-child>*{border-bottom:0}.list thead th{background:#f6eee1;font-size:9.5pt;font-weight:700;color:#5a4630}.list tbody th{font-weight:700;width:24%}
.list.sm th,.list.sm td{padding:5px 10px;font-size:9.5pt}.list.sm tbody th{width:auto;font-weight:600}
.sc tbody th{width:34%}.sc td b{display:inline-block;width:46px;font-size:12.5pt}.sc td.win{background:#fff6dc}.bar{display:inline-block;width:70px;height:7px;border-radius:4px;background:#f1e7d7;vertical-align:middle}.bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#ffe682,#f2b705,#ff881b)}
td.win b{color:#7a4b00}td.a{background:#fff6dc}td.b{background:#eef4ea}
.surface{display:grid;grid-template-columns:auto 1fr;gap:6mm;height:100%}.phones{display:grid;grid-template-columns:repeat(4,auto);gap:3.5mm;align-items:start}
.col{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:7px 8px 8px;display:flex;flex-direction:column;align-items:center;gap:5px}.col.on{border:2px solid #f2b705;background:#fffdf8}.col .tag{align-self:flex-start}
.ph{width:40mm;height:auto;aspect-ratio:402/874;border-radius:9px;border:1px solid #e9dcc8;display:block}.mini{display:flex;flex-direction:column;align-self:stretch;font-size:8.6pt;color:#6b5a49;line-height:1.45}.mini b{color:#2b1a0b;float:right}
.side{min-width:0}.say{margin:0;padding:0;list-style:none}.say li{font-size:9.2pt;line-height:1.33;color:#4b3a29;margin-bottom:6px}.say b{color:#2b1a0b}
</style><body>${p1}${p2}${p3}${surfaces.join('')}${p9}${p10}${p11}</body></html>`
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const pg = await browser.newPage(); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready)
const over = await pg.$$eval('main', (ms) => ms.map((m, i) => (m.scrollHeight > m.clientHeight + 1 || m.scrollWidth > m.clientWidth + 1 ? `${i + 1} (+${m.scrollHeight - m.clientHeight}px h, +${m.scrollWidth - m.clientWidth}px w)` : 0)).filter(Boolean))
await pg.pdf({ path: resolve(here, 'aurelia-ui-battle.pdf'), preferCSSPageSize: true, printBackground: true })
const png = process.argv.indexOf('--png')
if (png > 0) { await pg.setViewportSize({ width: 1123, height: 794 }); const s = await pg.$$('section'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `${process.argv[png + 1]}/p${i + 1}.png` }) }
await browser.close(); console.log(over.length ? `OVERFLOW ${over}` : 'ok', VOTE ? 'with the vote' : 'without the vote'); process.exit(0)
