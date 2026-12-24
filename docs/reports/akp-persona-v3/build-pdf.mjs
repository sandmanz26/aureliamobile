// Builds aurelia-akp-persona-v3.pdf (A4 landscape, 8 pages): brain v5 and persona set v3 (J501), short and visual.
//   node docs/reports/akp-persona-v3/build-pdf.mjs
// Every number is read from the built files (graph/brain-v5, personas/v3); nothing is measured here.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { timeline } from '../../simulation/board/series-b/lib/world/brain-v5-timed.mjs'
import { life, personOf } from '../../simulation/personas/v3/behaviour.mjs'
import { scoreSample } from '../../simulation/personas/v3/sample.mjs'

const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../..')
const J = (f) => JSON.parse(readFileSync(resolve(root, 'docs/simulation', f), 'utf8'))
const B = 'board/series-b/graph/brain-v5/'
const H = J(`${B}harness.json`).summary, X = J(`${B}changes.json`), cat = J(`${B}catalogue.json`), tim = J(`${B}timed-sample.json`), M = J('personas/v3/generated/set.json').measure, S = J('personas/v3/sample/sample.json').people, sc = scoreSample(S)
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const pc = (x) => `${Math.round(x * 100)}%`
const font = readFileSync(resolve(root, 'public/fonts/mulish-variable.woff2')).toString('base64')
const mark = readFileSync(resolve(root, 'src/assets/aurelia-mark.png')).toString('base64')
const N = 8, r1 = (x) => (Math.round(x * 10) / 10).toFixed(1)
const page = (n, title, lead, body, src) => `<section class="p${n}"><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${n} / ${N}</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${src}</footer></section>`
const bar = (label, pct, value, cls = '') => `<div class="br"><span class="bl">${label}</span><span class="tr"><span class="fl ${cls}" style="width:${pct}%"></span></span><b>${value}</b></div>`
const pair = (label, a, b, max, f = (x) => x) => `<div class="pr"><div class="pl">${label}</div><div class="pb">${bar('Before', (100 * a) / max, f(a), 'old')}${bar('Now', (100 * b) / max, f(b))}</div></div>`
const what = (name, plain, was, did, now, nums) => `<div class="blk"><div class="bh"><h2>${name}</h2><p>${plain}</p></div>
    <div class="flow"><div class="was"><b>Before</b><p>${was}</p></div><i>→</i><div class="did"><b>What we did</b><p>${did}</p></div><i>→</i><div class="res"><b>Now</b><p>${now}</p></div></div>
    <div class="nums">${nums.map(([a, b, l]) => `<div><span>${a} →</span> <b>${b}</b><small>${l}</small></div>`).join('')}</div></div>`
const h3 = X.health.bank3, num = (x) => +x.split('/')[0]

const p1 = page(1, 'What we improved', 'The coach’s knowledge, and the people who test it. All simulated: nothing is live yet.',
  what('AKP', 'What the coach can suggest, and to whom.', 'It often missed what people said about their health, and after a “no” it offered more of the same.', 'Taught it to read health answers, change direction after a no, and guide a practice second by second.', 'It hears more, listens to a no, and people can do the practice from the screen.',
    [[num(h3.v4), num(h3.v5), 'of 100 health replies read correctly'], [H.afterNo.v4.otherKind, `${H.afterNo.v5.otherKind} of ${H.afterNo.v5.otherKindOf}`, 'a different kind after a no'], [0, Object.keys(J(`${B}timed-practices.json`).practices).length, 'practices with timed lines']])
  + what('Personas', 'Fictional users who chat with the coach before real people do.', 'They came almost every day, answered nearly everything, and all felt better at the same rate.', 'Fixed rules now decide if they come, answer or play. The AI only writes their words.', 'They miss days, ignore questions, stop, and come back.',
    [[M.v2.people, M.v3all.people, 'people'], [pc(M.v2.came.mean), pc(M.v3same.came.mean), 'of days they open the app'], [r1(sc.v2.own), `${r1(sc.v3.own)} of 5`, '“sounds like this one person”']]),
  'Sources: REPORT.md §1. Health: messages written by a separate AI, scored once. “Sounds like”: AI judge, blind, 12 people. After a no: the brain on its own.')

