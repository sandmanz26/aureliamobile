// Builds aurelia-usage-cost.pdf (A4 landscape, euro). node docs/reports/usage-cost/build-pdf.mjs [--png <folder>]
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { v, reply, perDay, fixed, cost, peopleFor, higgs, host, testing, credits } from './model.mjs'
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../..')
const b64 = (p) => readFileSync(p).toString('base64')
const font = b64(resolve(root, 'public/fonts/mulish-variable.woff2')), mark = b64(resolve(root, 'src/assets/aurelia-mark.png'))
const eur = (x, d = 0) => '€' + x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
const W = 7, M = 30, TOTAL = 3
const page = (n, title, lead, body, foot) => `<section><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${n} / ${TOTAL}</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${foot}</footer></section>`

const p1 = page(1, 'What Aurelia costs to run, per person', 'Mini backend with Claude, Higgsfield and Vercel. Building it is not counted here: it takes about 2 to 3 weeks.',
  `<div class="three"><div class="card on"><h2>30 people, one week</h2><b class="huge">${eur(cost(30, W))}</b><span>${eur(cost(30, W) / 30, 2)} a person</span></div>
  <div class="card"><h2>Each extra person</h2><b class="huge">${eur(W * perDay(), 2)}</b><span>a week, for the AI coach</span></div>
  <div class="card"><h2>Fixed, whoever comes</h2><b class="huge">${eur(fixed(W))}</b><span>a month of tools, and our testing</span></div></div>
  <div class="answer gap"><b>The bill is mostly fixed. People are cheap.</b><span>Going from 20 to 30 people adds ${eur(cost(30, W) - cost(20, W))}. Going from 30 to 100 adds ${eur(cost(100, W) - cost(30, W))}.</span></div>
  <div class="two gap"><div class="card"><h2>Fixed: ${eur(fixed(W))}</h2><table class="sum"><tr><td>Higgsfield, one month: the voice, pictures and music, made once and shared</td><td>${eur(higgs(W))}</td></tr><tr><td>Vercel, one month. Database: free plan</td><td>${eur(host(W))}</td></tr><tr><td>Claude while we test, ${v.test.toLocaleString('en-US')} replies</td><td>${eur(testing)}</td></tr></table></div>
  <div class="card"><h2>Per person: ${eur(W * perDay(), 2)} a week</h2><table class="sum"><tr><td>One AI reply from Claude</td><td>${eur(reply, 3)}</td></tr><tr><td>${v.replies} replies a day</td><td>${eur(perDay(), 2)}</td></tr><tr><td>${W} days</td><td>${eur(W * perDay(), 2)}</td></tr></table></div></div>`,
  'Prices read on 24 December 2026 and turned into euro. Not built yet, so these are estimates, not a bill.')

