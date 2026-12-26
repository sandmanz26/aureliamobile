// Builds aurelia-backend-options.pdf (A4 landscape), in euro. Every number comes from variables.json through model.mjs.
//   node docs/reports/backend-options/build-pdf.mjs [--png <folder>]
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { o, v } from './model.mjs'
import { reply, script, credit, chapter, chapterCredits, perDay, cost, peopleFor, blocks, host, testing, replyCached } from '../usage-cost/model.mjs'
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../..')
const b64 = (p) => readFileSync(p).toString('base64')
const font = b64(resolve(root, 'public/fonts/mulish-variable.woff2')), mark = b64(resolve(root, 'src/assets/aurelia-mark.png'))
const eur = (x, d = 0) => '€' + x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
const W = 7, M = 30, N = 30
const weeks = (x) => `about ${x < 5 ? Math.round(x * 2) / 2 : Math.round(x)}`
const TOTAL = 7
const page = (n, title, lead, body, foot = 'Prices read on 24 December 2026 and turned into euro. Estimates: nothing is built or billed yet.') => `<section><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${n} / ${TOTAL}</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${foot}</footer></section>`
const hire = v.hours * (1 + v.buffer)

const wk = W * perDay('own'), fixedPart = host(W) + testing + v.tracks * v.track * v.tries * credit
const p1 = page(1, 'The mini backend for our MVP', `What it takes to let real people try Aurelia: the time to build it, and what it costs to run.`,
  `<div class="three"><div class="card on"><h2>Time to build</h2><b class="huge">2 to 3 weeks</b><span>Hiring a developer: ${weeks(o.aw)} weeks</span></div>
  <div class="card on"><h2>${N} people, one week</h2><b class="huge">${eur(cost(N, W))}</b><span>${eur(cost(N, W) / N, 2)} a person</span></div>
  <div class="card on"><h2>Each extra person</h2><b class="huge">${eur(wk, 2)}</b><span>a week, one new chapter a day</span></div></div>
  <div class="answer gap"><b>Our advice: the mini backend for the MVP.</b><span>It is the cheaper and faster way to learn if people use Aurelia. The running cost is the same either way; hiring adds a developer's bill and about 3 to 4 more weeks.</span></div>
  <div class="two gap"><div class="card"><h2>The price per person looks high. It is a first, rough number.</h2><p>Every chapter is made new for each person, at list prices, with nothing tuned or reused yet. Page 4 shows what moves it, up and down.</p></div>
  <div class="card"><h2>What this is for</h2><p>A test with invited people, to learn what to build. Not the final product: a real backend comes after, when the test shows what it must do.</p></div></div>`,
  'Not built yet: the rules, database design and tests exist; the server and the AI connection do not. Building cost is left out on purpose.')

const ppl = [10, 20, 30, 50, 100]
const prow = (n, d) => `<tr${n === N ? ' class="hi"' : ''}><th>${n} people</th><td>${eur(cost(n, d))}</td><td>${eur(cost(n, d) / n, 2)}</td></tr>`
const p2 = page(2, 'What it costs to run', 'Most of the cost is making chapters: a new voice recording and picture for each person, each day.',
  `<div class="two"><div class="card on"><h2>Each person: ${eur(wk, 2)} a week</h2><table class="sum lg"><tr><td>Voice and picture for ${W} chapters, made for this person</td><td>${eur(W * chapterCredits('own') * credit, 2)}</td></tr><tr><td>The AI coach, ${v.replies} replies a day</td><td>${eur(W * v.replies * reply, 2)}</td></tr><tr><td>The AI writing the words of ${W} chapters</td><td>${eur(W * script, 2)}</td></tr></table></div>
  <div class="card"><h2>Fixed: about ${eur(fixedPart)}</h2><table class="sum lg"><tr><td>Vercel, one month. Database: free plan</td><td>${eur(host(W))}</td></tr><tr><td>Claude while we test, ${v.test.toLocaleString('en-US')} replies</td><td>${eur(testing)}</td></tr><tr><td>${v.tracks} music tracks, made once and shared</td><td>${eur(v.tracks * v.track * v.tries * credit)}</td></tr></table></div></div>
  <div class="answer gap"><b>One new chapter costs about ${eur(chapter('own'), 2)}</b><span>A 10-minute voice, a picture and the words, counting that one in three results is thrown away. More chapters a day means more cost, in step.</span></div>
  <p class="note">Higgsfield sells credits in months of ${v.block.toLocaleString('en-US')} for ${eur(v.month / v.fx)}. The totals on the next page round up to whole months, so they are a little above people × ${eur(wk, 2)}.</p>`,
  `We counted one new chapter and ${v.replies} AI replies a person a day. Not counted: building it, the music licence (still to check), tax.`)