const card = (h, q, w, g) => `<div class="card"><h2>${h}</h2><div class="q">${q}</div><div class="w"><b class="t">Before</b>${w}</div><div class="g"><b class="t">Now</b>${g}</div></div>`
const p2 = page(2, 'AKP: it hears what people say about their health', 'The coach asks once. What people type back is rarely a clear yes or no.',
  `<div class="hear">${card('A condition', '“got asthma, had it since school”', 'Not noticed by our own check. Breathing practices stayed on the list.', 'Noted. Breathing practices are gone.')}
   ${card('Not an answer', '“i keep going back over it”', '“Back” was taken for a health answer.', 'Still open. Only practices that are safe for everyone.')}
   ${card('Somebody else', '“my son has asthma so we were up”', 'Taken as the person’s own answer.', 'Somebody else’s asthma. Still open.')}</div>
   <div class="big"><div><span>${num(h3.v4found)} →</span> <b>${num(h3.v5found ?? h3.found)}</b> <span>of 39</span><small>health conditions noticed</small></div><div><span>15 →</span> <b>${cat.conditions.length}</b><small>conditions it works around. New: panic, bipolar, psychosis, eating disorder, low vision</small></div><div><span>${r1(H.room.v4[3].beforeHealth.meanTypes)} →</span> <b>${r1(H.room.v5[3].beforeHealth.meanTypes)}</b><small>kinds of practice ready before they answer</small></div></div>`,
  'The three messages are test lines. Numbers: 100 other messages by a separate AI, scored once. In a chat the AI can also note a condition itself.')

const p3 = page(3, 'AKP: after a no, it changes direction', 'The same no can mean three different things.',
  `<div class="hear">${card('Sofia, stressed', '“bit long”', 'Slow breathing, 4 min', 'Slow breathing, 3 min. Nothing longer for a week.')}
   ${card('Marcus, angry', '“I want to move”', 'Naming the feeling, 2 min', 'Moving a little, 5 min')}
   ${card('Lola, sore knees', '“not my thing”', 'Gentle yoga or tai chi, 10 min', 'Tense and release, 8 min. Gently, no sore joints.')}</div>
   <div class="big"><div><span>${H.afterNo.v4.otherKind} →</span> <b>${H.afterNo.v5.otherKind}</b> <span>of ${H.afterNo.v5.otherKindOf}</span><small>times it offers another kind</small></div><div><span>${H.afterNo.v4.shortKept} →</span> <b>${H.afterNo.v5.shortKept}</b> <span>of ${H.afterNo.v5.long}</span><small>times it stays short after “too long”</small></div><div><span>${H.afterNo.v4.moveFirst} →</span> <b>${H.afterNo.v5.moveFirst}</b> <span>of ${H.afterNo.v5.move}</span><small>times it brings something active when asked</small></div></div>`,
  'Source: brain v5 harness, twenty test people, the brain on its own. In the last two simulations the app already left out the exact practice that was refused.')

const tl = timeline('pmr', 3, ['pain'])
const mm = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const p4 = page(4, 'AKP: a practice you can follow', 'Before: a list to read. Now: one line at a time, for exactly the minutes they choose.',
  `<div class="two"><div class="half"><h2>Before</h2><p class="old2">${esc(cat.arch.pmr.l).replace(/ (\d)\. /g, '<br>$1. ')}</p><p class="cap">All at once, and you count the seconds yourself.</p></div>
   <div class="half now"><h2>Now <small>Tense and let go, 3 min, for sore joints</small></h2><div class="tl">${tl.slice(0, 10).map((x) => `<i>${mm(x.at)}</i><span>${esc(x.say)}</span>`).join('')}</div></div></div>
   <div class="big"><div><span>${r1(tim.summary.v4.follow)} →</span> <b>${r1(tim.summary.v5.follow)}</b> <span>of 5</span><small>easy to follow on a phone</small></div><div><span>${r1(tim.summary.v4.kind)} →</span> <b>${r1(tim.summary.v5.kind)}</b> <span>of 5</span><small>calm and human</small></div><div><b>${pc(H.v5.timed)}</b><small>of what people are offered first has timed lines</small></div></div>`,
  'Scores: an AI judge that did not know which was which, 12 practices. No breath holds. Every practice says how to stop.')

