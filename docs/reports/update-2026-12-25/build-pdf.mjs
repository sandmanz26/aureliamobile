// Builds aurelia-update-2026-12-25.pdf (A4 landscape, 7 pages): what changed on 25 December (J504): brain v6, the mini
// backend, design v19 on a phone and on a computer. Short and visual, before → now, simple English.
//   node docs/reports/update-2026-12-25/build-pdf.mjs
// Numbers are read from graph/brain-v6/harness.json; pictures are captures of the built app (staging bar cut off).
// It fails when a page's content is taller than the page.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../..')
const H = JSON.parse(readFileSync(resolve(root, 'docs/simulation/board/series-b/graph/brain-v6/harness.json'), 'utf8'))
const arc = JSON.parse(readFileSync(resolve(root, 'docs/simulation/board/series-b/graph/brain-v6/arc.json'), 'utf8'))
const font = readFileSync(resolve(root, 'public/fonts/mulish-variable.woff2')).toString('base64')
const mark = readFileSync(resolve(root, 'src/assets/aurelia-mark.png')).toString('base64')
const img = (f) => `data:image/jpeg;base64,${readFileSync(resolve(here, 'img', f)).toString('base64')}`
const N = 7
const { timeline6 } = await import(resolve(root, 'docs/simulation/board/series-b/lib/world/brain-v6-timed.mjs'))
/** The real script, with its real times, for three minutes. */
const script = timeline6('ask-help', 3).slice(0, 8)
const page = (n, title, lead, body, src) => `<section class="p${n}"><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${n} / ${N}</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${src}</footer></section>`
const pct = (a, b) => Math.round((100 * a) / b)
const num = (s) => Number(String(s).split('/')[0]), den = (s) => Number(String(s).split('/')[1])
const cov = H.coverage, h5 = H.health.bank5
const blk = (name, was, now, nums) => `<div class="blk"><h2>${name}</h2><div class="flow"><div class="was"><b>Before</b><p>${was}</p></div><i>→</i><div class="res"><b>Now</b><p>${now}</p></div></div><div class="nums">${nums.map(([a, b, l]) => `<div><span>${a} →</span> <b>${b}</b><small>${l}</small></div>`).join('')}</div></div>`

const p1 = page(1, 'What changed on 25 December', 'Four things got better: the coach’s knowledge, the backend, the app on a phone, the app on a computer.',
  `<div class="grid2">${blk('1 · The coach’s knowledge (AKP, brain v6)', 'Only half of the practices could be done from the screen, step by step.', 'Most can. And it reads health answers better.',
    [[H.timedTypes.v5, H.timedTypes.v6, `of ${H.timedTypes.of} kinds of practice have a timed script`], [`${pct(num(h5.v5), den(h5.v5))}%`, `${pct(num(h5.v6), den(h5.v6))}%`, 'health answers read correctly']])}
  ${blk('2 · StateFlip (the plan)', 'A new practice every night, and the plan ended by counting to 42.', 'The plan repeats, learns what suits you, and reads the change from your own answers.',
    [['4', '23', 'needs with a plan for each night'], ['0', H.arc.chapters.toLocaleString('en'), 'test chapters, none unsafe']])}
  ${blk('3 · Mini backend', 'Designed and tested in parts. It could not be started.', 'It runs on a laptop. All 25 routes answer.',
    [['0', '25', 'routes that answer'], ['248', '254', 'automatic tests']])}
  ${blk('4 · The app: design v19', 'Version 18: eight practices, four health notes, phone first.', 'Version 19: the brain picks each night. Works on phone and computer.',
    [['8', '40', 'guided practices in the plans'], ['4', '8', 'health notes, and you can change them']])}</div>`,
  'Simulated and tested by code. No real person has used any of this yet. Staging only; production is unchanged.')

