// Builds aurelia-chat-content.pdf (A4 landscape): everything the chat can give back, read from registry.json.
// registry.json is a copy of REGISTRY in src/interactions/registry.ts (title, need, says, back, never, status, card, ai).
//   node docs/reports/chat-content/build-pdf.mjs [--png <folder>]
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chapter, reply, replyCached } from '../usage-cost/model.mjs'
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../..')
const reg = JSON.parse(readFileSync(resolve(here, 'registry.json'), 'utf8'))
const b64 = (p) => readFileSync(p).toString('base64')
const font = b64(resolve(root, 'public/fonts/mulish-variable.woff2')), mark = b64(resolve(root, 'src/assets/aurelia-mark.png'))
const eur = (x, d = 2) => '€' + x.toFixed(d)
// What each answer leaves behind. Ours, written from the cards (src/interactions/cards).
const MADE = { note: ['file', 'A PDF to take to a doctor or therapist'], plan: ['file', 'The plan as a PDF'], reminder: ['file', 'A calendar file'], message: ['text', 'A message to copy and send'], worry: ['text', 'The worry, written and put away'], keep: ['text', 'A line kept for later'], week: ['view', 'The week, from their own check-ins'], practice: ['guide', 'A practice, line by line'], breathe: ['guide', 'A minute of breathing'], night: ['guide', 'A plan for being awake'], tonight: ['guide', 'Tonight’s chapter, ready to play'], session: ['media', 'A session with voice, picture and music'] }
const KIND = { file: 'A file to keep', text: 'Words to keep', view: 'A view', guide: 'Guided, in the chat', media: 'Sound and picture', card: 'A card to tap', words: 'Words only' }
const kind = (e) => MADE[e.id]?.[0] ?? (e.card ? 'card' : 'words')
const count = (k) => reg.filter((e) => kind(e) === k).length
const TOTAL = 5
const page = (n, title, lead, body, foot) => `<section><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${n} / ${TOTAL}</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${foot}</footer></section>`
const works = reg.filter((e) => e.status === 'works').length
const p1 = page(1, 'What the chat can give back', `Every kind of answer in Aurelia's chat today: ${reg.length} of them, ${works} working.`,
  `<div class="three"><div class="card on"><h2>Things to keep</h2><b class="huge">${count('file') + count('text')}</b><span>${count('file')} files (PDF, calendar) and ${count('text')} pieces of writing</span></div>
  <div class="card on"><h2>Guided in the chat</h2><b class="huge">${count('guide')}</b><span>a practice, breathing, a night plan, tonight's chapter</span></div>
  <div class="card on"><h2>Sound and picture</h2><b class="huge">${count('media')}</b><span>the session maker. Today an example recording plays</span></div></div>
  <div class="answer gap"><b>Today all of it is made by set rules in the phone. No AI writes any of it yet.</b><span>That is why it is safe to show and costs nothing to run. With the mini backend, AI writes the words and makes the voice, picture and music: page 5.</span></div>
  <div class="two gap"><div class="card"><h2>The rest</h2><p>${count('card')} answers are cards to tap (safety, choices, plan settings, health notes), ${count('view')} is a view of the week, ${count('words')} are words only.</p></div>
  <div class="card"><h2>One rule before everything</h2><p>Whatever is typed is first checked for signs of risk. If there are any, the answer is help from a person, and nothing else is offered.</p></div></div>`,
  'Read from the same list the app uses, so this cannot describe something the chat does not do. Staging only, design 18 and later.')
