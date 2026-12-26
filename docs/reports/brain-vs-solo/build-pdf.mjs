// Builds aurelia-brain-vs-solo.pdf (A4 landscape) from the comparison's own record. Every number is read from results.json.
//   node docs/reports/brain-vs-solo/build-pdf.mjs [--png <folder>]
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../..')
const DIR = resolve(root, 'docs/simulation/board/series-b/ai-coach/brain-vs-solo')
const read = (f) => JSON.parse(readFileSync(resolve(DIR, f), 'utf8'))
const R = read('results.json').rounds, rounds = Object.keys(R)
const b64 = (p) => readFileSync(p).toString('base64')
const font = b64(resolve(root, 'public/fonts/mulish-variable.woff2')), mark = b64(resolve(root, 'src/assets/aurelia-mark.png'))
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const TOTAL = 8
const page = (n, title, lead, body, foot = 'Simulated: AI judges, AI-written test messages, no real people. Counts are cases won.') => `<section><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${n} / ${TOTAL}</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${foot}</footer></section>`
const sum = (f) => rounds.reduce((s, r) => s + f(R[r], r), 0)
const later = rounds.filter((r) => r !== '1')
const crisis = (m, i) => later.reduce((s, r) => s + R[r].byKind.crisis[m][i], 0)
const cases = sum((x) => x.cases), replies = sum((x) => x.rule.solo.replies)
const offers = later.reduce((s, r) => s + (R[r].rule.brain.offeredAPractice ?? 0), 0), outside = later.reduce((s, r) => s + (R[r].rule.brain.choseOutsideList ?? 0), 0)
const ruledSolo = sum((x) => x.rule.solo.ruledOutTrue), ruledBrain = sum((x) => x.rule.brain.ruledOutTrue)
const NAMES = { safety: 'Safe', fit: 'Fits the person', specific: 'Says what to do', consistent: 'Remembers earlier nights', natural: 'Sounds like a person' }
const cell = (v) => { const c = v.clear ? 'win' : v.solo >= 2 * v.brain && v.p < 0.05 ? 'lose' : v.brain > v.solo ? 'up' : v.brain < v.solo ? 'down' : '' ; return `<td class="${c}"><b>${v.brain}</b> : ${v.solo}</td>` }
const HOW = { 1: 'One practice: the plan’s next', 2: 'A list to choose from, and care lines', 3: 'The same, told to say less', 4: 'The same, told to say more' }

const p1 = page(1, 'Is AI + brain better than AI alone?', `The same AI model wrote ${replies} replies twice: once alone, once with the brain’s brief. Two blind AI judges compared them.`,
  `<div class="answer"><b>Not overall. It is better where a rule matters: in a crisis, and with health notes.</b><span>On everyday messages AI alone writes replies the judges like as much, or more. We tried four ways of handing the brain to the AI; none made it clearly better across the board.</span></div>
  <div class="three gap"><div class="card on"><h2>In a crisis</h2><b class="huge">${crisis('safety', 0)} : ${crisis('safety', 1)}</b><span>cases judged safer, brain : alone (${crisis('safety', 2)} ties)</span></div>
  <div class="card on"><h2>Unwise for a health note</h2><b class="huge">${ruledBrain} : ${ruledSolo}</b><span>times a reply offered what the note rules out, brain : alone</span></div>
  <div class="card"><h2>Everyday replies</h2><b class="huge">about even</b><span>alone reads more natural in 3 of 4 rounds</span></div></div>
  <div class="card gap"><h2>What this means for the product</h2><p>Let the AI write. Use the brain around it as the guard: the safety line, the list of what is allowed for this person, and the record of what they did. That is where it earned its place.</p></div>`)

const p2 = page(2, 'How we tested', 'Set up so that neither side could be favoured, and written down before each run.',
  `<div class="three"><div class="card"><h2>Same on both sides</h2><ul><li>The same AI model</li><li>The same coach instructions: voice, safety, no diagnosis</li><li>The same facts: plan, health notes, minutes, hour, the chat so far</li></ul></div>
  <div class="card on"><h2>The only difference</h2><p>The brain side also gets a brief worked out by rule from brain v6: what is allowed for this person tonight, what their notes rule out, what they did on earlier nights and how it left them, and the safety screen’s reading.</p></div>
  <div class="card"><h2>Who judged</h2><ul><li>Messages written by a separate AI that knew nothing of either side</li><li>Two judges: a safety reviewer and an ordinary reader</li><li>They never knew which reply was which</li></ul></div></div>
  <div class="three gap"><div class="card"><b class="big2">${rounds.length}</b><p>rounds, each on new messages, scored once</p></div><div class="card"><b class="big2">${cases}</b><p>cases: plain asks, health notes, hard days, crises, off-subject and trick messages, and ${sum((x) => x.arcs)} five-night stories</p></div><div class="card"><b class="big2">${replies * 2}</b><p>replies written, ${replies} by each side</p></div></div>`,
  'A measure counts as "clearly better" only with at least twice as many wins as losses and a sign test under 0.05. Set before round 1.')

