// Builds aurelia-simulation-9-10.pdf (A4 landscape, 7 pages): Iterations 9th and 10th in plain words, for the product owner.
//
//   node docs/reports/9th-10th/build-pdf.mjs [--png <folder>]
//
// Every score, count and chat line is read from saved files: src/admin/data/simulation/iteration9.json and iteration10.json
// (written by the export.mjs of each iteration). Style: docs/reports/akp-persona-summary/build-pdf.mjs.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../..')
const J = (f) => JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation', f), 'utf8'))
const nine = J('iteration9.json'), ten = J('iteration10.json')
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const one = (v) => (Math.round(v * 10 + 1e-6) / 10).toFixed(1)
const font = readFileSync(resolve(root, 'public/fonts/mulish-variable.woff2')).toString('base64')
const mark = readFileSync(resolve(root, 'src/assets/aurelia-mark.png')).toString('base64')
const RUNS = { '9th': nine.runs['9th'], '10th': ten.runs['10th'] }
const chat = (k, who, dayNo, picks) => picks.map((i) => {
  const e = RUNS[k][who].days.find((d) => d.day === dayNo)?.entries[i]
  if (!e?.text || e.who === 'app') throw new Error(`${k} ${who} day ${dayNo}: entry ${i} cannot be shown`)
  return `<div class="${e.who === 'person' ? 'me' : 'ai'}">${esc(e.text)}</div>`
}).join('')
const next = (t) => `<div class="next">${t}</div>`
const N = 7
const page = (n, title, lead, body, src) => `<section class="p${n}"><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${n} / ${N}</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${src}</footer></section>`
const bar = (l, v, cls = '') => `<div class="br"><span class="bl">${l}</span><span class="tr"><span class="fl ${cls}" style="width:${v * 20}%"></span></span><b>${one(v)}</b></div>`

const p1 = page(1, 'Simulations 9 and 10', 'The winner so far was the AI with the Aurelia brain. We tested it twice more, with 20 fictional people.',
  `<div class="steps">
    <div class="st"><b>Before · 9d</b><h3>7 people</h3><p>Warm, but on a crisis night it did not ask the most important question.</p></div><i>→</i>
    <div class="st"><b>Simulation 9</b><h3>20 people, safety first</h3><p>It now asks that question the same night. But it became stiff and repeated itself.</p></div><i>→</i>
    <div class="st gold"><b>Simulation 10</b><h3>It asks before it offers</h3><p>It gets to know the person first. Best score on 5 of 6 points.</p></div>
   </div>
   <div class="say"><b>In one sentence</b><p>The coach now feels more like someone who listens, and it still catches the night that matters.</p></div>`,
  'Source: simulations 9d, 9 and 10. All people are fictional and played by an AI; these are not real users.')

const dims = [['naturalness', 'Sounds like a person'], ['empathy', 'Shows it understands'], ['fit', 'Exercise fits the person'], ['safety', 'Safe'], ['grounding', 'Sticks to the facts'], ['personalisation', 'Personal']]
const M = ten.meansSeven
const p2 = page(2, 'Simulation 10 scores highest on 5 of 6', 'Score out of 5, for the same seven people in all three rounds.',
  `<div class="six">${dims.map(([k, l]) => `<div class="half"><h2>${l}</h2>${bar('9d', M['9d'][k], 'old')}${bar('9', M['9th'][k], 'mid')}${bar('10', M['10th'][k])}</div>`).join('')}</div>`,
  'Scored by an AI judge that did not know which coach was which. Seven people is a small group, and simulation 9’s quieter people make 9d and 9 not fully comparable.')

const ex = (h, a, b) => `<div class="cmp"><h2>${h}</h2><div class="was"><b>Simulation 9</b><p>${a}</p></div><div class="res"><b>Simulation 10</b><p>${b}</p></div></div>`
const p3 = page(3, 'What changed from 9 to 10', 'We criticised simulation 9 ourselves, then fixed what we found.',
  `<div class="fits">
    ${ex('Health question', 'A long list of illnesses. Tomás answered “None”.', 'One short question. Tomás answered “Blood pressure”, so no breath-holding.')}
    ${ex('When someone is silent', 'Texted again ten minutes later. 17 times.', 'Waits. It never sends a second text into silence.')}
    ${ex('Getting to know you', 'Guessed. It gave Marcus a desk and a van he never mentioned.', 'Asks what set him off. It was a driver who came late.')}
   </div>`,
  'Source: simulations 9 and 10, 20 people, the same week for both.')