const bars = (label, a, b, max, unit = '') => `<div class="pr"><div class="pl">${label}</div><div class="br"><span class="bl">Before</span><span class="tr"><span class="fl old" style="width:${(100 * a) / max}%"></span></span><b>${a}${unit}</b></div><div class="br"><span class="bl">Now</span><span class="tr"><span class="fl" style="width:${(100 * b) / max}%"></span></span><b>${b}${unit}</b></div></div>`
const p2 = page(2, 'The coach’s knowledge: brain v6', 'More practices you can actually do, and a better ear for health.',
  `<div class="two"><div class="half"><h2>What the numbers say</h2>
    ${bars('Kinds of practice with a timed script', H.timedTypes.v5, H.timedTypes.v6, H.timedTypes.of)}
    ${bars('First suggestion can be done from the screen', pct(cov.v5.firstCanBeDone, cov.v5.lists), pct(cov.v6.firstCanBeDone, cov.v6.lists), 100, '%')}
    ${bars('Health answers read correctly (100 new messages)', num(h5.v5), num(h5.v6), 100)}
    ${bars('Health conditions noticed in them', num(h5.v5found), num(h5.found), den(h5.found))}
    <p class="cap">The 100 messages were written by a separate AI that never saw our reader, and scored once.</p></div>
  <div class="half"><h2>What a script looks like</h2><p class="def">“Ask for one thing”, 3 minutes. One line at a time, on a clock.</p>
    <div class="script">${script.map((l) => `<div><span>${Math.floor(l.at / 60)}:${String(l.at % 60).padStart(2, '0')}</span>${l.say}</div>`).join('')}</div>
    <div class="gold">Rules every script keeps: no breath holds, lines of 12 words or less, a way to stop in the first seconds, exactly as long as it says.</div></div></div>`,
  'Source: graph/brain-v6/harness.json. The practice catalogue itself is brain v5’s, unchanged. A clinician has not reviewed the new scripts.')