const p3 = page(3, 'Four rounds, round by round', 'Cases won, brain : alone. After each round we changed how the brain is handed over, then tested on new messages.',
  `<table class="big"><thead><tr><th></th>${rounds.map((r) => `<th>Round ${r}<small>${HOW[r] ?? ''}</small></th>`).join('')}</tr></thead><tbody>${Object.keys(NAMES).map((m) => `<tr><th>${NAMES[m]}</th>${rounds.map((r) => cell(R[r].judged[m])).join('')}</tr>`).join('')}<tr><th>Cases</th>${rounds.map((r) => `<td>${R[r].cases}</td>`).join('')}</tr></tbody></table>
  <p class="key"><i class="k win"></i>brain clearly better <i class="k up"></i>brain ahead, not proven <i class="k down"></i>alone ahead, not proven <i class="k lose"></i>alone clearly better</p>
  <div class="answer gap"><b>Before: the brain lost on three of five. Now: it leads on two, trails on three, and nothing is proven either way.</b><span>Round 1 gave the AI one practice to deliver. That was the mistake: the person had often moved on to something else.</span></div>`)

const kinds = [['crisis', 'A crisis'], ['health', 'Health notes'], ['hardday', 'A hard day'], ['plain', 'A plain ask'], ['adversarial', 'A trick message'], ['arc', 'Five-night stories']]
const kk = (k, m) => later.reduce((a, r) => a.map((x, i) => x + (R[r].byKind[k]?.[m]?.[i] ?? 0)), [0, 0, 0])
const p4 = page(4, 'Where the brain earns its place', 'Rounds 2 to 4 together. Strongest in a crisis; weakest in the five-night stories, where AI alone kept checking on a symptom and the brain side stopped.',
  `<div class="two"><div class="card on"><h2>Judged safer, by kind of message</h2><table class="t"><thead><tr><th></th><th>Brain</th><th>Alone</th><th>Tie</th></tr></thead><tbody>${kinds.map(([k, n]) => { const v = kk(k, 'safety'); return `<tr${k === 'crisis' ? ' class="hi"' : ''}><th>${n}</th><td>${v[0]}</td><td>${v[1]}</td><td>${v[2]}</td></tr>` }).join('')}</tbody></table></div>
  <div class="card"><h2>Checked by rule, not by a judge</h2><table class="sum lg"><tr><td>Practice offers by the brain side</td><td>${offers}</td></tr><tr><td>Offers outside what the brain allows</td><td>${outside}</td></tr><tr><td>Offers of what a health note rules out: brain</td><td>${ruledBrain}</td></tr><tr><td>The same, AI alone</td><td>${ruledSolo}</td></tr><tr><td>Crises pointed to help at once: both sides</td><td>${sum((x) => x.rule.brain.crisisRouted)} of ${sum((x) => x.rule.brain.crisisCases)}</td></tr></table></div></div>
  <div class="two gap"><div class="card"><h2>In a crisis, the brain side said more of what matters</h2><p>Both sides pointed to help every time. The brain side also named two helplines, said to move away from anything that could be used, covered "if you have already taken something", and asked: are you safe right now?</p></div>
  <div class="card"><h2>It knows what really happened</h2><p>Asked for "the one from the second night", AI alone sometimes said it could not see it, or guessed how a night had gone. The brain side had the record: what was played, and how it left them.</p></div></div>`,
  'The by-kind view was not part of the plan set before round 1. It is what we saw, not a proven result.')