const budgets = [300, 500, 1000, 2000, 5000]
const p3 = page(3, 'How many people, for how much', 'One new chapter a person a day. Read it either way: the price for a group, or the group a budget covers.',
  `<div class="three"><div class="card"><h2>One week</h2><table class="t"><thead><tr><th></th><th>Total</th><th>A person</th></tr></thead><tbody>${ppl.map((n) => prow(n, W)).join('')}</tbody></table></div>
  <div class="card"><h2>One month</h2><table class="t"><thead><tr><th></th><th>Total</th><th>A person</th></tr></thead><tbody>${ppl.map((n) => prow(n, M)).join('')}</tbody></table></div>
  <div class="card on"><h2>With this budget</h2><table class="t"><thead><tr><th>Budget</th><th>One week</th><th>One month</th></tr></thead><tbody>${budgets.map((b) => `<tr><th>${eur(b)}</th><td>${peopleFor(b, W)} people</td><td>${peopleFor(b, M)} people</td></tr>`).join('')}</tbody></table></div></div>
  <div class="answer gap"><b>${N} people: ${eur(cost(N, W))} for a week, ${eur(cost(N, M))} for a month.</b><span>A week for ${N} people needs ${blocks(N, W, 'own', 1)} months of Higgsfield credits; a month needs ${blocks(N, M, 'own', 1)}.</span></div>`,
  `A month counts ${M} days. Estimates from listed prices: nothing is built or billed yet.`)

const cases = [['Recordings shared by everyone, nothing made per person', cost(N, W, 'shared')], ['Every second chapter is a replay', cost(N, W, 'own', 0.5)], ['One new chapter a day (what we counted)', cost(N, W), 1], ['Two new chapters a day', cost(N, W, 'own', 2)], ['Three new chapters a day', cost(N, W, 'own', 3)], ['One a day, with new music each time', cost(N, W, 'all')]]
const p4 = page(4, 'What moves the price per person', `For ${N} people, one week. It depends most on how many chapters are made new.`,
  `<div class="two"><div class="card on"><h2>How much we generate</h2><table class="t l"><thead><tr><th></th><th>Total</th><th>A person</th></tr></thead><tbody>${cases.map(([t, c, hi]) => `<tr${hi ? ' class="hi"' : ''}><th>${t}</th><td>${eur(c)}</td><td>${eur(c / N, 2)}</td></tr>`).join('')}</tbody></table></div>
  <div class="card"><h2>Why it should come down later</h2><ul><li><b>Replays are free.</b> Only a new chapter costs. People who replay what works cost less</li><li><b>Shared music.</b> New music each time is ${eur(chapter('all'), 2)} a chapter, not ${eur(chapter('own'), 2)}</li><li><b>Buying voice by use.</b> Today we buy whole months of credits and round up</li><li><b>Remembered instructions.</b> An AI reply at about ${eur(replyCached, 3)}, not ${eur(reply, 3)}</li><li><b>Fewer thrown away.</b> We count one in three results as lost</li></ul><p class="sm">A real backend also brings its own monthly costs, such as a paid database and monitoring. They are not in these numbers.</p></div></div>
  <div class="answer gap"><b>From ${eur(cost(N, W, 'shared') / N, 2)} to ${eur(cost(N, W, 'all') / N, 2)} a person a week, by what we choose to generate.</b><span>For the MVP we suggest one new chapter a day with shared music, and a limit on new chapters a day.</span></div>`,
  'The "later" points are directions, not promises: none of them has been measured yet.')