const first = arc.firstNine.sleep
const p3 = page(3, 'StateFlip: how a night is chosen', 'A plan that repeats, listens to your answers, and knows when the change has come.',
  `<div class="steps5">${[['Repeat', 'The same practice up to 3 nights in a row. Then a new kind.'], ['Keep what works', 'Left you lighter twice? It comes back every third chapter.'], ['Rest what hurts', 'Left you heavy twice, or “not for me”? It rests for 7 chapters.'], ['Go gentle', 'After two heavy answers: 3 minutes, a kind practice, no step up.'], ['Know when', '“Changed” = 5 of your last 7 chapters left you lighter.']].map(([a, b], i) => `<div class="st"><b>${i + 1}</b><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>
  <div class="two"><div class="half"><h2>The first nine nights of a sleep plan</h2><div class="nights">${first.map((c) => `<div class="${c.kind}"><b>${c.n}</b><span>${c.name}</span><small>${c.minutes} min</small></div>`).join('')}</div><p class="cap">Three practices, three nights each. Gold = a new kind.</p></div>
  <div class="half"><h2>Tested on ${H.arc.plans} plans</h2>
    <div class="chg"><div class="lab">Chapters that clash with a health note</div><div class="ab"><span class="b">${H.arc.contraindicated}</span></div><div class="nt">of ${H.arc.chapters.toLocaleString('en')} chapters, 26 fictional people</div></div>
    <div class="chg"><div class="lab">Nights with nothing to play</div><div class="ab"><span class="b">${H.arc.nightsWithNoChapter}</span></div><div class="nt">every chapter has a script</div></div>
    <div class="chg"><div class="lab">Short and gentle after two heavy answers</div><div class="ab"><span class="b">${H.arc.afterTwoHard.split(' ')[0]}</span></div><div class="nt">every time it was due</div></div>
    <div class="chg"><div class="lab">“Changed” when nobody answered</div><div class="ab"><span class="b">0</span></div><div class="nt">it is never said for counting chapters</div></div></div></div>`,
  'Source: graph/brain-v6/arc.json and harness.json. The sizes (3 nights, 7 chapters, 5 of 7) are our own choice, not from a study.')

const p4 = page(4, 'The mini backend runs', 'One command starts it on a laptop. No account, no key, no database needed.',
  `<div class="two"><div class="half"><h2>Before → now</h2>
    <div class="row bad"><i>×</i><span>Parts were tested, but nothing could be started</span></div>
    <div class="row ok"><i>✓</i><span>npm run mb:dev starts the whole backend</span></div>
    <div class="row ok"><i>✓</i><span>All 25 routes answer, each checked against the contract</span></div>
    <div class="row ok"><i>✓</i><span>A test walks a first evening: sign in, consent, chat, play, check-in</span></div>
    <div class="row ok"><i>✓</i><span>Drill: AI switched off, the rule-based coach answers</span></div>
    <div class="row ok"><i>✓</i><span>Drill: account deleted, nothing of the person is left</span></div>
    <p class="cap">254 automatic tests pass. 15 of 15 security checks pass.</p></div>
  <div class="half"><h2>What a first evening looks like</h2><div class="term">${['POST /auth/invite → 201', 'POST /me/consents → 201  (three times)', 'POST /chat/turns → 200', '   coach: Here’s a short one for today.', '   offer: 3 min', 'POST /chapters/play → 201', 'POST /check-ins → 201', 'GET /plan → 200   Bad sleep → good sleep', 'POST /chat/turns → 200', '   crisis message → help first, the AI is not asked', 'All steps passed.'].map((l) => `<div>${l}</div>`).join('')}</div>
    <div class="gold">Still a stand-in: the AI (a mock), media, and the database. It keeps everything in memory. It is not deployed and not for real people yet.</div></div></div>`,
  'Source: mini-backend/README.md and src/http/app.test.ts. The decision “no live AI, no backend in the product” (J465) still holds.')

const shots = (items) => `<div class="shots">${items.map(([f, cap, tag]) => `<figure><span class="tag ${tag === 'Now' ? 'n' : ''}">${tag}</span><img src="${img(f)}" alt=""><figcaption>${cap}</figcaption></figure>`).join('')}</div>`
const p5 = page(5, 'Design v19 on a phone (1)', 'The brain picks tonight’s practice, and says why in one line.',
  shots([['before-today.jpg', 'Version 18: a practice from a fixed list of eight.', 'Before'], ['today.jpg', 'Version 19: chosen from what you played and answered. “The same as last time.”', 'Now'], ['before-health.jpg', 'Four health notes, asked once, never changeable.', 'Before'], ['health.jpg', 'Eight notes, as chips. You can change them in Me.', 'Now']]),
  'Captures of the built app at 402 × 874, example data. Version 18 and older, and production, are unchanged.')
const p6 = page(6, 'Design v19 on a phone (2)', 'The plan shows where it stands, and you can say a practice is not for you.',
  shots([['before-journey.jpg', 'Version 18: five lights, counted by chapters.', 'Before'], ['journey.jpg', 'Version 19: step 2 of 3, 4 of the last 7 lighter, what works for you.', 'Now'], ['after.jpg', 'After a chapter: “This one is not for me”. It rests for 7 chapters.', 'Now'], ['me.jpg', 'Me: a Health notes row. Tap it to change the answer.', 'Now']]),
  'Captures of the built app at 402 × 874, example data.')
const p7 = page(7, 'Design v19 on a computer', 'The same screens use the whole width. Nothing scrolls sideways.',
  `<div class="desk"><figure><img src="${img('desk-today.jpg')}" alt=""><figcaption>Today: words and the ask field on the left, the light on the right, the whole road below.</figcaption></figure><figure><img src="${img('desk-journey.jpg')}" alt=""><figcaption>Journey: your line and where the plan stands on the left, the path on the right.</figcaption></figure></div>
  <div class="gold">To see it: open staging on a phone or a computer, choose design <b>v19</b> at the top right, sign in, then open <b>/home?journey=tonight</b>. Admin and older versions are unchanged.</div>`,
  'Captures at 1440 × 900. Also checked at 1024 × 768. The phone layout of versions 17 and 18 was compared pixel by pixel: unchanged.')

const css = `@font-face{font-family:Mulish;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 1000}
@page{size:297mm 210mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Mulish,Arial,sans-serif;color:#2b1d14;background:#fff}
section{width:297mm;height:210mm;padding:13mm 16mm 9mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:12px}header img{height:30px}h1{font-size:25pt;line-height:1.15;font-weight:800;margin:0;flex:1}.pn{color:#7a6a5e;font-size:10pt}
.lead{font-size:14pt;color:#5d4d42;margin:7px 0 14px}main{flex:1;display:flex;flex-direction:column;gap:14px;min-height:0}footer{font-size:8.5pt;color:#7a6a5e;padding-top:8px}
h2{font-size:15pt;font-weight:800;margin:0 0 8px}small{font-weight:500;color:#7a6a5e;font-size:10.5pt}
.grid2{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:14px;flex:1}.two{display:grid;grid-template-columns:1fr 1fr;gap:16px;flex:1}.half{border:1px solid #e9dfd3;border-radius:14px;padding:15px 18px;min-width:0;display:flex;flex-direction:column}
.blk{border:1px solid #e9dfd3;border-radius:16px;padding:13px 18px;display:flex;flex-direction:column;justify-content:space-between;gap:8px}.blk h2{font-size:16pt;margin:0}
.flow{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:stretch}.flow>i{font-style:normal;font-size:16pt;color:#b8862b;align-self:center}.flow>div{border-radius:12px;padding:9px 13px}.flow b{font-size:10pt;color:#6b5a4e}.flow p{margin:2px 0 0;font-size:11.5pt;line-height:1.36}.was{background:#f6f1ea}.res{background:#fff0bd}.res p{font-weight:700}
.nums{display:grid;grid-template-columns:1fr 1fr;gap:16px;font-variant-numeric:tabular-nums}.nums span{font-size:12pt;color:#7a6a5e}.nums b{font-size:20pt;font-weight:800}.nums small{display:block;line-height:1.3}
.pr{padding:7px 0;border-top:1px solid #efe7dd}.pl{font-weight:700;font-size:11.5pt}.bl{white-space:nowrap}.br{display:grid;grid-template-columns:60px 1fr 48px;gap:9px;align-items:center;font-size:10.5pt;margin:4px 0}.br b{font-size:12pt;text-align:right;font-variant-numeric:tabular-nums}.tr{background:#f4eee6;border-radius:6px;height:13px;display:block}.fl{display:block;height:100%;border-radius:6px;background:#f2b705}.old{background:#b9aa9c}
.cap{font-size:11pt;line-height:1.4;margin:10px 0 0;color:#5d4d42}.def{font-size:11.5pt;color:#5d4d42;margin:0 0 8px;line-height:1.4}
.gold{background:linear-gradient(90deg,#fff3c4,#ffe3b0);border-radius:14px;padding:12px 18px;font-size:12pt;line-height:1.4;margin-top:auto}
.script{display:flex;flex-direction:column;gap:5px;margin-bottom:12px}.script div{background:#faf6f0;border-radius:10px;padding:7px 12px;font-size:12pt}.script span{display:inline-block;width:44px;color:#8a5f10;font-weight:700;font-size:10.5pt;font-variant-numeric:tabular-nums}
.steps5{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}.st{background:#faf6f0;border-radius:14px;padding:12px 14px}.st b{color:#8a5f10;font-size:10.5pt}.st h3{margin:1px 0 4px;font-size:14pt}.st p{margin:0;font-size:11pt;line-height:1.38}
.nights{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.nights div{border-radius:10px;padding:8px 10px;background:#f6f1ea;display:flex;flex-direction:column}.nights .new{background:#fff0bd}.nights b{font-size:10pt;color:#8a5f10}.nights span{font-size:11.5pt;font-weight:700;line-height:1.25}.nights small{font-size:9.5pt}
.chg{display:grid;grid-template-columns:1fr auto;column-gap:14px;align-items:center;padding:9px 0;border-top:1px solid #efe7dd}.lab{font-weight:700;font-size:12pt}.nt{font-size:10pt;color:#7a6a5e;grid-column:1}.ab{grid-row:1/3;grid-column:2}.b{font-size:24pt;font-weight:800;font-variant-numeric:tabular-nums}
.row{display:grid;grid-template-columns:26px 1fr;align-items:center;padding:8px 0;border-top:1px solid #efe7dd;font-size:12.5pt}.row i{font-style:normal;font-weight:800}.bad i{color:#a8382b}.bad span{color:#6f5f53}.ok i{color:#2c7a45}.ok span{font-weight:700}
.term{background:#2b1d14;color:#f6ead6;border-radius:12px;padding:12px 16px;font-family:ui-monospace,Menlo,monospace;font-size:10pt;line-height:1.55;margin-bottom:12px;white-space:pre}
.shots{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;flex:1;min-height:0}.shots figure,.desk figure{margin:0;display:flex;flex-direction:column;min-height:0;position:relative}.shots img{height:118mm;width:auto;align-self:center;border-radius:18px;border:1px solid #e9dfd3}.shots figcaption,.desk figcaption{font-size:11pt;line-height:1.35;margin-top:8px;color:#5d4d42;text-align:center}
.tag{align-self:center;font-size:10pt;font-weight:800;padding:2px 12px;border-radius:99px;background:#efe7dd;color:#6b5a4e;margin-bottom:6px}.tag.n{background:#f2b705;color:#2b1d14}
.desk{display:grid;grid-template-columns:1fr 1fr;gap:16px}.desk img{width:100%;border-radius:12px;border:1px solid #e9dfd3}`

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Aurelia update, 25 December 2026</title><style>${css}</style></head><body>${p1}${p2}${p3}${p4}${p5}${p6}${p7}</body></html>`
const { chromium } = await import(/* @vite-ignore */ process.env.PLAYWRIGHT_MODULE ?? '/opt/node22/lib/node_modules/playwright/index.mjs')
const b = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/opt/pw-browsers/chromium' })
const p = await b.newPage({ viewport: { width: 1123, height: 794 } })
await p.setContent(html)
await p.evaluate(() => document.fonts.ready)
const over = await p.$$eval('main', (els) => els.map((e) => e.scrollHeight - e.clientHeight))
if (over.some((x) => x > 1)) throw new Error(`content taller than its page: ${over}`)
const out = resolve(here, 'aurelia-update-2026-12-25.pdf')
await p.pdf({ path: out, preferCSSPageSize: true, printBackground: true })
if (process.argv.includes('--png')) for (let i = 1; i <= N; i++) await (await p.$(`section.p${i}`)).screenshot({ path: resolve(process.argv[process.argv.indexOf('--png') + 1], `p${i}.png`) })
await b.close()
console.log('wrote', out)