const ppl = [10, 20, 30, 50, 100]
const row = (n, d) => `<tr${n === 30 ? ' class="hi"' : ''}><th>${n} people</th><td>${eur(cost(n, d))}</td><td>${eur(cost(n, d) / n, 2)}</td></tr>`
const budgets = [200, 250, 300, 500, 1000]
const p2 = page(2, 'How many people, for how much', `One chapter and ${v.replies} AI replies a day for each person.`,
  `<div class="three"><div class="card"><h2>One week</h2><table class="big"><thead><tr><th></th><th>Total</th><th>A person</th></tr></thead><tbody>${ppl.map((n) => row(n, W)).join('')}</tbody></table></div>
  <div class="card"><h2>One month</h2><table class="big"><thead><tr><th></th><th>Total</th><th>A person</th></tr></thead><tbody>${ppl.map((n) => row(n, M)).join('')}</tbody></table></div>
  <div class="card on"><h2>With this budget</h2><table class="big"><thead><tr><th>Budget</th><th>One week</th><th>One month</th></tr></thead><tbody>${budgets.map((b) => `<tr><th>${eur(b)}</th><td>${peopleFor(b, W) ? peopleFor(b, W).toLocaleString('en-US') + ' people' : 'not enough'}</td><td>${peopleFor(b, M) ? peopleFor(b, M).toLocaleString('en-US') + ' people' : 'not enough'}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="answer gap"><b>Below ${eur(Math.ceil(fixed(W) / 10) * 10)} nothing runs, whoever comes.</b><span>That is the fixed part for a week. For a month it is ${eur(fixed(M))}, because a month needs ${v.plans * M} recordings, not ${v.plans * W}.</span></div>`,
  `A month counts ${M} days. People in our simulation sent about 3 messages a day, so ${v.replies} replies is on the safe side.`)

const p3 = page(3, 'What can change the number', 'The three things that move the bill most, for 30 people.',
  `<div class="three"><div class="card"><h2>How much people chat</h2><table class="big"><thead><tr><th>Replies a day</th><th>One week</th><th>One month</th></tr></thead><tbody>${[3, 10, 20, 40].map((r) => `<tr${r === v.replies ? ' class="hi"' : ''}><th>${r}</th><td>${eur(cost(30, W, r))}</td><td>${eur(cost(30, M, r))}</td></tr>`).join('')}</tbody></table></div>
  <div class="card"><h2>New recordings for each person</h2><p>We planned shared recordings: ${v.plans} plans, made once. A new voice, picture and music for every person every day would be</p><div class="price">${eur(((v.voice + v.pic + v.music) * v.tries * v.month) / v.block / v.fx, 2)}</div><p>a person a day, instead of ${eur(perDay(), 2)}. We do not advise it for a test.</p></div>
  <div class="card"><h2>Not in these numbers</h2><ul><li>Building it: about 2 to 3 weeks</li><li>The music licence, still to check</li><li>A paid database, if we go past the free plan</li><li>Email or text messages to people</li><li>Tax</li></ul></div></div>
  <div class="card gap"><h2>The formula</h2><p class="f">Total = fixed + people × days × ${eur(perDay(), 2)}</p><p>Fixed is ${eur(fixed(W))} for up to a week and ${eur(fixed(M))} for a month. A week of recordings uses ${Math.round(credits(W)).toLocaleString('en-US')} of the ${v.block.toLocaleString('en-US')} credits in one Higgsfield month; a month uses ${Math.round(credits(M)).toLocaleString('en-US')}, so two.</p></div>`,
  'Sources, 24.12.2026: ecb.europa.eu (exchange rate) · platform.claude.com (mid-tier model) · higgsfield.ai/pricing and live quotes · vercel.com/docs · supabase.com/pricing.')

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Aurelia: what it costs to run</title><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 900}
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font:400 12.5pt/1.4 M;color:#2b1a0b}
section{width:297mm;height:210mm;padding:12mm 16mm 8mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:#fbf7f0}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:10px}header img{height:26px}h1{font-size:25pt;font-weight:500;line-height:1.15;margin:0;flex:1;letter-spacing:-.01em}.pn{font-size:9pt;color:#8c7b69}
.lead{margin:5px 0 0;color:#6b5a49;font-size:13.5pt}main{flex:1;min-height:0;margin-top:7mm}footer{font-size:9pt;color:#7a6a58;padding-top:6px}
h2{font-size:13.5pt;font-weight:700;margin:0 0 8px}table{border-collapse:collapse;width:100%}td,th{text-align:left;vertical-align:top}p{margin:0}ul{margin:0;padding-left:18px}li{margin-bottom:6px}
.gap{margin-top:6mm}.two{display:grid;grid-template-columns:1fr 1fr;gap:7mm}.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6mm}
.card{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:14px 18px}.card.on{border:2px solid #f2b705;background:#fffdf8}
.huge{font-size:40pt;font-weight:800;line-height:1.05;display:block}.card span{font-size:13pt;color:#6b5a49}.price{font-size:30pt;font-weight:800;line-height:1.2;margin:6px 0}
.answer{background:#fff3d6;border:2px solid #f2b705;border-radius:14px;padding:12px 18px}.answer b{display:block;font-size:17pt;font-weight:700}.answer span{color:#4b3a29}
.sum td{padding:6px 0;border-bottom:1px solid #f5eee2}.sum td:last-child{text-align:right;font-weight:700;white-space:nowrap;padding-left:12px}.sum tr:last-child td{border-bottom:0}
.big th,.big td{padding:8px 6px;border-bottom:1px solid #f3eadb}.big tr:last-child>*{border-bottom:0}.big thead th{font-size:10.5pt;color:#6b5a49;font-weight:600}.big td{font-weight:700;text-align:right}.big thead th:not(:first-child){text-align:right}.big tbody th{font-weight:500}.big .hi>*{background:#fff3d6}
.f{font-size:20pt;font-weight:700;margin-bottom:6px}
</style><body>${p1}${p2}${p3}</body></html>`
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const pg = await browser.newPage(); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready)
const over = await pg.$$eval('main', (ms) => ms.map((m, i) => (m.scrollHeight > m.clientHeight + 1 ? `${i + 1} (+${m.scrollHeight - m.clientHeight}px)` : 0)).filter(Boolean))
await pg.pdf({ path: resolve(here, 'aurelia-usage-cost.pdf'), preferCSSPageSize: true, printBackground: true })
const png = process.argv.indexOf('--png')
if (png > 0) { await pg.setViewportSize({ width: 1123, height: 794 }); const s = await pg.$$('section'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `${process.argv[png + 1]}/p${i + 1}.png` }) }
await browser.close()
console.log(over.length ? `OVERFLOW ${over}` : 'ok'); process.exit(0)