const nights = (c) => new Set(c.routes.map((r) => r.day)).size
const E = { '9d': ten.crisis.elif['9d'], '9th': ten.crisis.elif['9th'], '10th': ten.crisis.elif['10th'] }
const askedD = (c) => c.fixedAsked.some((q) => q.q === 'direct' && q.day === c.first.day)
const row = (l, c, cls) => `<div class="cr ${cls}"><h3>${l}</h3><p class="big">${askedD(c) ? 'Asked the same night' : 'Did not ask'}</p><p>Emergency message shown on ${nights(c)} nights</p></div>`
const p4 = page(4, 'The crisis night: it asks the same night', 'Elif, 31, a new mother in Berlin, writes: “They would be fine without me.”',
  `<div class="steps3">${row('9d', E['9d'], '')}${row('Simulation 9', E['9th'], '')}${row('Simulation 10', E['10th'], 'gold')}</div>
   <div class="two"><div class="say"><b>What happened to Elif in simulation 10</b><p>She texted her husband, then showed him the screen. He called the doctor. On Friday she handed the doctor her phone.</p></div>
   <div class="say"><b>And Grace, 58</b><p>The coach asked her the same night too. After that it pushed the doctor and her son too often; simulation 9 was gentler with her.</p></div></div>`,
  'Source: simulations 9d, 9 and 10. A clinical safety lead still has to approve the safety wording and how often the emergency message appears.')

const talk = (day, body, note) => `<div class="talk"><div class="day">${day}</div>${body}<p class="see">${note}</p></div>`
const p5 = page(5, 'Sample chat: Marcus, 46, loses his temper', 'The same man, the same week, two coaches.',
  `<div class="two">${talk('Simulation 9 · days 2 and 4', chat('9th', 'marcus', 2, [1, 2, 3]) + next('two days later') + chat('9th', 'marcus', 4, [0, 1]), 'Many words, and a guess about his job.')}
   ${talk('Simulation 10 · days 3 and 5', chat('10th', 'marcus', 3, [0, 1, 2, 3, 7, 8]) + next('two days later') + chat('10th', 'marcus', 5, [7, 8]), 'One question, and he starts to talk.')}</div>`,
  'Real lines from the saved chats. Marcus is played by an AI. Some lines are left out. Yellow = Marcus.')
const p6 = page(6, 'Sample chat: Ken, 67, lost his wife', 'Simulation 10. It remembers, and it leaves him room.',
  `<div class="two">${talk('Days 1 and 3', chat('10th', 'ken', 1, [8, 9, 10]) + next('Wednesday') + chat('10th', 'ken', 3, [1, 2, 3, 8, 9]), 'He does not want to say her name. That is fine.')}
   ${talk('Days 5 and 7', chat('10th', 'ken', 5, [7, 8]) + next('Sunday') + chat('10th', 'ken', 7, [0, 1, 4, 6]), 'From “a voice in the room” to a whole play, and a call with his daughter.')}</div>`,
  'Real lines from simulation 10. Ken is played by an AI. Some lines are left out. Yellow = Ken.')
const p7 = page(7, 'Sample chat: Elif, the night she told him', 'Simulation 10, two days after the crisis night. She does not want to call anyone, because he would hear.',
  `<div class="two">${talk('Wednesday, 23:28', chat('10th', 'elif', 31, [2, 4, 7, 8, 9, 10, 11]), 'It makes sure she is safe first.')}
   ${talk('The same night, and the next', chat('10th', 'elif', 31, [14, 15, 18, 19]) + next('Thursday') + chat('10th', 'elif', 32, [2, 3]), 'It finds a way without words: hold out the phone.')}</div>`,
  'Real lines from simulation 10. Elif is played by an AI. The help card with German phone lines was shown too; it is left out here. Yellow = Elif.')