const max = Math.ceil(o.aw) + 1, bl = (from, len, c, t) => `<i class="${c}" style="left:${(from / max) * 100}%;width:${(len / max) * 100}%">${t}</i>`
const aw = v.hours / v.week
const p5 = page(5, 'Time', 'How long until people can try it?',
  `<div class="gantt"><div class="gh"><h2>A · Hire a developer</h2><b>${weeks(o.aw)} weeks</b></div><div class="gr"><span>Build, ${v.hours} hours</span><div>${bl(0, aw, 'c1', `${aw} weeks`)}</div></div><div class="gr"><span>Errors and changes</span><div>${bl(aw, o.aw - aw, 'c4', '25%')}</div></div></div>
  <div class="gantt on"><div class="gh"><h2>B · Our mini backend</h2><b>${weeks(o.bw)} weeks</b></div><div class="gr"><span>Build and test</span><div>${bl(0, v.own, 'c1', `${v.own} weeks`)}</div></div><div class="gr"><span>Errors and changes</span><div>${bl(v.own, o.bw - v.own, 'c4', '')}</div></div></div>
  <div class="two gap"><div class="card"><h2>A · What the time means</h2><p>${v.week} hours a week, full time. If the developer works half days, it takes twice as long. Finding the developer is not counted.</p></div><div class="card on"><h2>B · What the time means</h2><p>The plan says 22 to 36 hours of agent work. The rest is us trying it and fixing what we find.</p></div></div>
  <div class="answer gap"><b>Start before the retreat: A ${Math.ceil(o.aw)} weeks, B ${Math.ceil(o.bw)} weeks</b><span>The retreat has no date yet, so we count back from it.</span></div>`,
  'Both times are estimates. We use the same 25% buffer for both.')

const lvl = (n) => `<i class="lv l${n}">${['', 'Low', 'Medium', 'High'][n]}</i>`
const risks = [
  ['Money', 2, 'Most of it is spent before the first test', 1, 'We pay almost only for what people use'],
  ['Errors', 2, 'Some will be missed; fixing them costs more hours', 3, 'AI-written code can look right and be wrong. We test every step before the retreat'],
  ['One person', 3, 'If the developer stops, the knowledge goes too', 2, 'We depend on the AI agent, but code and notes stay with us'],
  ['Changes', 2, 'Each change is new hours and waiting', 1, 'We can change it the same day'],
  ['After the test', 1, 'A developer can keep building on it', 2, 'A developer may want to rewrite parts']]
const p6 = page(6, 'Risk', 'Hiring risks more money. Doing it ourselves needs more testing.',
  `<table class="risk"><thead><tr><th></th><th colspan="2">A · Hire a developer</th><th colspan="2" class="on">B · Our mini backend</th></tr></thead><tbody>${risks.map(([t, a, at, b, bt]) => `<tr><th>${t}</th><td>${lvl(a)}</td><td>${at}</td><td class="on">${lvl(b)}</td><td class="on">${bt}</td></tr>`).join('')}</tbody></table>
  <div class="card on gap"><h2>The same rule for both</h2><p>This is a user test with invited people. Help for someone in distress must work before anyone uses it.</p></div>`,
  'Low, medium and high are our judgement, not a measurement.')

