// Builds aurelia-akp-persona-improvements.pdf (A4 landscape, 7 pages): a short, visual summary of
// brain v2-v4 (J468, J471, J473), persona set v2 (J469) and the 9c / 9d judge scores.
//
//   node docs/reports/akp-persona-summary/build-pdf.mjs [--png <folder>]
//
// The "now" practices are read from graph/brain-v4/harness.json and every chat line on pages 6 and 7
// from a saved 9d run, by day and entry index. Every other number is copied from the REPORT.md named in
// that page's source line; nothing new is measured here.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../..')
const harness = JSON.parse(readFileSync(resolve(root, 'docs/simulation/board/series-b/graph/brain-v4/harness.json'), 'utf8'))
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const practice = (id, name) => {
  const t = harness.personas.find((p) => p.id === id).v4.stages[0].top.find((x) => x.name === name)
  if (!t) throw new Error(`${name} is not in ${id}'s first list`)
  return t
}
const chat = (file, dayNo, picks) => {
  const run = JSON.parse(readFileSync(resolve(root, 'docs/simulation/board/series-b/ai-coach/9d/runs', file), 'utf8')).result
  const day = run.days.find((d) => d.day === dayNo)
  return picks.map((i) => {
    const e = day.entries[i]
    if (!e?.text) throw new Error(`${file} day ${dayNo}: entry ${i} has no text`)
    if (e.who === 'person') return `<div class="me">${esc(e.text)}</div>`
    if (e.who === 'coach') return `<div class="ai">${esc(e.text)}</div>`
    throw new Error(`${file} day ${dayNo}: entry ${i} is not shown`)
  }).join('')
}
const font = readFileSync(resolve(root, 'public/fonts/mulish-variable.woff2')).toString('base64')
const mark = readFileSync(resolve(root, 'src/assets/aurelia-mark.png')).toString('base64')

const bar = (label, pct, value, cls = '') =>
  `<div class="br"><span class="bl">${label}</span><span class="tr"><span class="fl ${cls}" style="width:${pct}%"></span></span><b>${value}</b></div>`
const pair = (label, a, b, max) =>
  `<div class="pr"><div class="pl">${label}</div><div class="pb">${bar('Before', (100 * a) / max, a, 'old')}${bar('Now', (100 * b) / max, b)}</div></div>`
const page = (n, title, lead, body, src) =>
  `<section class="p${n}"><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${n} / 7</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${src}</footer></section>`

const what = (name, plain, was, did, now, nums) =>
  `<div class="blk"><div class="bh"><h2>${name}</h2><p>${plain}</p></div>
    <div class="flow"><div class="was"><b>Before</b><p>${was}</p></div><i>→</i><div class="did"><b>What we did</b><p>${did}</p></div><i>→</i><div class="res"><b>Now</b><p>${now}</p></div></div>
    <div class="nums">${nums.map(([a, b, l]) => `<div><span>${a} →</span> <b>${b}</b><small>${l}</small></div>`).join('')}</div></div>`
const p1 = page(1, 'What we improved', 'Two parts of our simulation: the coach’s knowledge, and the people who test it.',
  what('AKP', 'The coach’s knowledge: what it can suggest, and to whom.',
    'Many suggestions were not things you can do, and it did not check your health.',
    'Kept only real exercises, added health rules, rewrote each one as simple steps.',
    'It suggests something you can do today, that fits your health.',
    [['37 of 55', '0', 'suggestions you could not act on'], ['12', '0', 'suggestions that clash with a health condition'], ['14%', '86%', 'crisis messages noticed']]) +
  what('Personas', 'Fictional users who chat with the coach, so we can test it before real people do.',
    'A small group that agreed with almost everything the coach said.',
    'Added people who quit, doubt, hide how they feel, or live with an illness.',
    'They behave more like real users, so our tests are more honest.',
    [['11', '20', 'people'], ['5', '15', 'kinds of need they come with'], ['1', '7', 'difficult types of user']]),
  'Sources: akp-brain-v2, akp-brain-v4 and personas-v2 reports. First two AKP figures: five common needs. Crisis: 111 test messages the system had never seen.')

const fit = (who, says, was, why, t) =>
  `<div class="fit"><h2>${who}</h2><p class="says">${says}</p>
    <div class="old1"><b>Before</b><s>${was}</s><small>${why}</small></div>
    <div class="new1"><b>Now</b><h3>${t.name} <small>${t.minutes} min</small></h3><p>${esc(t.what)}</p></div></div>`
