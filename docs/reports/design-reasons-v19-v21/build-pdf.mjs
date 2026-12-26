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
// One page a screen. Each column: what is on the screen, why, and the details. `null` = not in that version.
const SCREENS = [
  { key: 'health', title: 'Start: the health question', lead: 'Asked once before the first plan, so nothing unsuitable is offered.', cols: {
    19: ['Eight notes, as chips. More than one can be chosen.', 'Version 18 had four notes. Nothing for people who cannot walk far, get panic attacks, or hear or see badly. The AI brain has lines for all of them.', ['Asthma or breathing, heart, pregnancy, pain, mobility, panic attacks, hearing, low vision', 'A practice then says the line for the note: hands instead of feet, something to hear instead of something to see', '“Rather not say” keeps the short, safe list']],
    20: ['Unchanged.', 'The question already did its job. Version 20 changed what happens after the plan is made, not before.', []],
    21: ['Unchanged.', 'No movement was added here: a list of choices should stay still while it is being read.', []] } },
  { key: 'plan', title: 'Start: the plan', lead: 'What the person agrees to before the first chapter.', cols: {
    19: ['The plan, why it fits, what it takes, and Begin.', 'The first practice now comes from the AI brain for this goal, these minutes and these health notes, not from a fixed list of eight.', ['40 guided practices across the four plans', 'The same practice up to three chapters running, so it can become familiar']],
    20: ['Adds one line: “This is practice, not treatment.”', 'The app never said what it is. A wellness app that people use on hard days should say so once, and point to help.', ['Said once, on the plan, not on every screen', '“Need someone now?” stays on every screen']],
    21: ['Unchanged.', 'Nothing here needed to move.', []] } },
  { key: 'done', title: 'Today, after a chapter', lead: 'The first screen. In the evening after the chapter it should ask for nothing more.', cols: {
    19: ['“Rest well”, the path, the next light, the ask field.', 'One screen, one thing to do. The next light said “2 more nights in a row”.', ['The practice and its reason show before the chapter (next page)', 'The page behind the Library tab is now called Library, not Discover']],
    20: ['Adds “Something for right now” and the reminder question.', 'Most people leave a wellness app within weeks. A reminder and a short help between chapters are what studies link to coming back.', ['The next light became “2 more nights this week”', 'The reminder question sat above the ask field and pushed it down: fixed in the next step']],
    21: ['Same parts; the ask field stays in view.', 'The reminder question moved under the ask field (also in Version 20 now). The bell rings once so it is noticed without being in the way.', ['The landed tab lifts once', 'An answered card folds away']] } },
  { key: 'morning', title: 'Today, the next morning', lead: 'The next chapter is ready. This is where the person decides to continue.', cols: {
    19: ['The next practice, its length, and one line saying why this one.', 'Today named the practice but never why. Now: a first easy one, the same as last time, it left you lighter before, or short after heavy days.', ['Heavy twice: that practice rests for seven chapters', 'Lighter twice: it comes back every third chapter', 'After two heavy check-ins the next chapters are three minutes and ask nothing']],
    20: ['Adds “How was the night?” Rough, Okay, Good, Skip.', 'A sleep plan that asks how you feel after ten minutes of practice, and never how you slept, is flying blind. One tap in the morning.', ['Only the morning after a sleep chapter', 'Asked once a day; Skip is a real answer', 'It shows up in the week on Journey']],
    21: ['The answered card thanks, then folds away.', 'A card that has been answered has nothing more to say. Leaving it there all day makes the screen look unfinished.', ['After 2.6 seconds; at once after Skip', 'The space closes smoothly, nothing jumps']] } },
  { key: 'after', title: 'After a chapter', lead: 'The chapter has ended and the person has said how they feel, from Heavy to At ease.', cols: {
    19: ['“This one is not for me” under the result.', 'A practice that left someone heavy used to come back a few nights later. Now the person can rest it, and the plan listens.', ['Resting lasts seven chapters', 'On a short phone the light is smaller so “Rest well” is never cut off']],
    20: ['Six words that fit the answer: calm, lighter, sleepy…', 'A number from 1 to 5 teaches nobody a word for what they feel. One optional tap gives the week something to say back.', ['Different words for a heavy answer than for a light one', 'Only the person sees it', 'The chapter counts whether or not a word is chosen']],
    21: ['The chosen word gets a tick; the others step back.', 'A tap that only changes colour is easy to doubt on a phone. The tick says: taken.', ['A soft tap can be felt on phones that allow it', 'A soft edge shows the list can scroll on a short phone']] } },
  { key: 'remask', k19: null, title: 'The reminder', lead: 'Asked once, after the first chapter, on Today.', cols: {
    19: [null, 'There was no reminder on this line. The only way to get one was to ask the chat for a calendar file.', []],
    20: ['Four times, one tap, or “No thanks”.', 'In trials, reminders go with more use. One well-known app found its reminder buried in settings, used by under 1%, and moving it up went with better retention.', ['A calendar file: the phone’s own calendar rings, no account, nothing sent', 'Asked once; after that it lives in Me', 'Times fit the plan: evenings for sleep']],
    21: ['The bell rings once; the answer fades in with a tick.', 'A question that appears in the middle of a page is easy to miss. One small movement draws the eye, then it is still.', ['Placed under the ask field', 'No movement at all if the phone asks for less motion']] } },
  { key: 'sheet', title: 'Right now: asking', lead: 'For a hard moment that is not chapter time: awake at 3 am, tense before a meeting.', cols: {
    19: [null, 'Version 19 offered tonight’s chapter or nothing. The one-minute breathing was hidden for anybody with asthma, a heart condition, pregnancy or panic attacks.', []],
    20: ['Three short helps that fit the plan, three minutes each.', 'Very short exercises given in the moment lower stress right after. They do not count as chapters, so nothing is owed and nothing is asked after.', ['Cannot sleep, thoughts racing, tense, feeling low: the three that fit the plan', 'From the AI brain’s own scripts', 'Never a breathing exercise against a health note']],
    21: ['The sheet slides up with a handle; Escape closes it.', 'A sheet that appears at once gives no sign it can be put away. The handle and the movement show where it came from and how it goes.', ['The options arrive one by one', 'A tap outside closes it too']] } },
  { key: 'now', title: 'Right now: the three minutes', lead: 'The short practice itself, line by line.', cols: {
    19: [null, 'Not in Version 19.', []],
    20: ['One line at a time, and a thin bar for the time.', 'Lines on a dark screen, nothing to operate. It runs on its own clock and ends by itself.', ['Close at any time', 'Ends with “That is it. Nothing more to do.”']],
    21: ['A light that breathes inside a ring that fills.', 'Three minutes of text gave the breath nothing to follow. The light does: in for four, out for six. The ring shows how far.', ['Each line fades into the next', 'For a breathing or panic note the light stays still: a pace on screen is a breathing instruction']] } },
  { key: 'journey', title: 'Journey', lead: 'Where the person stands, in their own answers.', cols: {
    19: ['Where the plan stands: step 1, 2 or 3, and how many chapters left them lighter.', 'The plan used to end by counting to chapter 42, whatever the check-ins said. A person could “arrive” having felt heavy every night.', ['“This has changed” only when five of the last seven were lighter', 'Never before the second step', 'Shows what works for them and what is resting']],
    20: ['Adds “This week”, and three nights in a week, not in a row.', 'A streak that one missed night resets makes people feel they failed; studies advise against announcing a break. Any three nights in a week takes nothing back.', ['Chapters, nights, the words chosen, what left them lighter', 'A quiet week is said plainly', 'What helped is named only when it did twice']],
    21: ['The week as seven days, lit one by one.', 'A week is seven days, and people look for the days. The words stay underneath.', ['Today is marked', 'A day lights only if a chapter was played']] } },
  { key: 'me', title: 'Me', lead: 'What Aurelia keeps about the person, and what they can change.', cols: {
    19: ['Health notes as a row that says what is kept.', 'The health answer could never be changed. A pregnancy ends, a knee heals, somebody taps “Rather not say” in a hurry.', ['Opens the same question as Start', 'Forget is one tap']],
    20: ['Adds the reminder row: the time kept, and the four times to change it.', 'A setting asked once must be findable afterwards, in the place people look for settings.', ['A new time gives a new calendar file', '“None” removes it']],
    21: ['The chosen time settles with a small pop.', 'The same answer to every tap across the app: it was taken.', ['The row opens with a short fade']] } },
  { key: 'healthsheet', title: 'Me: changing the health notes', lead: 'The same eight notes, any time.', cols: {
    19: ['A sheet with the eight notes, Save and Forget.', 'What the app holds about a person’s health should be visible and changeable by them, without starting over.', ['On a computer it opens as a dialog in the middle', 'The plan’s next practice follows the new notes']],
    20: ['Unchanged.', 'Version 20 added the reminder beside it, not inside it.', []],
    21: ['Unchanged.', 'Kept still on purpose.', []] } },
]
const LISTS = [
  { v: 19, title: 'Version 19: every change', lead: 'The practice follows the person. From an audit of Version 18 against the AI brain.', rows: [
    ['Which practice', 'The next of 8, in a fixed order', 'Chosen by the AI brain from 40 guided practices', 'The brain knows what suits a goal, a length and a health note. The app ignored it.'],
    ['Repeating', 'A new kind every night', 'The same practice up to three chapters running', 'Nothing could become familiar, and nobody can judge a practice after one try.'],
    ['What did not help', 'Came back anyway', 'Rests seven chapters after two heavy answers; “This one is not for me” rests it at once', 'The plan should listen to the answers it asks for.'],
    ['What helped', 'No memory of it', 'Comes back every third chapter after two lighter answers', 'Keep what works.'],
    ['Hard days', 'Same length, same questions', 'After two heavy check-ins: three minutes, nothing asked', 'On a hard day less is more likely to be done.'],
    ['Reaching the goal', 'By counting to the last chapter', 'Only when five of the last seven chapters left them lighter', 'A person could “arrive” having felt heavy every night.'],
    ['Health notes', 'Four, asked once, never changeable', 'Eight, changeable in Me', 'Health changes. And four notes left many people out.'],
    ['Why this one', 'Not said', 'One line under the practice', 'A reason makes a suggestion easier to accept.'],
    ['Library', 'The tab said Library, the page said Discover', 'Library in both', 'One name for one place.']] },
  { v: 19, title: 'Version 19: on a real phone and on a computer', lead: 'Found from a capture on a real phone, and from looking at 1440 and 1024 wide.', rows: [
    ['Tab bar and the home indicator', 'The bar sat on the phone’s home indicator', 'It keeps clear of it', 'The page never asked the phone for its safe area, so the space was always zero.'],
    ['The active tab', 'A wide pill hugging the left edge', 'Centred on its tab, at most 76 px wide, 8 px from the sides', 'It looked broken on a 393 px phone.'],
    ['Tab labels', 'On two different baselines', 'One baseline', 'Icons of two sizes, each centred with its label.'],
    ['Tab bar colour', 'White with a grey line on a cream page', 'The page’s cream, a warm line', 'It kept an older version’s surface.'],
    ['Short phones', '“Rest well” cut off after a chapter', 'A smaller light; the screen can scroll', 'A fixed-height screen with one more line than before.'],
    ['Computer: Journey', 'Where-it-stands below the fold', 'In the left column', 'Wide screens have room for both.'],
    ['Computer: health notes', 'A phone sheet stretched wide', 'A dialog in the middle', 'A bottom sheet is a phone pattern.']] },
  { v: 20, title: 'Version 20: every change', lead: 'Care between chapters. From competitor research and published studies.', rows: [
    ['A reminder', 'None', 'Asked once after chapter 1: four times, one tap, a calendar file', 'In 79 trials, reminders go with more use. One app’s buried reminder was used by under 1%.'],
    ['Right now', 'Tonight’s chapter or nothing', 'Three short helps, three minutes, not counted', 'Very short exercises given in the moment lower stress right after.'],
    ['A word for the feeling', 'A number from 1 to 5', 'Six words that fit the answer, optional', 'Naming a feeling is a skill; a number does not teach it.'],
    ['The night', 'Never asked', '“How was the night?” the next morning', 'Proven sleep programmes keep a sleep diary. Tracking symptoms goes with staying.'],
    ['The second milestone', 'Three nights in a row', 'Three nights in a week', 'A broken streak discourages most when it feels like the person’s fault.'],
    ['The week', 'Only the whole plan', '“This week” in up to four lines', 'People need to see the recent past, not only the whole road.'],
    ['What it is', 'Not said', '“This is practice, not treatment”, on the plan', 'Honesty about limits, and where help is.'],
    ['The chat', 'Named practices the plan no longer plays', 'Names tonight’s real practice', 'Two parts of one app must agree.'],
    ['Computer', 'New parts stacked oddly', 'Under the ask field, in the words’ column, in reading order', 'Reading order should match importance.']] },
  { v: 21, title: 'Version 21: every change', lead: 'Micro-interactions. From a roast of Version 20. Rule: a movement must tell the person something.', rows: [
    ['A chosen answer', 'Only a colour change', 'A small pop and a tick; the others step back', 'On a phone a colour change is easy to doubt.'],
    ['The reminder question', 'Appeared silently', 'The bell rings once; the confirmation fades in', 'Noticed once, then still.'],
    ['The right-now sheet', 'Appeared at once; Escape did nothing', 'Slides up, a handle, options one by one, Escape closes', 'Show where it came from and how it goes.'],
    ['The three minutes', 'A thin bar', 'A breathing light in a ring that fills; lines fade into each other', 'Give the breath something to follow.'],
    ['The week', 'Text only', 'Seven days lit one by one, today marked', 'People look for the days.'],
    ['An answered card', 'Stayed all day', 'Folds away after a moment', 'Nothing more to say.'],
    ['The tab landed on', 'No response', 'Lifts once', 'Confirms the move.'],
    ['Reminder position (also 20)', 'Pushed the ask field off screen', 'Under the ask field', 'The main action must stay in view.'],
    ['After screen on short phones (also 20)', 'Words cut with a hard edge', 'A soft edge where it scrolls', 'A hard cut reads as broken, a fade as “more”.'],
    ['Safety and access', '—', 'The light stays still for a breathing or panic note; nothing moves when the phone asks for less motion', 'A pace on screen is a breathing instruction.']] },
]
const TOTAL = 1 + LISTS.length + SCREENS.length + 2
let n = 0
const page = (title, lead, body, foot = 'Staging only. Each version keeps everything from the one before it.') => `<section><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${++n} / ${TOTAL}</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${foot}</footer></section>`
const p1 = page('Design reasons: Version 19, 20 and 21', 'Three steps on the same screens. Each answers a different question.',
  `<div class="three">
  <div class="card"><span class="tag">Version 19</span><h2>Is tonight’s practice the right one for me?</h2><p>The AI brain chooses each night’s practice from the person’s own answers and health notes, and says why.</p><p class="from"><b>Comes from</b> an audit of Version 18 against the AI brain (v6), and a capture from a real phone.</p><p class="cnt">9 changes to the plan · 5 on a real phone · 2 on a computer</p></div>
  <div class="card"><span class="tag">Version 20</span><h2>What helps me between chapters, and brings me back?</h2><p>A reminder, a short help for right now, a word for the feeling, the night asked about, a week in view.</p><p class="from"><b>Comes from</b> a look at other apps and at studies of what keeps people practising.</p><p class="cnt">8 changes · 1 on a computer</p></div>
  <div class="card on"><span class="tag">Version 21</span><h2>Did my tap land, and what is happening?</h2><p>Nothing new is asked. What is there answers a tap, moves for a reason and is easier to read.</p><p class="from"><b>Comes from</b> a roast of Version 20. One rule: a movement must tell the person something.</p><p class="cnt">7 movements · 2 fixes · 1 safety rule</p></div></div>
  <div class="answer gap"><b>19 decides what to offer. 20 looks after the hours in between. 21 makes it feel answered.</b><span>Pages 2 to 5 list every change with its reason. Pages 6 to ${1 + LISTS.length + SCREENS.length + 1} show the same screen in all three, side by side.</span></div>`)