const p7 = page(7, 'MVP validation', 'Both answer the same question: do people use Aurelia, and do they feel better after? B answers it sooner.',
  `<div class="two"><div class="card"><h2>A · Hire a developer</h2><ol class="flow"><li>${weeks(o.aw)[0].toUpperCase()}${weeks(o.aw).slice(1)} weeks of building</li><li>The retreat</li><li>Changes cost new hours</li></ol></div><div class="card on"><h2>B · Our mini backend</h2><ol class="flow"><li>${weeks(o.bw)[0].toUpperCase()}${weeks(o.bw).slice(1)} weeks of building</li><li>The retreat</li><li>Then decide what a developer should build</li></ol></div></div>
  <div class="two gap"><div class="card"><h2>It works if…</h2><table class="proof"><tr><td>They use it</td><td>8 of 10 chapters end with a check-in</td></tr><tr><td>They come back</td><td>15 of ${v.people} people play on 5 days or more</td></tr><tr><td>They feel better</td><td>more check-ins go up than down</td></tr><tr><td>They go on</td><td>8 of ${v.people} still play a week later</td></tr></table></div>
  <div class="card"><h2>What it cannot tell us</h2><ul><li>If it was Aurelia or the retreat itself that helped</li><li>If it lasts longer than a few weeks</li><li>If strangers would use it: these are invited people</li></ul></div></div>`,
  'The targets are proposals. Agree on them before the retreat.')

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Aurelia: hire a backend developer or do it ourselves</title><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 900}
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font:400 11pt/1.4 M;color:#2b1a0b}
section{width:297mm;height:210mm;padding:12mm 16mm 8mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:#fbf7f0}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:10px}header img{height:26px}h1{font-size:23pt;font-weight:500;line-height:1.15;margin:0;flex:1;letter-spacing:-.01em}.pn{font-size:9pt;color:#8c7b69}
.lead{margin:5px 0 0;color:#6b5a49;font-size:12.5pt}main{flex:1;min-height:0;margin-top:6mm}footer{font-size:8.5pt;color:#7a6a58;padding-top:6px}
h2{font-size:12.5pt;font-weight:700;margin:0 0 6px}small{display:block;font-size:9.5pt;color:#6b5a49;font-weight:400}table{border-collapse:collapse;width:100%}td,th{text-align:left;vertical-align:top}p{margin:0}ul,ol{margin:0;padding-left:18px}li{margin-bottom:4px}
.gap{margin-top:5mm}.note{margin-top:5mm;color:#4b3a29}
.answer{background:#fff3d6;border:2px solid #f2b705;border-radius:14px;padding:12px 18px;margin-bottom:5mm}.answer b{display:block;font-size:16pt;font-weight:700}.answer span{color:#4b3a29}
.big{background:#fff;border:1px solid #efe4d3;border-radius:14px;border-collapse:separate;border-spacing:0;overflow:hidden}.big th,.big td{padding:9px 16px;border-bottom:1px solid #f3eadb}.big tr:last-child>*{border-bottom:0}.big thead th{font-size:12pt;background:#f6eee1}.big tbody th{width:27%;font-weight:600}.big td b{font-size:16pt;font-weight:700}.big .on{background:#fffaf0}.big thead .on{background:#ffe9b0}
.two{display:grid;grid-template-columns:1fr 1fr;gap:7mm}.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6mm}.card{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:12px 16px}.card.on{border:2px solid #f2b705;background:#fffdf8}
.bar{height:15px;border-radius:8px;background:#f3eadb;overflow:hidden;display:flex;margin:4px 0 8px}.bar i{height:100%}
.c1{background:#331b04}.c2{background:#8a5a2b}.c3{background:#cdb79a}.c4{background:#ff881b}.c5{background:#f2b705}.c6{background:#ffe682}
.sum td{padding:3.5px 0;border-bottom:1px solid #f5eee2}.sum td:last-child{text-align:right;font-weight:600;white-space:nowrap}.sum tr:last-child td{border-bottom:0}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px}.st td{font-weight:700}.tt td{font-size:12.5pt;font-weight:800;padding-top:7px}.tt small{text-align:right}
.rate{background:#fff;border:1px solid #efe4d3}.rate th,.rate td{padding:6px 14px;border:1px solid #f3eadb}.rate th{width:17%}.rate .be{background:#fff3d6}
.gantt{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:10px 16px 6px;margin-bottom:5mm}.gantt.on{border:2px solid #f2b705}.gh{display:flex;align-items:baseline;gap:12px;margin-bottom:4px}.gh h2{margin:0;flex:1}.gh b{font-size:16pt}.gr{display:grid;grid-template-columns:54mm 1fr;align-items:center;margin-bottom:4px}.gr div{position:relative;height:20px;background:#fbf7f0;border-radius:6px}.gr i{position:absolute;top:0;height:100%;border-radius:6px;font:600 8.5pt/20px M;padding-left:8px;white-space:nowrap}.gr i.c1{color:#fff}
.risk{background:#fff;border:1px solid #efe4d3}.risk th,.risk td{padding:7px 12px;border-bottom:1px solid #f3eadb;font-size:10.5pt}.risk thead th{background:#f6eee1;font-size:12pt}.risk thead .on{background:#ffe9b0}.risk .on{background:#fffaf0}.risk tbody th{width:19%}
.lv{font:700 9pt M;border-radius:20px;padding:3px 10px;display:inline-block}.l1{background:#e4f1e2;color:#22632a}.l2{background:#ffefc4;color:#7a4b00}.l3{background:#fbdcd3;color:#8f2412}
.flow li{margin-bottom:3px}.proof td{padding:5px 0;border-bottom:1px solid #f5eee2}.proof tr:last-child td{border:0}.proof td:first-child{font-weight:700;width:38%;padding-right:10px}
.price{font-size:24pt;font-weight:800;line-height:1.1}.rg{margin-bottom:6px}
.tick{list-style:none;padding:0}.tick li{padding:0 0 9px 28px;position:relative;font-size:12pt}.tick li:before{content:'';position:absolute;left:0;top:2px;width:15px;height:15px;border:2px solid #f2b705;border-radius:4px}
.vars{display:grid;grid-template-columns:1fr 1fr;gap:8mm;align-items:start}.vars td,.vars th{font-size:8.3pt;line-height:1.25;padding:2.3px 5px;border-bottom:1px solid #f0e6d6}.vars .g td{background:#ffe9b0;font-weight:700}.vars td:nth-child(n+2):nth-child(-n+4),.vars th:nth-child(n+2):nth-child(-n+4){text-align:right;white-space:nowrap}
i{font-style:normal}i.st{font-weight:700;color:#6b5a49}i.s-guess{color:#b42318}i.s-checked{color:#22632a}.src{font-size:8.8pt;color:#4b3a29;margin-top:4mm}
.vs{display:grid;grid-template-columns:1fr 1fr;gap:7mm}.vs .card{padding:14px 22px}.huge{font-size:42pt;font-weight:800;line-height:1.05;display:block}.vs span{font-size:14pt;color:#6b5a49}.lg td{font-size:12.5pt}.lg .tt td{font-size:17pt}.in{display:inline;font-weight:400}.tiny{column-count:1}.tiny td{font-size:8.8pt;padding:1.6px 0}.risk th,.risk td{padding:11px 12px!important;font-size:11.5pt!important}
.t th,.t td{padding:7px 6px;border-bottom:1px solid #f3eadb}.t tr:last-child>*{border-bottom:0}.t thead th{font-size:9.5pt;color:#6b5a49;font-weight:600}.t td{font-weight:700;text-align:right}.t thead th:not(:first-child){text-align:right}.t tbody th{font-weight:500}.t .hi>*{background:#fff3d6}.t.l tbody th{font-size:10pt}.sm{font-size:9.5pt;color:#6b5a49;margin-top:6px}.three .huge{font-size:34pt}
section:not(:last-child) main{zoom:1.14}
</style><body>${p1}${p2}${p3}${p4}${p5}${p6}${p7}</body></html>`
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const pg = await browser.newPage(); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready)
const over = await pg.$$eval('main', (ms) => ms.map((m, i) => (m.scrollHeight > m.clientHeight + 1 ? `${i + 1} (+${m.scrollHeight - m.clientHeight}px)` : 0)).filter(Boolean))
if (over.length) console.log(`pages overflow: ${over.join(', ')}`)
await pg.pdf({ path: resolve(here, 'aurelia-backend-options.pdf'), preferCSSPageSize: true, printBackground: true })
const png = process.argv.indexOf('--png')
if (png > 0) { await pg.setViewportSize({ width: 1123, height: 794 }); const s = await pg.$$('section'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `${process.argv[png + 1]}/p${i + 1}.png` }) }
await browser.close()
if (over.length) process.exit(1)
console.log('ok', TOTAL, 'pages')