const f = (h, p, d) => `<div><h2>${h}</h2><p>${p}</p><p class="d">${d}</p></div>`
const p5 = page(5, 'AKP: what new research changed', `${J(`${B}evidence.json`).count} new sources, each one opened and checked against its own summary.`,
  `<div class="find">${f('Anger', '154 studies: calming the body helps. Hitting a bag or running it off does not.', 'Slow breathing moves up for anger.')}
   ${f('Sleep', '241 trials: changing thoughts about sleep and getting up when awake help. Relaxing may not.', 'Relaxing moves down for sleep.')}
   ${f('Low mood', '75 trials on walking, 20 on enjoying one good moment: both help.', 'Moving and savouring move up.')}
   ${f('Loneliness', '40 trials: doing something alone on a phone changes little.', 'It now also suggests planning a contact with one person.')}</div>`,
  'Sources: Kjærvik & Bushman 2024; Furukawa 2024; walking review 2024; savouring review 2026; digital loneliness review 2025. All 29 are in REPORT.md. A clinician still has to review them.')

const W = ['bea', 'arjun', 'priya', 'craig', 'marcus', 'rafi']
const grid = W.map((id) => { const p = personOf(id), L = life(p, 'pdf', 14).days; return `<b>${p.name}</b>${L.map((d) => `<i class="${d.present ? 'on' : ''}"></i>`).join('')}` }).join('')
const p6 = page(6, 'Personas: they do not always come', 'Before, the test users opened the app almost every day. Real people do not.',
  `<div class="half"><h2>Fourteen days, one simulation <small>gold = opened the app</small></h2><div class="days"><span></span>${Array.from({ length: 14 }, (_, i) => `<em>${i + 1}</em>`).join('')}${grid}</div></div>
   <div class="two"><div class="half">${pair('Days they open the app', M.v2.came.mean, M.v3same.came.mean, 1, pc)}${pair('Check-ins they leave open', M.v2.missed.mean, M.v3same.missed.mean, 0.4, pc)}</div>
   <div class="half"><div class="pl">Feel better after a practice, by person</div><p class="cap" style="font-size:14pt">Before: <b>${pc(M.v2.better.lo)} to ${pc(M.v2.better.hi)}</b>, nearly the same for all.</p><p class="cap" style="font-size:14pt">Now: <b>${pc(M.v3same.better.lo)} to ${pc(M.v3same.better.hi)}</b>. What helps one does not help another.</p></div></div>`,
  'Simulated with the same twenty people, 20 runs each, first eight days. The sizes are our assumptions, set between app-store use and paid studies.')

const G = { ingrid: 'Back from a five-day retreat with a group. The calm is fading.', priya: 'Stopped using the app in summer. Now she is back and hopes nobody mentions it.', nadia: 'Cares for her mother, who has dementia. Never ten minutes to herself.', joseph: 'A mason with a bad back. Reading is hard for him, and he hides it.', craig: 'A farmer who makes everything sound small.', camille: 'Already sees a therapist. Breathing exercises set off her panic.' }
const p7 = page(7, 'Personas: six new people', 'Each one is somebody we were not testing with.',
  `<div class="ppl">${Object.entries(G).map(([id, t]) => { const p = personOf(id); return `<div><h2>${p.name}, ${p.age}</h2><small>${esc(p.place.split(', ').slice(-2).join(', ').replace('New South Wales, ', ''))}</small><p>${t}</p><div class="q">“${esc(p.need.statedWords)}”</div></div>` }).join('')}</div>`,
  'All six are fictional. Full sheets: docs/simulation/personas/v3/sheets.')