const lists = LISTS.map((l) => page(l.title, l.lead, `<table class="list chg"><thead><tr><th>What</th><th>Before</th><th>Now</th><th>Why</th></tr></thead><tbody>${l.rows.map((r) => `<tr><th>${r[0]}</th><td class="bf">${r[1]}</td><td class="nw">${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table>`, 'Sources and measurements for each: docs/design/v19-ux-audit.md, v20-research-and-roast.md, v21-micro-interactions.md.'))
const col = (s, v) => { const [what, why, more] = s.cols[v]; return `<div class="col${v === 21 ? ' on' : ''}"><span class="tag">${V[v]}</span>${what === null ? '<div class="ph none"><span>Not in this version</span></div>' : img(v, s.key)}<div class="txt">${what === null ? '' : `<p class="what">${what}</p>`}<p class="why"><b>Why</b> ${why}</p>${more.length ? `<ul>${more.map((m) => `<li>${m}</li>`).join('')}</ul>` : ''}</div></div>` }
const screens = SCREENS.map((s) => page(s.title, s.lead, `<div class="cols">${[19, 20, 21].map((v) => col(s, v)).join('')}</div>`))
const dimg = (v) => `<div class="dk${v === 21 ? ' on' : ''}"><span class="tag">${V[v]}</span><img src="data:image/jpeg;base64,${b64(resolve(here, `img/v${v}-desk.jpg`))}" alt=""></div>`
const DESK = { 19: ['The words on the left, the light on the right, the whole road along the bottom.', 'A wide screen has room to show the road whole; on a phone it scrolls sideways.'], 20: ['The right-now line and the reminder sit under the ask field.', 'New parts go in the words’ column, in the order they matter.'], 21: ['The same layout; the sheet opens as a dialog that fades in.', 'A sheet sliding from the bottom is a phone pattern; on a computer it would travel too far.'] }
const pDesk = page('On a computer: Today', 'The same content at 1440 px wide. Only rules for 1024 px and wider were added; the phone layout is untouched.', `<div class="three">${[19, 20, 21].map((v) => `<div>${dimg(v)}<p class="what" style="margin-top:8px">${DESK[v][0]}</p><p class="why"><b>Why</b> ${DESK[v][1]}</p></div>`).join('')}</div>`)
const last = page('What each version rests on', 'Where the reasons come from, and how far each has been checked.',
  `<table class="list"><thead><tr><th></th><th>Version 19</th><th>Version 20</th><th>Version 21</th></tr></thead><tbody>
  <tr><th>The reason</th><td>The practice should follow the person, not a fixed order</td><td>The app should be useful between chapters, and a missed night should cost nothing</td><td>Every tap should be answered; nothing should move without a reason</td></tr>
  <tr><th>Based on</th><td>The AI brain’s rules: repeat up to three times, rest what left them heavy, bring back what left them lighter</td><td>A review of 79 trials (reminders, personal fit and symptom tracking go with staying), a study of streaks, a guideline body’s view of a sleep programme, other apps</td><td>Looking at Version 20 running on phone sizes and writing down what was weak</td></tr>
  <tr><th>Checked by</th><td>The app’s choices held equal to the brain’s on 33,600 chapters; never outside a health note. Tab bar measured at 320 to 430 px</td><td>Each part tested; driven on three phone sizes and two computer sizes. Versions 18 and 19 unchanged, to the pixel</td><td>Rules tested: only Version 21 moves; nothing moves when the phone asks for less motion. Version 19 unchanged</td></tr>
  <tr><th>Not yet</th><td colspan="3">No real person and no clinician has tried or reviewed any of the three. The sizes (three chapters running, seven chapters of rest, five of seven, three nights in a week, six words, four in and six out) are our choices. Tried in one browser engine only, not on a real phone’s own browser.</td></tr></tbody></table>
  <div class="answer gap"><b>Try them in order on staging: the Design picker, top right.</b><span>Pick 19, 20 or 21, sign in, start a plan, play a chapter. Add ?speed=30 to the address to run a chapter quickly.</span></div>`,
  'Longer notes for each: docs/design/v19-ux-audit.md, v20-research-and-roast.md, v21-micro-interactions.md.')
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Aurelia: design reasons, versions 19 to 21</title><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 900}
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font:400 12pt/1.4 M;color:#2b1a0b}
section{width:297mm;height:210mm;padding:11mm 16mm 7mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:#fbf7f0}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:10px}header img{height:26px}h1{font-size:24pt;font-weight:500;line-height:1.15;margin:0;flex:1;letter-spacing:-.01em}.pn{font-size:9pt;color:#8c7b69}
.lead{margin:4px 0 0;color:#6b5a49;font-size:12.5pt}main{flex:1;min-height:0;margin-top:4mm}footer{font-size:9pt;color:#7a6a58;padding-top:5px}
h2{font-size:15pt;font-weight:700;line-height:1.25;margin:10px 0 8px}p{margin:0}table{border-collapse:collapse;width:100%}td,th{text-align:left;vertical-align:top}
.gap{margin-top:6mm}.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6mm}
.card{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:16px 18px}.card.on{border:2px solid #f2b705;background:#fffdf8}.from{margin-top:12px;font-size:10.5pt;color:#6b5a49}.from b{color:#2b1a0b}
.tag{display:inline-block;font:700 9.5pt M;border-radius:20px;padding:3px 11px;background:#f3eadb;color:#5a4630}.on .tag{background:#ffe9b0;color:#7a4b00}
.answer{background:#fff3d6;border:2px solid #f2b705;border-radius:14px;padding:12px 18px}.answer b{display:block;font-size:16pt;font-weight:700}.answer span{color:#4b3a29}
.cols{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5mm;height:100%}.col{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:8px 13px 9px;display:flex;flex-direction:column;align-items:center;gap:5px}.col.on{border:2px solid #f2b705;background:#fffdf8}
.col .tag{align-self:flex-start}.ph{width:44.6mm;height:94mm;object-fit:cover;object-position:top;border-radius:9px;border:1px solid #e9dcc8;display:block;flex:none}.ph.none{display:flex;align-items:center;justify-content:center;background:repeating-linear-gradient(135deg,#f7efe2,#f7efe2 8px,#fbf7f0 8px,#fbf7f0 16px);color:#8c7b69;font-size:9.5pt;text-align:center;padding:8px}
.txt{align-self:stretch;min-width:0}.what{font-size:10.8pt;font-weight:700;line-height:1.26;margin-bottom:3px}.why{font-size:9.2pt;line-height:1.34;color:#4b3a29}.why b{display:inline;font-size:8pt;letter-spacing:.06em;text-transform:uppercase;color:#a0611a;margin-right:4px}
.txt ul{margin:4px 0 0;padding-left:13px}.txt li{font-size:8.7pt;line-height:1.28;color:#4b3a29;margin-bottom:1.5px}.cnt{margin-top:10px;font-size:10pt;font-weight:700;color:#a0611a}
.dk{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:9px 10px 10px}.dk.on{border:2px solid #f2b705}.dk img{display:block;width:100%;border-radius:8px;border:1px solid #e9dcc8;margin-top:6px}
.chg th,.chg td{font-size:10pt!important;padding:6.5px 12px!important}.chg tbody th{width:16%!important}.chg .bf{width:22%;color:#7a6a58}.chg .nw{width:30%;font-weight:600}.chg td:last-child{width:32%}
.list{background:#fff;border:1px solid #efe4d3;border-radius:14px;border-collapse:separate;border-spacing:0;overflow:hidden}.list th,.list td{padding:9px 14px;border-bottom:1px solid #f3eadb;font-size:11pt;line-height:1.35}.list tr:last-child>*{border-bottom:0}.list thead th{background:#f6eee1;font-size:11pt}.list tbody th{width:13%;font-weight:700}.list td{width:29%}
</style><body>${p1}${lists.join('')}${screens.join('')}${pDesk}${last}</body></html>`
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const pg = await browser.newPage(); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready)
const over = await pg.$$eval('main', (ms) => ms.map((m, i) => (m.scrollHeight > m.clientHeight + 1 ? `${i + 1} (+${m.scrollHeight - m.clientHeight}px)` : 0)).filter(Boolean))
await pg.pdf({ path: resolve(here, 'aurelia-design-reasons-v19-v21.pdf'), preferCSSPageSize: true, printBackground: true })
const png = process.argv.indexOf('--png')
if (png > 0) { await pg.setViewportSize({ width: 1123, height: 794 }); const s = await pg.$$('section'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `${process.argv[png + 1]}/p${i + 1}.png` }) }
await browser.close(); console.log(over.length ? `OVERFLOW ${over}` : 'ok'); process.exit(0)
