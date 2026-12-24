// Builds aurelia-v17-design-reasons.pdf (A4 landscape, 9 pages): each screen of design v17 beside the one it replaces,
// with the reason for every change. The pictures in screens/ are captures of the built app at 402px, the staging bar cut off. Words and numbers come from docs/design/v17-ux-audit.md; nothing new is measured.
//
//   node docs/reports/v17-design/build-pdf.mjs [--png <folder>]
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../..')
const b64 = (p) => readFileSync(p).toString('base64')
const font = b64(resolve(root, 'public/fonts/mulish-variable.woff2'))
const mark = b64(resolve(root, 'src/assets/aurelia-mark.png'))
const img = (name) => `data:image/jpeg;base64,${b64(resolve(here, 'screens', `${name}.jpg`))}`

const SCREENS = [
  ['new', 'Home, before a plan', 'The first thing a new person sees.',
    'The way in looked like one option among many. The first tab was named “Create”, a feature, not something the person wants.',
    [['The first question is the page', 'A tired person should not have to find where to start.'],
     ['Four choices, each with an icon', 'Icons are read faster than words when energy is low.'],
     ['“There is no wrong answer”', 'People who feel low often fear choosing wrongly.'],
     ['Help link in the top corner', 'Someone in a bad place must always find it, in the same spot.']]],
  ['plan', 'Home, with a plan', 'What a returning person sees every evening.',
    'The first screen held 18 things to tap and 116 words. Tonight’s chapter was one card among eight blocks.',
    [['One sentence, one light to tap', 'It answers one question: what do I do tonight? Now 5 things to tap, 59 words.'],
     ['The light breathes slowly', 'Four seconds in, six out. It gives tense eyes a place to rest before anything is asked.'],
     ['A greeting for the hour', 'Before 5am it says “Still awake. That is okay.” Being awake is met, not corrected.'],
     ['“Not up to it tonight?”', 'Skipping should never feel like failing. No streaks, counts or praise here.']]],
  ['journey', 'Journey (was Progress)', 'Where the person has been.',
    'Tonight’s chapter appeared again here, so the plan lived in two tabs. A block about other people’s plays sat below, with example numbers.',
    [['One sentence and their own line', 'How it has been, in words first. A feeling is easier to read than a chart.'],
     ['The path as five lights', 'Lit, next, and still to come. Progress without scores.'],
     ['Tonight’s chapter is not repeated', 'One place for one thing: the plan plays from Home.'],
     ['The block about other people is gone', 'Comparison does not help someone who is struggling.']]],
  ['me', 'Me', 'The person’s own corner.',
    'A photo of a building, counts of chapters and minutes, and a credit balance of 1,323 with no meaning to the person.',
    [['“Get help now” comes first', 'The person this is for may need it. It should not be the last row.'],
     ['“Working on: …”', 'It says what they are doing, not how much they have done.'],
     ['No counts, no cover photo', 'Counts invite self-judgement, and the photo said nothing about the person.'],
     ['Three short groups', 'Help, Yours, Account. Easy to scan with little energy.']]],
  ['player', 'Player', 'Used lying down, in the dark, often with eyes closed.',
    'A bright photo filled the screen and the time left was the largest thing on it.',
    [['A dim, warm room with no photo', 'Nothing bright in a dark bedroom, nothing to look at.'],
     ['One light is Play and Pause', 'A large target for one thumb. It breathes while the chapter plays, a pace to follow.'],
     ['A small clock', 'Watching the minutes keeps people awake.'],
     ['“Leave without finishing”', 'The old word was “Discard”. Stopping early is allowed.']]],
  ['chat', 'Chat', 'Talking with Aurelia. Layout and behaviour are unchanged.',
    'The person’s own message sat in a bright orange bubble, the loudest thing on the screen.',
    [['A soft bubble for their words', 'Gold is kept for the one action on Home, so it still means “do this”.'],
     ['Aurelia’s words a little larger', '17px. Easier to read at night.'],
     ['Quiet, round buttons', 'Less chrome competing with the conversation.'],
     ['The same warm room', 'Moving between screens should not feel like changing place.']]],
  ['welcome', 'Welcome', 'The first minute after signing in.',
    'Two onboardings in a row: Welcome asked three questions, then Start asked two more.',
    [['One onboarding', '“Let’s begin” goes straight to the first question on Home.'],
     ['“Nothing to get right”', 'It lowers the pressure before the first choice.'],
     ['One button, nothing to skip', 'There are no questions on this screen any more, so there is nothing to opt out of.'],
     ['The same room and large, light headings', 'One calm look from the first screen on.']]],
]

const pageShell = (n, total, title, lead, body, src) =>
  `<section><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${n} / ${total}</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${src}</footer></section>`
const total = SCREENS.length + 2
const SRC = 'Design version 17, staging only. Reasons from an expert UX review and from simulated people; not yet tested with real users.'

