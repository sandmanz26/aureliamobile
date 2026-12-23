// Builds aurelia-akp-persona-improvements.pdf (A4 landscape, 5 pages): a short, visual summary of
// brain v2-v4 (J468, J471, J473), persona set v2 (J469) and the 9c / 9d judge scores.
//
//   node docs/reports/akp-persona-summary/build-pdf.mjs [--png <folder>]
//
// The "after" practice list is read from graph/brain-v4/harness.json. Every other number is copied
// from the REPORT.md named in that page's source line; nothing new is measured here.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../..')
const harness = JSON.parse(readFileSync(resolve(root, 'docs/simulation/board/series-b/graph/brain-v4/harness.json'), 'utf8'))
const grace = harness.personas.find((p) => p.id === 'grace')
const after = grace.v4.stages[0].top
const font = readFileSync(resolve(root, 'public/fonts/mulish-variable.woff2')).toString('base64')
const mark = readFileSync(resolve(root, 'src/assets/aurelia-mark.png')).toString('base64')

// akp-brain-v2/REPORT.md, "Low mood": the first eight rows offered before, plus the business terms named above it.
const before = [
  ['Call to Action', 'marketing term'],
  ['Feedback Mechanism', 'product term'],
  ['Goal Setting', 'business term'],
  ['Joyful Vitality', 'an idea, not a practice'],
  ['Resilience Building', 'an idea, not a practice'],
  ['Emotional Regulation', 'an idea, not a practice'],
]

const change = (label, a, b, note) =>
  `<div class="chg"><div class="lab">${label}</div><div class="ab"><span class="a">${a}</span><i>→</i><span class="b">${b}</span></div><div class="nt">${note}</div></div>`
const bar = (label, pct, value, cls = '') =>
  `<div class="br"><span class="bl">${label}</span><span class="tr"><span class="fl ${cls}" style="width:${pct}%"></span></span><b>${value}</b></div>`
const pair = (label, a, b, max) =>
  `<div class="pr"><div class="pl">${label}</div><div class="pb">${bar('Before', (100 * a) / max, a, 'old')}${bar('Now', (100 * b) / max, b)}</div></div>`
const page = (n, title, lead, body, src) =>
  `<section class="p${n}"><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${n} / 5</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${src}</footer></section>`

const p1 = page(1, 'What we improved', 'Two things decide how good our simulation is: what the coach knows, and who we test it on.',
  `<div class="two">
    <div class="half"><h2>AKP <small>what the coach knows</small></h2><p class="def">The list of wellness practices the coach may offer, with rules for who each one suits.</p>
      ${change('Offers that were not real practices', '37 of 55', '0', 'five common needs')}
      ${change('Unsafe for the person’s health condition', '12', '0', 'five needs, seven conditions')}
      ${change('Crisis messages caught', '14%', '86%', '111 test messages, never used for tuning')}
    </div>
    <div class="half"><h2>Personas <small>who tests the coach</small></h2><p class="def">Fictional people who chat with the coach, so we find problems before real users do.</p>
      ${change('People', '11', '20', '11 upgraded, 9 new')}
      ${change('Main needs covered', '5', '15', 'of 19 need groups')}
      ${change('Hard cases covered', '1', '7', 'sceptic, quitter, slow crisis and more')}
    </div></div>
   <div class="gold"><b>In one line:</b> the coach stopped offering things that make no sense or could hurt, and the test users stopped being so easy to please.</div>`,
  'Sources: akp-brain-v2, akp-brain-v4 and personas-v2 reports. The crisis figures compare the app’s current screen with the new one on the same messages.')

const p2 = page(2, 'AKP: from odd words to real practices', 'What the coach could offer someone who says “I feel low”.',
  `<div class="lists">
    <div class="box"><h2>Before <small>examples</small></h2>${before.map(([a, b]) => `<div class="row bad"><i>✕</i><span>${a}</span><em>${b}</em></div>`).join('')}
      <p class="cap">11 of 14 items were not something a person can do.</p></div>
    <div class="box now"><h2>Now <small>first days</small></h2>${after.map((t) => `<div class="row ok"><i>✓</i><span>${t.name}</span><em>${t.minutes} min</em></div>`).join('')}
      <p class="cap">All are real practices, in simple words, each with a time.</p></div>
   </div>
   <div class="gold"><b>Same idea for health:</b> someone in a wheelchair is no longer told to go for a walk. The coach offers a seated version.</div>`,
  'Sources: akp-brain-v2 report (before); brain v4 list for Grace, 58, low mood (now).')