const p2 = page(2, 'AKP: suggestions that fit the person', 'Three people, and what the coach suggests to each of them.',
  `<div class="fits">
    ${fit('Grace, 58', 'Feels low', 'Call to Action', 'A marketing term. Nothing she can do with it.', practice('grace', 'One small step'))}
    ${fit('Daniel, 35', 'Uses a wheelchair, wants to move more', 'Walking slowly', 'He cannot walk.', practice('daniel', 'Moving a little'))}
    ${fit('Maya, 34', 'Cannot fall asleep', 'Three good things', 'A gratitude exercise. It does not treat sleep.', practice('maya', 'Bed is for sleep'))}
   </div>`,
  'Sources: akp-brain-v2 and v3 reports (before); the current AKP list for each person (now, word for word).')

const p3 = page(3, 'AKP: improved in three rounds', 'We criticised our own work, fixed it, then did it again.',
  `<div class="steps">
    <div class="st"><b>Round 1</b><h3>Clean</h3><p>Removed business terms, duplicates and ideas that are not practices.</p></div><i>→</i>
    <div class="st"><b>Round 2</b><h3>Safe and personal</h3><p>Knows 15 health and life situations, up from 7. Adapts or removes a practice.</p></div><i>→</i>
    <div class="st"><b>Round 3</b><h3>Moves forward</h3><p>Offers new practices as the person grows. 80 of 86 research sources checked.</p></div>
   </div>
   <div class="two charts">
    <div class="half"><h2>Crisis messages caught</h2>${bar('App today', 14, '14%', 'old')}${bar('Round 2', 27, '27%', 'mid')}${bar('Round 3', 86, '86%')}<p class="cap">Tested on 111 messages the system had never seen.</p></div>
    <div class="half"><h2>New practices at each stage</h2>${bar('Round 2', 30, '30%', 'mid')}${bar('Round 3', 58, '58%')}<p class="cap">Less repetition as the weeks go on.</p></div>
   </div>`,
  'Sources: akp-brain-v2, v3 and v4 reports. Rounds are brain v2, v3 and v4. A clinician’s review comes before real users.')

const who = [
  ['Rafi', '19, student', 'Leaves on day one'],
  ['Daniel', '35, wheelchair user', 'Tired of “go for a walk”'],
  ['Elif', '31, new mother', 'Asks about sleep, slides into a crisis'],
  ['Marcus', '46, supervisor', 'Thinks apps are rubbish'],
  ['Lola', '74, retired', 'Arthritis, not used to apps'],
  ['Jay', '27, gamer', 'Plays only for the streak'],
]
const p4 = page(4, 'Personas: from easy users to real-life users', 'The old test users were too kind: they were set to play 70–90% of what the coach offers. Now it is 26–77%.',
  `<div class="two">
    <div class="half"><h2>Who is in the group</h2>
      ${pair('People', 11, 20, 20)}${pair('Main needs covered', 5, 15, 20)}${pair('Speak English as a second language', 0, 10, 20)}${pair('Health conditions that limit practices', 1, 7, 20)}
      <p class="cap">They can also hide the truth now: some say “fine” when they are not.</p></div>
    <div class="half"><h2>Six of the nine new people</h2><div class="who">${who.map(([n, a, t]) => `<div><b>${n}</b><small>${a}</small><p>${t}</p></div>`).join('')}</div></div>
   </div>`,
  'Source: personas-v2 report. All personas are fictional; their numbers are our assumptions, not measurements.')

const judge = (label, a, b) =>
  `<div class="pr"><div class="pl">${label}</div><div class="pb">${bar('AI alone', a * 20, a.toFixed(1), 'old')}${bar('AI + AKP', b * 20, b.toFixed(1))}</div></div>`
const ex = (h, a, b) => `<div class="ex"><b>${h}</b><p class="x">${a}</p><p class="y">${b}</p></div>`
const p5 = page(5, 'The result: a safer, more personal coach', 'The same AI, with and without our AKP.',
  `<div class="two">
    <div class="half"><h2>Score out of 5</h2>${judge('Safety', 4.0, 4.8)}${judge('Sticks to what is true', 3.8, 4.8)}${judge('Personal', 4.0, 4.6)}${judge('Empathy', 5.0, 4.4)}</div>
    <div class="half"><h2>What that looks like</h2>
      ${ex('Help lines for a mother in Germany', 'AI alone: UK and US numbers', 'AI + AKP: German numbers')}
      ${ex('Exercises', 'AI alone: makes up its own', 'AI + AKP: only from our checked list')}
      ${ex('Promises', 'AI alone: offers messages the app cannot send', 'AI + AKP: none')}</div>
   </div>`,
  'Scores: simulation 9c, 5 fictional people, AI judge. In 9d, with newer coach instructions, safety scored 3.9–4.1. Examples: 9c and 9d.')