const cover = pageShell(1, total, 'Design version 17: what changed, and why', 'A redesign for one person: someone who is tired, worried or low.',
  `<div class="cover"><div class="who"><h2>Who we designed for</h2><ul>
     <li><b>Little energy</b> to read, compare or decide</li><li><b>Tense</b>, or cannot sleep</li><li><b>One hand</b>, often lying in bed</li>
     <li>May feel <b>judged</b> or ashamed</li><li>May be awake at <b>3am</b></li><li>May be in a <b>bad place</b></li></ul></div>
   <div class="rules"><h2>Five rules we followed</h2><ol>
     <li><b>One evening, one thing.</b> One main action on each screen.</li><li><b>The plan is home.</b> Home shows where you are and plays it.</li>
     <li><b>Three tabs, named for the person:</b> Tonight, Journey, Me.</li><li><b>Nothing invented on screen.</b> No sample history, no made-up numbers.</li>
     <li><b>A calm room.</b> Warm paper, large light type, gold only for the one action.</li></ol></div>
   <div class="nums"><div><span>18 →</span> <b>5</b><small>things to tap on the first screen of Home</small></div><div><span>116 →</span> <b>59</b><small>words on that screen</small></div><div><span>4 →</span> <b>3</b><small>tabs</small></div><div><span>2 →</span> <b>1</b><small>onboarding flows</small></div></div></div>`, SRC)

const screens = SCREENS.map(([key, title, lead, problem, why], i) => pageShell(i + 2, total, title, lead,
  `<div class="side"><figure><figcaption>Before · Version 16</figcaption><img src="${img(`${key}-before`)}" alt=""></figure><figure class="new"><figcaption>Version 17</figcaption><img src="${img(`${key}-after`)}" alt=""></figure>
   <div class="why"><div class="prob"><b>What we saw</b><p>${problem}</p></div><h2>What we changed, and why</h2><ol>${why.map(([c, r]) => `<li><b>${c}</b><p>${r}</p></li>`).join('')}</ol></div></div>`, SRC))

const last = pageShell(total, total, 'All screens of Version 17', 'One room, from the first minute to the last light of the evening.',
  `<div class="all">${['welcome', 'new', 'plan', 'player', 'chat', 'journey', 'me'].map((k) => `<img src="${img(`${k}-after`)}" alt="">`).join('')}</div>`, SRC)

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Aurelia design version 17</title><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 900}
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font:400 11.5pt/1.45 M;color:#2b1a0b}
section{width:297mm;height:210mm;padding:13mm 16mm 9mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:#fbf7f0}
header{display:flex;align-items:center;gap:10px}header img{height:26px}h1{font-size:23pt;font-weight:500;line-height:1.15;margin:0;flex:1;letter-spacing:-0.01em}.pn{font-size:9pt;color:#8c7b69}
.lead{margin:5px 0 0;color:#6b5a49;font-size:12.5pt}main{flex:1;min-height:0;margin-top:9mm}footer{font-size:8.5pt;color:#8c7b69}
h2{font-size:13pt;font-weight:700;margin:0 0 8px}
.side{display:grid;grid-template-columns:64mm 64mm 1fr;gap:9mm;height:100%;align-items:start}
figure{margin:0}figcaption{font-size:10pt;font-weight:700;color:#8c7b69;margin-bottom:5px;text-transform:uppercase;letter-spacing:.06em}
figure img{width:100%;max-height:150mm;object-fit:cover;object-position:top;border-radius:14px;border:1px solid #e9decc;display:block}
figure.new figcaption{color:#9a5b0c}figure.new img{border:2px solid #f2b705}
.prob{background:#fff;border:1px solid #efe4d3;border-radius:12px;padding:10px 14px;margin-bottom:14px}.prob b{font-size:9.5pt;text-transform:uppercase;letter-spacing:.06em;color:#8c7b69}.prob p{margin:3px 0 0}
.why ol{margin:0;padding:0;list-style:none;counter-reset:n}.why li{counter-increment:n;position:relative;padding:0 0 11px 34px}.why li:before{content:counter(n);position:absolute;left:0;top:1px;width:23px;height:23px;border-radius:50%;background:linear-gradient(135deg,#ffe682,#f2b705 55%,#ff881b);font-weight:800;font-size:10pt;display:flex;align-items:center;justify-content:center}
.why li b{font-size:12.5pt}.why li p{margin:1px 0 0;color:#6b5a49}
.cover{display:grid;grid-template-columns:1fr 1.25fr;gap:10mm 14mm}.cover ul,.cover ol{margin:0;padding-left:20px}.cover li{margin:0 0 7px;font-size:12.5pt}
.who,.rules{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:16px 20px}
.nums{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,1fr);gap:10mm}.nums div{background:#fff3d6;border-radius:14px;padding:12px 16px}.nums span{font-size:15pt;color:#8c7b69}.nums b{font-size:26pt;font-weight:800}.nums small{display:block;font-size:10pt;color:#6b5a49;margin-top:2px}
.all{display:grid;grid-template-columns:repeat(7,1fr);gap:5mm;align-items:start}.all img{width:100%;border-radius:10px;border:1px solid #e9decc}
</style><body>${cover}${screens.join('')}${last}</body></html>`

const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const page = await browser.newPage()
await page.setContent(html)
await page.evaluate(() => document.fonts.ready)
const over = await page.$$eval('main', (ms) => ms.map((m, i) => (m.scrollHeight > m.clientHeight + 1 ? i + 1 : 0)).filter(Boolean))
if (over.length) throw new Error(`pages overflow: ${over.join(', ')}`)
await page.pdf({ path: resolve(here, 'aurelia-v17-design-reasons.pdf'), preferCSSPageSize: true, printBackground: true })
const png = process.argv.indexOf('--png')
if (png > 0) { await page.setViewportSize({ width: 1123, height: 794 }); const n = await page.$$eval('section', (s) => s.length); for (let i = 0; i < n; i++) await (await page.$$('section'))[i].screenshot({ path: `${process.argv[png + 1]}/p${i + 1}.png` }) }
await browser.close()
console.log('ok', total, 'pages')
