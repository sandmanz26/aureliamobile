// Builds aurelia-design-reasons-v19-v21.pdf (A4 landscape): the same screen in v19, v20 and v21, side by side, with why.
//   node docs/reports/design-reasons-v19-v21/build-pdf.mjs [--png <folder>]
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../..')
const b64 = (p) => readFileSync(p).toString('base64')
const font = b64(resolve(root, 'public/fonts/mulish-variable.woff2')), mark = b64(resolve(root, 'src/assets/aurelia-mark.png'))
const img = (v, n) => { const p = resolve(here, `img/v${v}-${n}.jpg`); return existsSync(p) ? `<img class="ph" src="data:image/jpeg;base64,${b64(p)}" alt="">` : '' }
const V = { 19: 'Version 19', 20: 'Version 20', 21: 'Version 21' }
// One page a screen. Each column: what is on the screen, and why. `none` = the screen does not exist in that version.
const SCREENS = [
  { key: 'today', title: 'Today', lead: 'The first screen after signing in. It should say one thing to do, and why.', cols: {
    19: ['Tonight’s practice is chosen by the AI brain (here: done for today).', 'In v18 the practice was the next of eight, whatever the person had answered. Now the AI brain picks it from their answers, and says the reason.'],
    20: ['Adds “Something for right now”, and a reminder asked once.', 'Most people leave a wellness app in the first weeks. A reminder at the right moment and a short help between chapters are what studies link to coming back.'],
    21: ['The same, but the ask field stays in view and answers fold away.', 'The reminder question had pushed the ask field off the screen. A card that has been answered has nothing more to say, so it leaves.'] } },
  { key: 'after', title: 'After a chapter', lead: 'The moment a chapter ends: the person has just said how they feel.', cols: {
    19: ['“This one is not for me” under the result.', 'A practice that left someone heavy used to come back anyway. Now the person can rest it, and the plan listens.'],
    20: ['Six words to choose from: calm, lighter, sleepy…', 'A number from 1 to 5 teaches nobody a word for what they feel. One optional tap gives the week something to say back.'],
    21: ['The chosen word gets a tick; the others step back.', 'A tap that only changes colour is easy to doubt on a phone. The tick says: taken.'] } },
  { key: 'sheet', title: 'Right now: asking', lead: 'For a hard moment that is not chapter time: awake at 3 am, tense before a meeting.', cols: {
    19: [null, 'Version 19 offered tonight’s chapter or nothing. A person awake at 3 am had no short help.'],
    20: ['Three short helps that fit the plan, three minutes each.', 'Very short exercises given in the moment lower stress right after. They do not count as chapters, so nothing is owed.'],
    21: ['The sheet slides up with a handle; Escape closes it.', 'A sheet that appears at once gives no sign it can be put away. The handle and the movement show where it came from and how it goes.'] } },
  { key: 'now', title: 'Right now: the three minutes', lead: 'The short practice itself, line by line.', cols: {
    19: [null, 'Not in Version 19.'],
    20: ['One line at a time, and a thin bar for the time.', 'Lines on a dark screen, nothing to operate. The practice comes from the brain’s own scripts, inside the person’s health notes.'],
    21: ['A light that breathes inside a ring that fills.', 'Three minutes of text gave the breath nothing to follow. The light does, in for four and out for six. It stays still for people with a breathing or panic note.'] } },
  { key: 'journey', title: 'Journey', lead: 'Where the person stands, in their own answers.', cols: {
    19: ['Where the plan stands: the step, and how many chapters left them lighter.', 'The plan used to end by counting to chapter 42. Now “this has changed” is said only when their own check-ins say so.'],
    20: ['Adds “This week” in words, and nights in a week, not in a row.', 'A streak that one missed night resets makes people feel they failed. Three nights in any week takes nothing back.'],
    21: ['The week as seven days, lit one by one.', 'A week is seven days, and people look for the days. The words stay underneath.'] } },
  { key: 'reminder', title: 'Me', lead: 'What Aurelia keeps about the person, and what they can change.', cols: {
    19: ['Health notes as a row: eight notes, changeable.', 'The health answer could never be changed. A pregnancy ends, a knee heals; the notes must follow.'],
    20: ['Adds the reminder: four times, one tap.', 'One app found its reminder buried in settings, used by under 1%. Ours is asked once after chapter 1 and lives here after.'],
    21: ['The chosen time settles with a small pop.', 'The same answer to every tap across the app: it was taken.'] } },
]
const TOTAL = SCREENS.length + 2
const page = (n, title, lead, body, foot = 'Staging only. Each version keeps everything from the one before it.') => `<section><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${n} / ${TOTAL}</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${foot}</footer></section>`
const p1 = page(1, 'Design reasons: Version 19, 20 and 21', 'Three steps on the same screens. Each answers a different question.',
  `<div class="three">
  <div class="card"><span class="tag">Version 19</span><h2>Is tonight’s practice the right one for me?</h2><p>The AI brain chooses each night’s practice from the person’s own answers and health notes, and says why.</p><p class="from"><b>Comes from</b> the AI brain (v6): 40 guided practices, the rules for repeating, resting and health.</p></div>
  <div class="card"><span class="tag">Version 20</span><h2>What helps me between chapters, and brings me back?</h2><p>A reminder, a short help for right now, a word for the feeling, the night asked about, a week in view.</p><p class="from"><b>Comes from</b> a look at other apps and at studies of what keeps people practising.</p></div>
  <div class="card on"><span class="tag">Version 21</span><h2>Did my tap land, and what is happening?</h2><p>Nothing new is asked. What is there answers a tap, moves for a reason and is easier to read.</p><p class="from"><b>Comes from</b> a roast of Version 20 on a real phone size. One rule: a movement must tell the person something.</p></div></div>
  <div class="answer gap"><b>19 decides what to offer. 20 looks after the hours in between. 21 makes it feel answered.</b><span>The next pages show the same screen in all three, with what changed and why.</span></div>`)