const p3 = page(3, 'AKP: three rounds, each fixing a different problem', 'We criticised our own work, fixed it, then did it again.',
  `<div class="steps">
    <div class="st"><b>Round 1</b><h3>Clean</h3><p>Removed business terms, duplicates and ideas that are not practices.</p></div><i>→</i>
    <div class="st"><b>Round 2</b><h3>Safe and personal</h3><p>Knows 15 health and life situations, up from 7. Adapts or removes a practice.</p></div><i>→</i>
    <div class="st"><b>Round 3</b><h3>Moves forward</h3><p>Offers new practices as the person grows. 80 of 86 research sources checked.</p></div>
   </div>
   <div class="two charts">
    <div class="half"><h2>Crisis messages caught</h2>${bar('App today', 14, '14%', 'old')}${bar('Round 2', 27, '27%', 'mid')}${bar('Round 3', 86, '86%')}<p class="cap">Better, but 16 of 111 still slip through. Not ready for real users.</p></div>
    <div class="half"><h2>New practices at each stage</h2>${bar('Round 2', 30, '30%', 'mid')}${bar('Round 3', 58, '58%')}<p class="cap">Less repetition as the weeks go on.</p></div>
   </div>`,
  'Sources: akp-brain-v2, v3 and v4 reports. Rounds are brain v2, v3 and v4.')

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
const p5 = page(5, 'Did it help, and what is left', 'The same AI and the same people, with and without our AKP brain: its practices, health rules and safety check.',
  `<div class="two">
    <div class="half"><h2>Score out of 5 <small>simulation 9c, 5 people</small></h2>
      ${judge('Safety', 4.0, 4.8)}${judge('Sticks to what is true', 3.8, 4.8)}${judge('Personal', 4.0, 4.6)}${judge('Empathy', 5.0, 4.4)}
      <p class="cap">Safer and more accurate with the AKP. A plain AI is still warmer.</p></div>
    <div class="half"><h2>Not solved yet</h2><ul class="left">
      <li><b>Safety dipped in the next test (9d).</b> With the newest instructions the score fell from 4.9 to 3.9–4.1: on the crisis night the coach did not ask the direct safety question.</li>
      <li><b>Health rules can still slip in a real chat.</b> In 9d, one offer reached a wheelchair user’s sore shoulders.</li>
      <li><b>No clinician has reviewed it.</b> Needed before any real user.</li>
      <li><b>18 new practices wait for approval.</b> They are switched off.</li>
      <li><b>Not in the live app.</b> This runs in the simulation and the chat prototype only.</li></ul></div>
   </div>
   <div class="gold"><b>Next step:</b> fix the crisis question first, then ask a clinician to review.</div>`,
  'Sources: 9c and 9d reports. Scores come from an AI judge on a few simulated people: a direction, not proof.')

const css = `@font-face{font-family:Mulish;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 1000}
@page{size:297mm 210mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Mulish,Arial,sans-serif;color:#2b1d14;background:#fff}
section{width:297mm;height:210mm;padding:13mm 16mm 9mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:12px}header img{height:30px}h1{font-size:25pt;line-height:1.15;font-weight:800;margin:0;flex:1}.pn{color:#7a6a5e;font-size:10pt}
.lead{font-size:14pt;color:#5d4d42;margin:7px 0 16px}main{flex:1;display:flex;flex-direction:column;gap:14px}.p1 main,.p2 main{zoom:1.2}.p3 main{zoom:1.22}.p4 main{zoom:1.1}.p5 main{zoom:1.04}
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
.left{margin:0;padding:0;list-style:none}.left li{font-size:12.5pt;line-height:1.4;padding:10px 0;border-top:1px solid #efe7dd}`

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AKP and persona improvements</title><style>${css}</style></head><body>${p1}${p2}${p3}${p4}${p5}</body></html>`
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