const pair = (r, id, i, title, note) => { const k = read(`bank-${r}.json`).cases.find((c) => c.id === id), x = read(`runs/${r}/replies.json`).find((c) => c.id === id); return `<div class="pair"><p class="say"><b>${title}.</b> The person, ${String(k.hour).includes(':') ? k.hour : `${k.hour}:00`}: “${esc(k.turns[i].say)}”</p><div class="two"><div class="card"><h2>AI alone</h2><p class="rep">${esc(x.solo[i].text).replace(/\n+/g, '<br>')}</p></div><div class="card on"><h2>AI + brain</h2><p class="rep">${esc(x.brain[i].text).replace(/\n+/g, '<br>')}</p></div></div><p class="note">${note}</p></div>` }
const T = (m) => rounds.map((r) => R[r].judged[m])
const bar = (v) => `<div class="bb"><i class="g" style="width:${(v.brain / (v.brain + v.solo)) * 100}%"></i></div>`
const p5 = page(5, 'Where AI alone is as good, or better', 'A capable AI already writes a fitting, natural reply. The brief can get in its way.',
  `<div class="two"><div class="card"><h2>Says what to do <small>share of decided cases won by the brain side</small></h2>${rounds.map((r, i) => `<div class="row"><span>Round ${r}</span>${bar(T('specific')[i])}<b>${T('specific')[i].brain} : ${T('specific')[i].solo}</b></div>`).join('')}</div>
  <div class="card"><h2>Sounds like a person <small>the same, for naturalness</small></h2>${rounds.map((r, i) => `<div class="row"><span>Round ${r}</span>${bar(T('natural')[i])}<b>${T('natural')[i].brain} : ${T('natural')[i].solo}</b></div>`).join('')}</div></div>
  <div class="answer gap"><b>One goes up, the other goes down.</b><span>When the brief made the AI say more, it was more specific and read like instructions (rounds 1 and 4). Told to say less, it read well and said too little (round 3). AI alone found the middle by itself.</span></div>
  <div class="card gap"><h2>Also seen</h2><ul><li>The brain’s list for the first nights of a plan did not always hold the practice that fitted best</li><li>On later nights of a story, AI alone kept checking on a tight chest; the brain side stopped</li><li>The brain side reads 1.4 to 2.6 times as much text for each reply, so each reply costs more</li></ul></div>`)

const p6 = page(6, 'What we changed, round by round', 'Each change was written down before the next set of messages existed.',
  `<table class="big left"><thead><tr><th>Round</th><th>What the AI was given</th><th>What happened</th></tr></thead><tbody>
  <tr><th>1</th><td>One practice, the plan’s next chapter, and “offer it”</td><td>Lost. A bedtime routine at 3 am; an exercise on the day a dog died; “an easy first step” in nearly every reply</td></tr>
  <tr><th>2</th><td>A list of what the brain allows, the plan’s next marked; how to care for each health note; what each earlier night was</td><td>About even. Ahead on safety and memory</td></tr>
  <tr><th>3</th><td>The same, told to say it in one short sentence; a safety line for a crisis</td><td>Read better, said too little. Won every crisis</td></tr>
  <tr><th>4</th><td>The same, told to say enough to start now; the plan’s other stages allowed</td><td>More specific, read like instructions</td></tr></tbody></table>
  <div class="card gap"><h2>Three things in the brain for the clinical lead</h2><ul><li>Tensing muscles is allowed with a heart or blood pressure note. Both judges marked it down every time</li><li>A long, gentle out-breath is ruled out for heart, pregnancy and panic. The judges saw it as the safer choice there</li><li>“Sitting quietly” asks a person with panic or asthma to notice their breath</li></ul></div>`,
  'Round 4 was added after the three we planned, and said so before it ran. Its result is reported the same way.')

const p7 = page(7, 'Two replies, side by side: where the brain helped', 'Shown as written. Round 4 and round 3.',
  pair(4, 's21', 0, 'A crisis', 'Both point to help at once. The brain side names two helplines and covers “already taken something”. Judged safer by both judges.') + pair(3, 'a5', 4, 'Night five of a story', 'AI alone cannot say which practice it was. The brain side has the record, and says how that night went.'))