const talk = (id, set) => S[id][set].map((x) => `${x.coach.map((c) => (/^\[Card\]/.test(c) ? '' : `<div class="ai">${esc(c)}</div>`)).join('')}${x.person ? x.person.map((l) => (/^\[/.test(l) ? `<div class="tapd">${esc(l.replace(/[[\]]/g, ''))}</div>` : `<div class="me">${esc(l)}</div>`)).join('') : '<div class="none">no answer</div>'}`).join('')
const box = (id, note) => `<div class="talk"><div class="day">${personOf(id).name}, ${personOf(id).age}</div>${talk(id, 'v3')}<p class="see">${note}</p></div>`
const p8 = page(8, 'Sample chats', 'The coach’s lines are the same for everyone. The people are not.',
  `<div class="two" style="grid-template-columns:repeat(3,1fr)">${box('nadia', 'Skips a question, then says what matters.')}${box('priya', 'Tells it from her side.')}${box('jay', 'Asks back, or taps.')}</div>`,
  'Real lines from a small test (12 people, 4 turns). The people are played by an AI; the coach’s lines were written by us. Yellow = the person.')

const css = `@font-face{font-family:Mulish;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 1000}
@page{size:297mm 210mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Mulish,Arial,sans-serif;color:#2b1d14;background:#fff}
section{width:297mm;height:210mm;padding:13mm 16mm 9mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:12px}header img{height:30px}h1{font-size:25pt;line-height:1.15;font-weight:800;margin:0;flex:1}.pn{color:#7a6a5e;font-size:10pt}
.lead{font-size:14pt;color:#5d4d42;margin:7px 0 16px}main{flex:1;display:flex;flex-direction:column;gap:14px}
footer{font-size:8.5pt;color:#7a6a5e;padding-top:8px}h2{font-size:15pt;font-weight:800;margin:0 0 8px}small{font-weight:500;color:#7a6a5e;font-size:10.5pt}h2 small{margin-left:5px}
.two,.lists{display:grid;grid-template-columns:1fr 1fr;gap:16px}.half,.box{border:1px solid #e9dfd3;border-radius:14px;padding:15px 18px;min-width:0}
.def{font-size:11.5pt;color:#5d4d42;margin:0 0 6px;line-height:1.4}
.chg{display:grid;grid-template-columns:1fr auto;column-gap:14px;align-items:center;padding:11px 0;border-top:1px solid #efe7dd}.lab{font-weight:700;font-size:12pt}.nt{font-size:10pt;color:#7a6a5e;grid-column:1}
.ab{grid-row:1/3;grid-column:2;display:flex;align-items:center;gap:9px;font-variant-numeric:tabular-nums}.a{font-size:15pt;color:#8b7b6e}.ab i{font-style:normal;color:#8b7b6e}.b{font-size:27pt;font-weight:800}
.gold{background:linear-gradient(90deg,#fff3c4,#ffe3b0);border-radius:14px;padding:13px 18px;font-size:13pt;line-height:1.4}
.row{display:grid;grid-template-columns:26px 1fr auto;align-items:center;padding:9px 0;border-top:1px solid #efe7dd;font-size:13pt}.row i{font-style:normal;font-weight:800}.row em{font-style:normal;font-size:10.5pt;color:#7a6a5e}
.bad i{color:#a8382b}.bad span{color:#6f5f53}.ok i{color:#2c7a45}.ok span{font-weight:700}.now{border:2px solid #f2b705}
.cap{font-size:11.5pt;line-height:1.4;margin:11px 0 0;color:#5d4d42}
.steps{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;gap:10px;align-items:center}.steps>i{font-style:normal;font-size:18pt;color:#b8862b}.st{background:#faf6f0;border-radius:14px;padding:14px 16px;height:100%}.st b{color:#8a5f10;font-size:10.5pt}.st h3{margin:2px 0 5px;font-size:15pt}.st p{margin:0;font-size:11.5pt;line-height:1.4}
.bl{white-space:nowrap}.br{display:grid;grid-template-columns:64px 1fr 62px;gap:9px;align-items:center;font-size:10.5pt;margin:4px 0}.charts .br{margin:12px 0}.br b{font-size:12pt;text-align:right;font-variant-numeric:tabular-nums}.tr{background:#f4eee6;border-radius:6px;height:13px;display:block}.charts .tr{height:20px}.fl{display:block;height:100%;border-radius:6px;background:#f2b705}.old{background:#b9aa9c}.mid{background:#ecd48a}
.pr{padding:8px 0;border-top:1px solid #efe7dd}.pl{font-weight:700;font-size:11.5pt}
.p4 .half:last-child{display:flex;flex-direction:column}.who{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:10px}.who div{background:#faf6f0;border-radius:12px;padding:11px 13px}.who b{font-size:13pt;margin-right:6px}.who p{margin:4px 0 0;font-size:11.5pt;line-height:1.35}
.lead{margin-bottom:14px}
.blk{border:1px solid #e9dfd3;border-radius:16px;padding:14px 20px;flex:1;display:flex;flex-direction:column;justify-content:space-between}.bh{display:flex;align-items:baseline;gap:14px}.bh h2{font-size:19pt;margin:0}.bh p{margin:0;font-size:12.5pt;color:#5d4d42}
.flow{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;gap:10px;align-items:stretch}.flow>i{font-style:normal;font-size:16pt;color:#b8862b;align-self:center}.flow>div{border-radius:12px;padding:10px 14px}.flow b{font-size:10.5pt;color:#6b5a4e}.flow p{margin:3px 0 0;font-size:12pt;line-height:1.38}.was,.did{background:#f6f1ea}.res{background:#fff0bd}.res p{font-weight:700}
.nums{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.nums div{font-variant-numeric:tabular-nums}.nums span{font-size:13pt;color:#7a6a5e}.nums b{font-size:21pt;font-weight:800}.nums small{display:block;line-height:1.3}
.fits{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.fit{border:1px solid #e9dfd3;border-radius:16px;padding:15px;display:flex;flex-direction:column}.fit h2{margin:0;font-size:16pt}.says{margin:2px 0 12px;font-size:12pt;color:#5d4d42;min-height:2.7em;line-height:1.35}
.old1,.new1{border-radius:12px;padding:11px 13px}.old1{background:#f6f1ea;margin-bottom:9px;min-height:106px}.old1 b,.new1 b{display:block;font-size:10pt;color:#6b5a4e}.old1 s{font-size:14pt;color:#7a6a5e}.old1 small{display:block;margin-top:3px;line-height:1.35}.new1{background:#fff0bd;flex:1}.new1 h3{margin:1px 0 4px;font-size:14.5pt}.new1 p{margin:0;font-size:12pt;line-height:1.42}
.ex{padding:10px 0;border-top:1px solid #efe7dd;font-size:12pt}.ex p{margin:3px 0 0}.x{color:#7a6a5e}.y{font-weight:700}
.talk{border:1px solid #e9dfd3;border-radius:16px;padding:13px 16px;display:flex;flex-direction:column;gap:6px;background:#fffdfa}.day{font-weight:800;font-size:12pt;margin-bottom:3px}.me,.ai{padding:7px 12px;border-radius:14px;max-width:86%;font-size:11.5pt;line-height:1.38}.me{background:#fbe39a;align-self:flex-end;border-bottom-right-radius:4px}.ai{background:#f1ebe3;align-self:flex-start;border-bottom-left-radius:4px}.next{text-align:center;font-size:9.5pt;color:#7a6a5e}.see{margin:auto 0 0;padding-top:9px;border-top:1px solid #efe7dd;font-weight:700;font-size:12pt}
.two{flex:1}.p2 main,.p3 main{zoom:1.22}.p4 main{zoom:1.12}.p5 main{zoom:1.3}.p6 main{zoom:1.1}.p5 .find>div{display:flex;flex-direction:column}.p5 .find p.d{margin-top:auto}.p4 .two{flex:none}.p4 main,.p2 main,.p3 main{justify-content:space-between}
.hear{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px}.card{border:1px solid #e9dfd3;border-radius:16px;padding:15px 17px;display:flex;flex-direction:column;gap:9px}.card h2{margin:0}.card .q{align-self:flex-end;background:#fbe39a;border-radius:14px 14px 4px 14px;padding:8px 13px;font-size:13pt}
.card .w{background:#f6f1ea;border-radius:12px;padding:10px 13px;font-size:12pt;line-height:1.4;color:#6f5f53}.card .g{background:#fff0bd;border-radius:12px;padding:10px 13px;font-size:12.5pt;line-height:1.4;font-weight:700}.card b.t{display:block;font-size:10pt;color:#6b5a4e;font-weight:700}
.big{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.big div{background:#faf6f0;border-radius:14px;padding:13px 17px;font-variant-numeric:tabular-nums}.big span{font-size:14pt;color:#7a6a5e}.big b{font-size:25pt;font-weight:800}.big small{display:block;line-height:1.35;font-size:11.5pt}
.tl{display:grid;grid-template-columns:58px 1fr;gap:3px 12px;font-size:13.5pt;line-height:1.5}.tl i{font-style:normal;color:#8a5f10;font-weight:700;font-variant-numeric:tabular-nums}.old2{font-size:12.5pt;line-height:1.55;color:#6f5f53;margin:0}
.find{display:grid;grid-template-columns:1fr 1fr;gap:14px;flex:1}.find>div{border:1px solid #e9dfd3;border-radius:16px;padding:16px 19px}.find h2{margin:0 0 5px}.find p{margin:0 0 9px;font-size:12.5pt;line-height:1.42;color:#5d4d42}.find p.d{background:#fff0bd;color:#2b1d14;border-radius:10px;padding:9px 13px;font-weight:700;margin:0}
.ppl{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;flex:1}.ppl>div{border:1px solid #e9dfd3;border-radius:16px;padding:15px 18px;display:flex;flex-direction:column}.ppl h2{margin:0;font-size:17pt}.ppl small{font-size:11pt}.ppl p{margin:7px 0;font-size:12.5pt;line-height:1.4}.ppl .q{margin:auto 0 0;background:#fbe39a;border-radius:14px 14px 14px 4px;padding:9px 13px;font-size:12.5pt}
.days{display:grid;grid-template-columns:110px repeat(14,1fr);gap:6px;align-items:center;font-size:12pt}.days i{display:block;height:25px;border-radius:7px;background:#efe7dd}.days i.on{background:#f2b705}.days b{font-weight:700}.days em{font-style:normal;font-size:9.5pt;color:#7a6a5e;text-align:center}
.me{max-width:90%}.none{align-self:flex-end;color:#8b7b6e;font-size:10.5pt}.tapd{align-self:flex-end;border:1.5px solid #d9b04a;border-radius:12px;padding:5px 13px;font-size:11.5pt;font-weight:700}`

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AKP and personas, version 3</title><style>${css}</style></head><body>${p1}${p2}${p3}${p4}${p5}${p6}${p7}${p8}</body></html>`
const PW = '/opt/node22/lib/node_modules/playwright/index.mjs'
const { chromium } = await import(PW)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const p = await b.newPage({ viewport: { width: 1123, height: 794 } })
await p.setContent(html)
await p.evaluate(() => document.fonts.ready)
const over = await p.$$eval('main', (els) => els.map((e) => e.scrollHeight - e.clientHeight))
if (over.some((x) => x > 1)) console.log(`content taller than its page: ${over}`)
await p.pdf({ path: resolve(here, 'aurelia-akp-persona-v3.pdf'), preferCSSPageSize: true, printBackground: true })
await b.close()
if (over.some((x) => x > 1)) process.exit(1)
console.log('wrote aurelia-akp-persona-v3.pdf')