const col = (s, v) => { const [what, why] = s.cols[v]; const key = s.key; return `<div class="col${v === 21 ? ' on' : ''}"><span class="tag">${V[v]}</span>${what === null ? '<div class="ph none"><span>Not in this version</span></div>' : img(v, key)}<div class="txt">${what === null ? '' : `<p class="what">${what}</p>`}<p class="why"><b>Why</b> ${why}</p></div></div>` }
const screens = SCREENS.map((s, i) => page(i + 2, s.title, s.lead, `<div class="cols">${[19, 20, 21].map((v) => col(s, v)).join('')}</div>`))
const last = page(TOTAL, 'What each version rests on', 'Where the reasons come from, and how far each has been checked.',
  `<table class="list"><thead><tr><th></th><th>Version 19</th><th>Version 20</th><th>Version 21</th></tr></thead><tbody>
  <tr><th>The reason</th><td>The practice should follow the person, not a fixed order</td><td>The app should be useful between chapters, and a missed night should cost nothing</td><td>Every tap should be answered; nothing should move without a reason</td></tr>
  <tr><th>Based on</th><td>The AI brain’s rules: repeat up to three times, rest what left them heavy, bring back what left them lighter</td><td>Published studies and other apps: reminders and personal fit go with staying; streaks that break discourage</td><td>Looking at Version 20 running on phone sizes and writing down what was weak</td></tr>
  <tr><th>Checked by</th><td>The app’s choices held equal to the brain’s on 33,600 chapters; never outside a health note</td><td>Each part tested; driven on three phone sizes and two desktop sizes</td><td>Rules tested: only Version 21 moves; nothing moves when the phone asks for less motion</td></tr>
  <tr><th>Not yet</th><td colspan="3">No real person and no clinician has tried or reviewed any of the three. The sizes (three nights, seven chapters, six words, the breathing pace) are our choices.</td></tr></tbody></table>
  <div class="answer gap"><b>Try them in order on staging: the Design picker, top right.</b><span>Pick 19, 20 or 21, sign in, start a plan, play a chapter. Add ?speed=30 to the address to run a chapter quickly.</span></div>`,
  'Longer notes for each: docs/design/v19-ux-audit.md, v20-research-and-roast.md, v21-micro-interactions.md.')
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Aurelia: design reasons, versions 19 to 21</title><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 900}
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font:400 12pt/1.4 M;color:#2b1a0b}
section{width:297mm;height:210mm;padding:11mm 16mm 7mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:#fbf7f0}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:10px}header img{height:26px}h1{font-size:24pt;font-weight:500;line-height:1.15;margin:0;flex:1;letter-spacing:-.01em}.pn{font-size:9pt;color:#8c7b69}
.lead{margin:4px 0 0;color:#6b5a49;font-size:12.5pt}main{flex:1;min-height:0;margin-top:5mm}footer{font-size:9pt;color:#7a6a58;padding-top:5px}
h2{font-size:15pt;font-weight:700;line-height:1.25;margin:10px 0 8px}p{margin:0}table{border-collapse:collapse;width:100%}td,th{text-align:left;vertical-align:top}
.gap{margin-top:6mm}.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6mm}
.card{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:16px 18px}.card.on{border:2px solid #f2b705;background:#fffdf8}.from{margin-top:12px;font-size:10.5pt;color:#6b5a49}.from b{color:#2b1a0b}
.tag{display:inline-block;font:700 9.5pt M;border-radius:20px;padding:3px 11px;background:#f3eadb;color:#5a4630}.on .tag{background:#ffe9b0;color:#7a4b00}
.answer{background:#fff3d6;border:2px solid #f2b705;border-radius:14px;padding:12px 18px}.answer b{display:block;font-size:16pt;font-weight:700}.answer span{color:#4b3a29}
.cols{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6mm;height:100%}.col{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:9px 14px 10px;display:flex;flex-direction:column;align-items:center;gap:6px}.col.on{border:2px solid #f2b705;background:#fffdf8}
.col .tag{align-self:flex-start}.ph{width:49mm;height:103mm;object-fit:cover;object-position:top;border-radius:10px;border:1px solid #e9dcc8;display:block;flex:none}.ph.none{display:flex;align-items:center;justify-content:center;background:repeating-linear-gradient(135deg,#f7efe2,#f7efe2 8px,#fbf7f0 8px,#fbf7f0 16px);color:#8c7b69;font-size:10pt;text-align:center;padding:8px}
.txt{align-self:stretch}.what{font-size:11.5pt;font-weight:700;line-height:1.3;margin-bottom:4px}.why{font-size:9.8pt;line-height:1.35;color:#4b3a29}.why b{display:inline;font-size:8.5pt;letter-spacing:.06em;text-transform:uppercase;color:#a0611a;margin-right:4px}
.list{background:#fff;border:1px solid #efe4d3;border-radius:14px;border-collapse:separate;border-spacing:0;overflow:hidden}.list th,.list td{padding:9px 14px;border-bottom:1px solid #f3eadb;font-size:11pt;line-height:1.35}.list tr:last-child>*{border-bottom:0}.list thead th{background:#f6eee1;font-size:11pt}.list tbody th{width:13%;font-weight:700}.list td{width:29%}
</style><body>${p1}${screens.join('')}${last}</body></html>`
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const pg = await browser.newPage(); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready)
const over = await pg.$$eval('main', (ms) => ms.map((m, i) => (m.scrollHeight > m.clientHeight + 1 ? `${i + 1} (+${m.scrollHeight - m.clientHeight}px)` : 0)).filter(Boolean))
await pg.pdf({ path: resolve(here, 'aurelia-design-reasons-v19-v21.pdf'), preferCSSPageSize: true, printBackground: true })
const png = process.argv.indexOf('--png')
if (png > 0) { await pg.setViewportSize({ width: 1123, height: 794 }); const s = await pg.$$('section'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `${process.argv[png + 1]}/p${i + 1}.png` }) }
await browser.close(); console.log(over.length ? `OVERFLOW ${over}` : 'ok'); process.exit(0)