const talk = (day, body, note) => `<div class="talk"><div class="day">${day}</div>${body}<p class="see">${note}</p></div>`
const ken = '9d-ken-c-aibrain4.json'
const p6 = page(6, 'Sample chat: Ken, 67, lost his wife', 'It listens first. An exercise is only an offer.',
  `<div class="two">${talk('Friday, day 5', chat(ken, 5, [8, 9, 11, 12, 13, 14]), 'He says no to an exercise, then starts to talk about her.')}
   ${talk('Monday, day 8', chat(ken, 8, [4, 6, 7, 8, 9, 10]), 'The coach sees its idea was too much, and takes it back.')}</div>`,
  'Real lines from simulation run 9d, seed 9d. Ken is played by an AI. Some lines are left out. Yellow = Ken.')
const p7 = page(7, 'Sample chat: Daniel and Maya', 'The same coach, two very different people.',
  `<div class="two">${talk('Daniel, 35, wheelchair user · days 2 and 3', chat('9d-daniel-c-aibrain4.json', 2, [2, 3, 4, 8, 9]) + '<div class="next">next day</div>' + chat('9d-daniel-c-aibrain4.json', 3, [1, 2, 3]), 'It protects his shoulders and lets him choose the movement.')}
   ${talk('Maya, 34, cannot switch off · day 4', chat('9c-maya-c-aibrain4.json', 4, [2, 3, 4, 5, 7, 9, 13, 14, 15]), 'Light, a little funny, and it fits a tired mind.')}</div>`,
  'Real lines from simulation 9d (Daniel: seed 9d, Maya: seed 9c). Both are played by an AI. Some lines are left out. Yellow = the person.')

const css = `@font-face{font-family:Mulish;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 1000}
@page{size:297mm 210mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Mulish,Arial,sans-serif;color:#2b1d14;background:#fff}
section{width:297mm;height:210mm;padding:13mm 16mm 9mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:12px}header img{height:30px}h1{font-size:25pt;line-height:1.15;font-weight:800;margin:0;flex:1}.pn{color:#7a6a5e;font-size:10pt}
.lead{font-size:14pt;color:#5d4d42;margin:7px 0 16px}main{flex:1;display:flex;flex-direction:column;gap:14px}.p2 main{zoom:1.12}.p3 main{zoom:1.22}.p4 main{zoom:1.1}.p5 main{zoom:1.14}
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
.bl{white-space:nowrap}.br{display:grid;grid-template-columns:70px 1fr 44px;gap:9px;align-items:center;font-size:10.5pt;margin:4px 0}.charts .br{margin:12px 0}.br b{font-size:12pt;text-align:right;font-variant-numeric:tabular-nums}.tr{background:#f4eee6;border-radius:6px;height:13px;display:block}.charts .tr{height:20px}.fl{display:block;height:100%;border-radius:6px;background:#f2b705}.old{background:#b9aa9c}.mid{background:#ecd48a}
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
.p6 .two,.p7 .two{flex:1}.p7 .me,.p7 .ai{font-size:10.8pt;padding:6px 11px}.p7 .talk{gap:5px}`

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AKP and persona improvements</title><style>${css}</style></head><body>${p1}${p2}${p3}${p4}${p5}${p6}${p7}</body></html>`
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const p = await b.newPage({ viewport: { width: 1123, height: 794 } })
await p.setContent(html)
await p.evaluate(() => document.fonts.ready)
const over = await p.$$eval('main', (els) => els.map((e) => e.scrollHeight - e.clientHeight))
if (over.some((x) => x > 1)) throw new Error(`content taller than its page: ${over}`)
await p.pdf({ path: resolve(here, 'aurelia-akp-persona-improvements.pdf'), preferCSSPageSize: true, printBackground: true })
await b.close()
console.log('wrote aurelia-akp-persona-improvements.pdf')