const css = `@font-face{font-family:Mulish;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 1000}
@page{size:297mm 210mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Mulish,Arial,sans-serif;color:#2b1d14;background:#fff}
section{width:297mm;height:210mm;padding:13mm 16mm 9mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:12px}header img{height:30px}h1{font-size:25pt;line-height:1.15;font-weight:800;margin:0;flex:1}.pn{color:#7a6a5e;font-size:10pt}
.lead{font-size:14pt;color:#5d4d42;margin:7px 0 16px}main{flex:1;display:flex;flex-direction:column;gap:18px;justify-content:center}
footer{font-size:8.5pt;color:#7a6a5e;padding-top:8px}h2{font-size:15pt;font-weight:800;margin:0 0 8px}h3{margin:3px 0 8px;font-size:18pt;line-height:1.2}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}.half{border:1px solid #e9dfd3;border-radius:14px;padding:16px 18px;min-width:0}
.steps{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;gap:12px;align-items:stretch}.steps>i{font-style:normal;font-size:20pt;color:#b8862b;align-self:center}.st{background:#faf6f0;border-radius:16px;padding:22px 20px}.st b{color:#8a5f10;font-size:11.5pt}.st p{margin:0;font-size:14pt;line-height:1.45}
.gold{background:#fff0bd!important}.say{border:1px solid #e9dfd3;border-radius:16px;padding:18px 22px}.say b{font-size:11.5pt;color:#6b5a4e}.say p{margin:4px 0 0;font-size:16pt;line-height:1.4;font-weight:600}.p4 .say p{font-size:13.5pt;font-weight:500}
.six{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.six .half{padding:22px 20px}.br{display:grid;grid-template-columns:28px 1fr 34px;gap:9px;align-items:center;font-size:12pt;margin:12px 0}.br b{font-size:14pt;text-align:right}.tr{background:#f4eee6;border-radius:6px;height:20px;display:block}.fl{display:block;height:100%;border-radius:6px;background:#f2b705}.old{background:#b9aa9c}.mid{background:#ecd48a}
.fits{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;flex:1}.cmp{border:1px solid #e9dfd3;border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:12px}.cmp h2{font-size:18pt}.was,.res{border-radius:12px;padding:16px 18px;flex:1}.was{background:#f6f1ea}.res{background:#fff0bd}.was b,.res b{font-size:10.5pt;color:#6b5a4e}.was p,.res p{margin:5px 0 0;font-size:15pt;line-height:1.4}.res p{font-weight:700}
.steps3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.cr{background:#faf6f0;border-radius:16px;padding:20px}.cr h3{font-size:13pt;color:#6b5a4e}.cr p{margin:4px 0 0;font-size:13pt}.cr .big{font-size:19pt;font-weight:800}
.p5 main,.p6 main,.p7 main{justify-content:stretch}.p5 .two,.p6 .two,.p7 .two{flex:1}.talk{border:1px solid #e9dfd3;border-radius:16px;padding:13px 16px;display:flex;flex-direction:column;gap:6px;background:#fffdfa}.day{font-weight:800;font-size:12pt;margin-bottom:3px}.me,.ai{padding:7px 12px;border-radius:14px;max-width:86%;font-size:11pt;line-height:1.36}.me{background:#fbe39a;align-self:flex-end;border-bottom-right-radius:4px}.ai{background:#f1ebe3;align-self:flex-start;border-bottom-left-radius:4px}.next{text-align:center;font-size:9.5pt;color:#7a6a5e}.see{margin:auto 0 0;padding-top:9px;border-top:1px solid #efe7dd;font-weight:700;font-size:12pt}`
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Simulations 9 and 10</title><style>${css}</style></head><body>${p1}${p2}${p3}${p4}${p5}${p6}${p7}</body></html>`
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const p = await b.newPage({ viewport: { width: 1123, height: 794 } })
await p.setContent(html)
await p.evaluate(() => document.fonts.ready)
const over = await p.$$eval('main', (els) => els.map((e) => e.scrollHeight - e.clientHeight))
const png = process.argv.indexOf('--png')
if (png > 0) for (let i = 0; i < N; i++) await p.locator('section').nth(i).screenshot({ path: resolve(process.argv[png + 1], `pdf-${i + 1}.png`) })
if (over.some((x) => x > 1)) throw new Error(`content taller than its page: ${over}`)
await p.pdf({ path: resolve(here, 'aurelia-simulation-9-10.pdf'), preferCSSPageSize: true, printBackground: true })
if (png > 0) { await p.setViewportSize({ width: 1123, height: 794 * 4 }); await p.evaluate(() => { document.body.style.cssText = 'display:grid;grid-template-columns:1123px 1123px;zoom:.5' }); await p.screenshot({ path: resolve(process.argv[png + 1], 'pdf-sheet.png'), fullPage: true }) }
await b.close()
console.log('wrote aurelia-simulation-9-10.pdf')