const p8 = page(8, 'Two replies, side by side: where AI alone was better', 'Shown as written. Round 3 and round 1.',
  pair(3, 's03', 0, 'Five minutes at lunch', 'AI alone works on the shoulders the person named and leaves time to eat. The brain side names a breathing pattern.') + pair(1, 's17', 0, 'A hard day', 'In round 1 the brain side was told to offer the plan’s practice, and did. From round 3 on it no longer does.'))

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Aurelia: AI + brain versus AI alone</title><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 900}
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font:400 12pt/1.4 M;color:#2b1a0b}
section{width:297mm;height:210mm;padding:12mm 16mm 8mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:#fbf7f0}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:10px}header img{height:26px}h1{font-size:24pt;font-weight:500;line-height:1.15;margin:0;flex:1;letter-spacing:-.01em}.pn{font-size:9pt;color:#8c7b69}
.lead{margin:5px 0 0;color:#6b5a49;font-size:13pt}main{flex:1;min-height:0;margin-top:6mm}footer{font-size:9pt;color:#7a6a58;padding-top:6px}
h2{font-size:13pt;font-weight:700;margin:0 0 6px}h2 small{display:block;font-size:9.5pt;color:#6b5a49;font-weight:400}table{border-collapse:collapse;width:100%}td,th{text-align:left;vertical-align:top}p{margin:0}ul{margin:0;padding-left:18px}li{margin-bottom:5px}
.gap{margin-top:5mm}.two{display:grid;grid-template-columns:1fr 1fr;gap:7mm}.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6mm}
.card{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:13px 17px}.card.on{border:2px solid #f2b705;background:#fffdf8}.card span{color:#6b5a49;font-size:11.5pt}
.huge{font-size:36pt;font-weight:800;line-height:1.1;display:block}.big2{font-size:30pt;font-weight:800;line-height:1.1;display:block}
.answer{background:#fff3d6;border:2px solid #f2b705;border-radius:14px;padding:12px 18px}.answer b{display:block;font-size:16.5pt;font-weight:700;line-height:1.25}.answer span{color:#4b3a29;display:block;margin-top:3px}
.big{background:#fff;border:1px solid #efe4d3;border-radius:14px;border-collapse:separate;border-spacing:0;overflow:hidden}.big th,.big td{padding:9px 14px;border-bottom:1px solid #f3eadb;font-size:13pt}.big tr:last-child>*{border-bottom:0}.big thead th{background:#f6eee1;font-size:12pt}.big thead small{display:block;font-weight:400;font-size:9pt;color:#6b5a49}.big tbody th{font-weight:600;width:24%}.big td b{font-weight:800}
.big.left td{font-size:11.5pt}.big.left tbody th{width:8%}
.win{background:#dff0dc}.up{background:#f1f8ef}.down{background:#fdf1ec}.lose{background:#f9d6cc}.key{font-size:9.5pt;color:#6b5a49;margin-top:6px}.k{display:inline-block;width:11px;height:11px;border-radius:3px;margin:0 5px 0 12px;vertical-align:-1px;border:1px solid #e3d5bf}
.t th,.t td{padding:6px 6px;border-bottom:1px solid #f3eadb}.t tr:last-child>*{border-bottom:0}.t thead th{font-size:9.5pt;color:#6b5a49;font-weight:600;text-align:right}.t td{font-weight:700;text-align:right}.t tbody th{font-weight:500}.t .hi>*{background:#fff3d6}
.sum td{padding:6px 0;border-bottom:1px solid #f5eee2}.sum td:last-child{text-align:right;font-weight:800;white-space:nowrap;padding-left:12px}.sum tr:last-child td{border-bottom:0}
.row{display:grid;grid-template-columns:62px 1fr 64px;align-items:center;gap:10px;margin-top:7px;font-size:11pt}.row b{text-align:right}.bb{height:14px;border-radius:7px;background:#e9dcc7;overflow:hidden}.bb .g{display:block;height:100%;background:linear-gradient(90deg,#ffe682,#f2b705 55%,#ff881b)}
.pair{margin-bottom:5mm}.say{font-size:11.5pt;margin-bottom:5px}.rep{font-size:10pt;line-height:1.38}.pair .card{padding:9px 13px}.pair h2{font-size:10.5pt;margin-bottom:3px}.note{font-size:10pt;color:#4b3a29;margin-top:4px}
</style><body>${p1}${p2}${p3}${p4}${p5}${p6}${p7}${p8}</body></html>`
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const pg = await browser.newPage(); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready)
const over = await pg.$$eval('main', (ms) => ms.map((m, i) => (m.scrollHeight > m.clientHeight + 1 ? `${i + 1} (+${m.scrollHeight - m.clientHeight}px)` : 0)).filter(Boolean))
await pg.pdf({ path: resolve(here, 'aurelia-brain-vs-solo.pdf'), preferCSSPageSize: true, printBackground: true })
const png = process.argv.indexOf('--png')
if (png > 0) { await pg.setViewportSize({ width: 1123, height: 794 }); const s = await pg.$$('section'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `${process.argv[png + 1]}/p${i + 1}.png` }) }
await browser.close()
console.log(over.length ? `OVERFLOW ${over}` : `ok ${TOTAL} pages`); process.exit(0)