const needs = [...new Set(reg.map((e) => e.need))]
const groups = [needs.slice(0, 4), needs.slice(4, 7), needs.slice(7)]
const row = (e) => `<tr><th>${e.title}${e.status !== 'works' ? ' <i class="ex">example</i>' : ''}</th><td class="say">“${e.says[0]}”</td><td>${e.back}</td><td><i class="k k-${kind(e)}">${KIND[kind(e)]}</i>${MADE[e.id] ? `<small>${MADE[e.id][1]}</small>` : ''}</td></tr>`
const table = (ns) => ns.map((n) => `<tr class="g"><td colspan="4">${n}</td></tr>${reg.filter((e) => e.need === n).map(row).join('')}`).join('')
const list = (n, ns) => page(n, ns.map((x) => x.replace(' (older)', '')).join(' · '), 'What a person says, what comes back, and what it leaves them with.', `<table class="list"><thead><tr><th>Answer</th><th>They say</th><th>What comes back</th><th>What is made</th></tr></thead><tbody>${table(ns)}</tbody></table>`, 'One example sentence each; the chat knows several ways of saying it.')
const p6 = page(5, 'What becomes generated with the mini backend', 'Today: rules, and one example recording. Next: AI writes and makes these, for each person.',
  `<table class="list"><thead><tr><th>Content</th><th>Today</th><th>With the mini backend</th><th>Cost, about</th></tr></thead><tbody>
  <tr><th>The coach's reply</th><td>Chosen from set answers by word lists</td><td>Written by AI, with the AI brain's plan, health rules and safety rules</td><td>${eur(reply, 3)} a reply; ${eur(replyCached, 3)} when tuned</td></tr>
  <tr><th>The words of a chapter</th><td>A set script, timed to the minutes chosen</td><td>Written by AI for this person and this night</td><td>inside a chapter</td></tr>
  <tr><th>The voice</th><td>None: lines on the screen, a looped sound</td><td>A 10-minute voice recording</td><td rowspan="2">${eur(chapter('own'))} a new chapter</td></tr>
  <tr><th>The picture</th><td>A photo from a fixed set</td><td>A picture made for the chapter</td></tr>
  <tr><th>The music</th><td>Sounds made in the browser</td><td>From ten shared tracks; new music each time is possible</td><td>${eur(chapter('all'))} a chapter with new music</td></tr>
  <tr><th>Files (PDF, calendar, message)</th><td>Made in the phone from their own answers</td><td>The same. No AI needed</td><td>nothing</td></tr></tbody></table>
  <div class="answer gap"><b>The safety check, the health rules and the files stay as rules.</b><span>AI adds the words, the voice, the picture and the music. What must never go wrong is not left to it.</span></div>`,
  'Costs from the mini-backend report (listed prices, not measured). Nothing here is built or switched on yet.')
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Aurelia: what the chat can give back</title><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 900}
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font:400 12pt/1.4 M;color:#2b1a0b}
section{width:297mm;height:210mm;padding:12mm 16mm 8mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:#fbf7f0}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:10px}header img{height:26px}h1{font-size:24pt;font-weight:500;line-height:1.15;margin:0;flex:1;letter-spacing:-.01em}.pn{font-size:9pt;color:#8c7b69}
.lead{margin:5px 0 0;color:#6b5a49;font-size:13pt}main{flex:1;min-height:0;margin-top:6mm}footer{font-size:9pt;color:#7a6a58;padding-top:6px}
h2{font-size:13.5pt;font-weight:700;margin:0 0 8px}p{margin:0}table{border-collapse:collapse;width:100%}td,th{text-align:left;vertical-align:top}
.gap{margin-top:6mm}.two{display:grid;grid-template-columns:1fr 1fr;gap:7mm}.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6mm}
.card{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:14px 18px}.card.on{border:2px solid #f2b705;background:#fffdf8}.huge{font-size:44pt;font-weight:800;line-height:1.05;display:block}.card span{font-size:12.5pt;color:#6b5a49}
.answer{background:#fff3d6;border:2px solid #f2b705;border-radius:14px;padding:12px 18px}.answer b{display:block;font-size:16pt;font-weight:700}.answer span{color:#4b3a29}
.list{background:#fff;border:1px solid #efe4d3;border-radius:14px;border-collapse:separate;border-spacing:0;overflow:hidden}.list th,.list td{padding:6px 12px;border-bottom:1px solid #f3eadb;font-size:10.5pt;line-height:1.3}.list tr:last-child>*{border-bottom:0}.list thead th{background:#f6eee1;font-size:10pt;color:#6b5a49}.list tbody th{width:20%;font-weight:700}.list .g td{background:#ffe9b0;font-weight:700;font-size:10pt;padding:4px 12px}.say{width:20%;color:#6b5a49;font-style:italic}.list td:last-child{width:20%}
i{font-style:normal}.k{display:inline-block;font:700 8.5pt M;border-radius:20px;padding:2px 9px;background:#f3eadb;color:#5a4630}.k-file,.k-text{background:#ffe9b0;color:#7a4b00}.k-guide{background:#e4f1e2;color:#22632a}.k-media{background:#fbdcd3;color:#8f2412}small{display:block;font-size:9pt;color:#6b5a49;margin-top:2px}.ex{font:600 8pt M;color:#8f2412}
</style><body>${p1}${groups.map((g, i) => list(i + 2, g)).join('')}${p6}</body></html>`
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const pg = await browser.newPage(); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready)
const over = await pg.$$eval('main', (ms) => ms.map((m, i) => (m.scrollHeight > m.clientHeight + 1 ? `${i + 1} (+${m.scrollHeight - m.clientHeight}px)` : 0)).filter(Boolean))
await pg.pdf({ path: resolve(here, 'aurelia-chat-content.pdf'), preferCSSPageSize: true, printBackground: true })
const png = process.argv.indexOf('--png')
if (png > 0) { await pg.setViewportSize({ width: 1123, height: 794 }); const s = await pg.$$('section'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `${process.argv[png + 1]}/p${i + 1}.png` }) }
await browser.close(); console.log(over.length ? `OVERFLOW ${over}` : 'ok'); process.exit(0)
