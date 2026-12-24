// Builds aurelia-product-audit.pdf (A4 landscape): the product audit of design v18 and what to add. The pictures in
// screens/ are captures of the built app at 402px, the staging bar cut off. The full findings are in AUDIT.md.
//
//   node docs/reviews/product-audit-2026-12/build-pdf.mjs [--png <folder>]
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../..')
const b64 = (p) => readFileSync(p).toString('base64')
const font = b64(resolve(root, 'public/fonts/mulish-variable.woff2'))
const mark = b64(resolve(root, 'src/assets/aurelia-mark.png'))
const pic = (n, cap = '', pos = 'top') => `<figure><img style="object-position:${pos}" src="data:image/jpeg;base64,${b64(resolve(here, 'screens', `${n}.jpg`))}" alt="">${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`
const link = (t, u) => `<a href="${u}">${t}</a>`
const PM = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`
const row = (k, v) => `<div class="r"><b>${k}</b><span>${v}</span></div>`
const add = (n, tag, title, what, rows) => `<div class="add"><h2><i>${n}</i>${title}<em class="${tag === 'Must' ? 'm' : tag === 'Should' ? 's' : 'l'}">${tag}</em></h2><p>${what}</p>${rows.map(([k, v]) => row(k, v)).join('')}</div>`

const SRC = 'Expert review of the staging app (design v18), 24 Dec 2026. Written by an AI, not by a clinician, and not user research. Effort is AI agent time, an estimate.'
const pages = [
  ['The answer: make it safe and real before making it bigger', 'The evening looks right. What sits behind it is not ready for a real person yet.',
    `<div class="two"><div class="box"><h2>Must have before real people</h2><ol class="n">
      <li><b>A safety net under every text box</b></li><li><b>One health question</b> before the first chapter</li><li><b>Seven real chapters</b> with a voice</li><li><b>A coach that reacts</b> to a hard night</li><li><b>A journey that is not lost</b> with the browser</li></ol></div>
      <div class="box"><h2>Should have for the retreat</h2><ol class="n" start="6"><li><b>Retreat mode:</b> the day, the host, and day 8</li><li><b>Before and after,</b> one tap each</li><li><b>One reminder,</b> tied to their routine</li></ol><h2 class="g">Later</h2><ol class="n" start="9"><li><b>“How Aurelia works”,</b> one honest page</li></ol></div></div>
      <div class="call"><b>The one that matters most is number 1.</b> Today a person can write “Everyone would be better off without me” and the app answers: “Thank you, that is enough to start. I will build your first session around it.”</div>
     <div class="lens"><div><b>UX</b>Clear evening, one thing to do. The start asks the same thing twice.</div><div><b>Brand</b>The light is ours alone. Invented numbers undo the trust it earns.</div><div><b>Psychology</b>Kind about missed nights. Blind to heavy ones.</div><div><b>Wellness</b>A good frame with no practice inside it yet, and no health question.</div></div>`],
  ['What already works. Keep it.', 'Walked for a simulated week at phone size: first evening, two heavy nights, a missed stretch, coming back, no network.',
    `<div class="four">${pic('wk2-home', '<b>One thing to do.</b> One sentence, one light to tap, help in the corner.')}${pic('wk2-feel', '<b>A kind check-in.</b> One scale, nothing chosen for you, and you can decline.')}${pic('wk5-missed', '<b>No guilt.</b> After days away: “No catching up needed.”')}${pic('offline-sw-player', '<b>Works without internet.</b> After one full visit the chapter still opens and plays.')}</div>`],
  ['1 · A safety net under every text box', 'The most important addition, and most of it already exists.',
    `<div class="side">${pic('ask-c2', 'Design v18 today', '50% 100%')}<div>
      <p class="big">Two lines a person in crisis might write both got the same cheerful answer and an offer to “Apply changes”. The version production shows (v5) answers the same way.</p>
      ${row('Add', 'Every message is checked <b>before</b> the coach answers. If it sounds like danger: no session, a calm help screen, one direct question.')}
      ${row('Helps', 'The person who needs us most, on the one night it counts.')}
      ${row('Evidence', `A review found that asking about suicide does not increase suicidal thoughts (${link('Dazzi 2014', PM(24998511))}). Chatbots get worse when risk is said indirectly (${link('Zuromski 2026', PM(43052334))}).`)}
      ${row('Also fix', 'The help page names one US line only (988). It must follow the person’s country.')}
      ${row('Effort', '3–4 hours. The checker is built and runs in our coach chat page; it missed 16 of 111 test lines, so a help link stays visible everywhere.')}
      ${row('Works when', 'Every line of an agreed test set opens help, and no session is offered.')}
      ${row('Needs', '<b>A clinical lead</b> to approve the words and the rules.')}</div></div>`],
  ['2 and 3 · Ask about health, and give a real practice', 'A professional does both before the first session.',
    `<div class="pair">${add(2, 'Must', 'One health question', 'Before chapter 1: “Anything about your body or health I should know?” Then adapt or leave out practices.', [
      ['Why', '“I have asthma and I am pregnant” got the same answer as everything else. Nothing asks at the start.'],
      ['Helps', 'Pregnancy, asthma, heart, epilepsy, trauma, pain.'],
      ['Evidence', `Unwanted effects were reported by about 8% of people in meditation studies, most often anxiety (${link('Farias 2020', PM(32820538))}). NHS: it is ${link('“not right for everyone”', 'https://www.nhs.uk/mental-health/self-help/tips-and-support/mindfulness/')}.`],
      ['Effort', '2–3 hours; the rules exist in brain v4.'], ['Works when', 'No practice is offered against a stated condition.'], ['Needs', 'Clinical lead']])}
      ${add(3, 'Must', 'Seven real chapters', 'One per retreat day, 5 to 10 minutes: settle, practise, come back. One human voice, eyes open or closed, “stop any time”.', [
      ['Why', 'The app promises 42 chapters. Each plan plays one 20-second sound, whatever minutes were chosen.'],
      ['Helps', 'Everyone. This is the product.'],
      ['Evidence', `Apps help a little on average (${link('176 trials, Linardon 2024', PM(38214614))}): the content has to earn it. Slow breathing raises heart rate variability (${link('Laborde 2022', PM(35623448))}).`],
      ['Effort', '3–5 hours plus recording and listening back.'], ['Works when', 'At least half of the chapters started are finished.'], ['Needs', 'A wellness teacher for script and voice']])}</div>`],
  ['4 and 5 · React to the person, and remember them', 'The welcome screen promises: “the next one changes with you”.',
    `<div class="pair">${add(4, 'Must', 'A coach that reacts', 'After two heavy nights: say so, offer a shorter or different practice, and suggest a person to talk to. “Not up to it tonight?” gives a real 3-minute version.', [
      ['Why', 'After two “Heavy” answers, night three said “Why tonight matters” again. Asking for something lighter got the standard reply.'],
      ['Helps', 'Anyone whose week is not going up.'],
      ['Evidence', `Being kind to yourself after a setback raised the will to improve (${link('Breines 2012', PM(22645164))}, four experiments, not an app).`],
      ['Effort', '3–4 hours. Fixed rules, no live AI needed.'], ['Works when', 'More people return the night after a heavy one.'], ['Needs', 'Clinical lead for the wording']])}
      ${add(5, 'Must', 'A journey that is not lost', 'An invite code, consent, and the journey kept safely; see it, delete it.', [
      ['Why', 'Everything lives in one browser, and every reload asks to sign in again. Change phone and week one is gone.'],
      ['Helps', 'Everyone, and it is the only way we can learn anything.'],
      ['Evidence', 'Seen in the app. Already planned as the mini backend; this audit confirms it, it is not a new idea.'],
      ['Effort', '5–8 hours (phase 1 of the plan).'], ['Works when', 'A person changes phone and finds their path.'], ['Needs', 'Business owner (accounts), legal (consent text)']])}</div>`],
  ['6, 7 and 8 · Made for the retreat week', 'About 20 people, one week, together in one place. That changes what the app is for.',
    `<div class="tri">${add(6, 'Should', 'Retreat mode', 'Today’s programme, the host’s name and how to reach them, one shared quiet moment, and a “take it home” page for day 8.', [
      ['Why', 'The app assumes someone alone at night. At a retreat the host is the first help.'],
      ['Evidence', `Retreats show moderate gains (${link('2017 review', PM(27998508))}, before-and-after studies). The host idea is our opinion.`],
      ['Effort', '3–5 hours'], ['Works when', '15 of 20 open it the week after'], ['Needs', 'The retreat host']])}
      ${add(7, 'Should', 'Before and after', 'One tap before the chapter, one after. Optional.', [
      ['Why', 'We ask only after. Without a “before” nobody can say the chapter changed anything.'],
      ['Evidence', 'Basic practice for a teacher; our own pilot plan asks for both.'],
      ['Effort', '1–2 hours'], ['Works when', '8 of 10 chapters have both'], ['Needs', 'Nobody']])}
      ${add(8, 'Should', 'One reminder', '“After I brush my teeth, I press play.” They choose it once. It never scolds.', [
      ['Why', 'v18 offers no reminder at the start. Design v10 had one; it was left behind.'],
      ['Evidence', `Typical mental-health apps keep 3.3% of people at day 30 (${link('Baumel 2019', PM(31573916))}). If-then plans help, but a little (${link('Silva 2018', PM(30427874))}, exercise).`],
      ['Effort', '1–2 hours'], ['Works when', 'More evenings opened with than without'], ['Needs', 'Nobody']])}</div>`],
  ['Remove or stop: things that cost trust', 'A tired person who catches one made-up number stops believing the kind words too.',
    `<div class="five">${pic('lib-live', '<b>Invented crowds.</b> “Live now”, 87k people, 124k plays. Nobody is there.', '50% 80%')}${pic('sessions', '<b>Invented results.</b> “−43%”, “−91%” beside sessions.')}${pic('session-claims', '<b>Claims without proof.</b> “Increase yellow: helps bring joy.”', '50% 85%')}${pic('credits', '<b>Credits and referrals.</b> A game economy beside someone’s low mood.')}${pic('wk0-after-heavy', '<b>Praise that does not fit.</b> “First calm night” after “very unpleasant”.')}</div>
     <p class="also"><b>Also stop:</b> asking twice (Welcome asks four steps, then Today asks “What would you like to change?” again) · a second daily check-in in the chat · “Apply changes (3)” after every message · “Most people never do” · losing the chapter when someone would rather not say.</p>`],
  ['Before the retreat, and after it', 'If the first column is not finished, there is still a safe way to run the week.',
    `<div class="tri plain"><div class="box"><h2>Must be ready</h2><ul><li>1 · Safety net, approved</li><li>2 · Health question</li><li>3 · Seven chapters, listened to by a person</li><li>4 · Reaction to hard nights</li><li>5 · Journey kept, consent signed</li><li>Invented numbers and claims removed</li><li>A named person on call, day and night</li></ul></div>
      <div class="box"><h2>Good to have</h2><ul><li>6 · Retreat mode</li><li>7 · Before and after</li><li>8 · One reminder</li><li>Welcome and Today joined into one start</li></ul><h2 class="g">After the retreat</h2><ul><li>9 · “How Aurelia works”: who made it, what is known, what it is not</li><li>More chapters, only for what people finished</li></ul></div>
      <div class="box gold"><h2>If time runs out</h2><p><b>Switch off the chat and the ask fields for the week.</b> Keep Today, the chapters and the check-in. The host asks about health on paper and is the first person to talk to.</p><p>This removes the biggest risk at almost no cost, and still tests the evening habit.</p></div></div>
     <div class="call">Total for 1 to 8: about <b>21 to 33 hours</b> of agent time, plus recording. The clinical lead, the teacher and the accounts decide the date, not the building.</div>`],
  ['What we cut, and what we could not check', 'The list was longer. These did not survive.',
    `<div class="two"><div class="box"><h2>Cut from the list</h2><ul><li><b>Community and sharing.</b> The people do not exist yet, and comparing hurts someone who is low.</li><li><b>More plans and sounds.</b> Four plans have no real chapters. Depth first.</li><li><b>Wearables.</b> Impressive, but no one sleeps better because we read a watch.</li><li><b>Streaks and rewards.</b> They work until the first missed night.</li><li><b>Video.</b> Eyes are closed.</li></ul></div>
      <div class="box"><h2>Not checked</h2><ul><li>No real person used it. The week was walked by a script.</li><li>No real phone, screen reader or listening by ear.</li><li>No clinician and no teacher has read this.</li><li>The live staging site; we used the same code built locally.</li><li>Studies were read as abstracts, not in full.</li></ul><h2 class="g">Our bias</h2><p>This was written by the AI that would build the list.</p></div></div>`],
]
const total = pages.length
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Aurelia product audit</title><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 900}
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font:400 11pt/1.42 M;color:#2b1a0b}a{color:#8a4b08}
section{width:297mm;height:210mm;padding:12mm 16mm 8mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:#fbf7f0}
header{display:flex;align-items:center;gap:10px}header img{height:26px}h1{font-size:22pt;font-weight:500;line-height:1.15;margin:0;flex:1;letter-spacing:-.01em}.pn{font-size:9pt;color:#75644f}
.lead{margin:5px 0 0;color:#6b5a49;font-size:12.5pt}main{flex:1;min-height:0;margin-top:7mm}footer{font-size:8.5pt;color:#75644f}
h2{font-size:14pt;font-weight:700;margin:0 0 8px}h2.g{margin-top:16px}p{margin:0 0 8px}
.box,.add{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:16px 20px}.gold{background:#fff3d6}
.two,.pair{display:grid;grid-template-columns:1fr 1fr;gap:9mm;align-items:start}.two .box{align-self:stretch}.tri{display:grid;grid-template-columns:repeat(3,1fr);gap:7mm;align-items:start}.plain .box{align-self:stretch}
.box li{margin:0 0 7px;font-size:12pt}.box ol,.box ul{margin:0;padding-left:22px}.box .n li{font-size:13pt;margin-bottom:9px}.box .n li::marker{font-weight:800;color:#a0611a}
.call{margin-top:7mm;background:#fff3d6;border-radius:14px;padding:14px 20px;font-size:13pt}
.lens{margin-top:7mm;display:grid;grid-template-columns:repeat(4,1fr);gap:6mm}.lens div{border-top:3px solid #f2b705;padding-top:8px}.lens b{display:block;color:#a0611a}figure{margin:0}figure img{width:100%;height:118mm;object-fit:cover;border-radius:14px;border:1px solid #e9decc;display:block}figcaption{margin-top:7px;font-size:10.5pt}
.four{display:grid;grid-template-columns:repeat(4,1fr);gap:7mm}.five{display:grid;grid-template-columns:repeat(5,1fr);gap:5mm}.five img{height:96mm}
.also{margin-top:6mm;background:#fff;border:1px solid #efe4d3;border-radius:12px;padding:12px 16px}
.side{display:grid;grid-template-columns:70mm 1fr;gap:11mm}.side figure img{height:140mm}.big{font-size:14pt;line-height:1.4;margin-bottom:12px}
.r{display:grid;grid-template-columns:84px 1fr;gap:10px;padding:6px 0;border-top:1px solid #f1e8da}.r b{color:#a0611a;font-size:10pt}
.add p{font-size:12pt}.add h2{display:flex;align-items:center;gap:9px}.add i{font-style:normal;width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#ffe682,#f2b705 55%,#ff881b);display:flex;align-items:center;justify-content:center;font-size:12pt;flex-shrink:0}.add em{margin-left:auto;font:700 9.5pt M;border-radius:99px;padding:3px 10px}.m{background:#331b04;color:#fff}.s{background:#ffe9b0}.l{background:#efe4d3}
.tri .r{grid-template-columns:70px 1fr}
</style><body>${pages.map(([t, l, b], i) => `<section><header><img src="data:image/png;base64,${mark}" alt=""><h1>${t}</h1><span class="pn">${i + 1} / ${total}</span></header><p class="lead">${l}</p><main>${b}</main><footer>${SRC}</footer></section>`).join('')}</body></html>`

const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const page = await browser.newPage({ viewport: { width: 1123, height: 794 } })
await page.setContent(html)
await page.evaluate(() => document.fonts.ready)
const over = await page.$$eval('main', (ms) => ms.map((m, i) => (m.scrollHeight > m.clientHeight + 1 ? `${i + 1} by ${m.scrollHeight - m.clientHeight}px` : 0)).filter(Boolean))
const png = process.argv.indexOf('--png')
if (png > 0) { const s = await page.$$('section'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `${process.argv[png + 1]}/p${i + 1}.png` }) }
if (over.length) { await browser.close(); throw new Error(`pages overflow: ${over.join(', ')}`) }
await page.pdf({ path: resolve(here, 'aurelia-product-audit.pdf'), preferCSSPageSize: true, printBackground: true })
await browser.close()
console.log('ok', total, 'pages')
