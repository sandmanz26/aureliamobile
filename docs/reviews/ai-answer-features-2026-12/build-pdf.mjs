// Builds aurelia-answer-features.pdf (A4 landscape): what Aurelia could give back besides text (J495). The phones are
// drawings in design v18's look, not screens of the app. The scored list and every source are in RESEARCH.md.
//
//   node docs/reviews/ai-answer-features-2026-12/build-pdf.mjs [--png <folder>]
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { model, M } from '../../reports/backend-options/model.mjs'
import { LIST } from './list.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../..')
const b64 = (p) => readFileSync(p).toString('base64')
const font = b64(resolve(root, 'public/fonts/mulish-variable.woff2'))
const mark = b64(resolve(root, 'src/assets/aurelia-mark.png'))
const link = (t, u) => `<a href="${u}">${t}</a>`
const PM = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`
const row = (k, v) => `<div class="r"><b>${k}</b><span>${v}</span></div>`

// Money, from the same variables as the backend proposal (J493), middle case.
const m = M.mid
const usdPerCredit = m.v.pblock / m.v.block
const reply = m.o.reply
const tracks = 4
const music = tracks * m.v.ct * m.v.redo * usdPerCredit
const lineCost = 0.1 * m.v.cv * usdPerCredit
const week = m.v.people * m.v.days * 3 * reply
const $ = (n, d = 2) => `$${n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })}`
console.log({ reply, music, credits: tracks * m.v.ct * m.v.redo, lineCost, week, perPerson: m.o.r_new, shared: m.o.r_shared, days: model('mid').v.days })

const phone = (body, night = false) => `<div class="pw"><div class="ph ${night ? 'nt' : ''}">${body}</div><p class="mk">Mock-up, not built</p></div>`
const you = (t) => `<p class="you">${t}</p>`
const sun = (n, t = '') => `<span class="sun" style="width:${n}px;height:${n}px">${t}</span>`
const feature = (n, title, lead, mocks, says, rows) => [`${n} · ${title}`, lead, `<div class="fe"><div class="mocks">${mocks}</div><div><div class="say"><p><i>Person</i><span>${says[0]}</span></p><p class="a"><i>Aurelia</i><span>${says[1]}</span></p><p class="g"><i>Comes back</i><span>${says[2]}</span></p></div>${rows.map(([k, v]) => row(k, v)).join('')}</div></div>`]

const SRC = 'Proposal, 24 Dec 2026. Written by an AI that would also build it; not a clinician, not user research. Studies were read as abstracts. Hours are AI agent time, an estimate.'
const cuts = LIST.filter((r) => r[12] === 'No').length
const pages = [
  ['The answer should be something you do, not more to read', `We looked at ${LIST.length} kinds of answer an AI coach can give. Six are worth building, one is worth testing, and none may come before the safety net.`,
    `<div class="six">${[
      ['Do it with me', 'A two-minute practice, step by step on screen'], ['A plan for 3 am', 'What to do when you lie awake, made the day before'], ['Put it down', 'A worry is kept until tomorrow, and brought back once'],
      ['A message to someone', 'Help to write to a real person; you send it'], ['Your week, in your words', 'One page to keep, with nothing invented'], ['Slow music that fades', 'For a room that is too quiet'],
    ].map(([a, b], i) => `<div><b class="no">${i + 1}</b><h2>${a}</h2><p>${b}</p></div>`).join('')}</div>
     <div class="call"><b>Why “something you do”.</b> In a trial with 380 adults, two kinds of AI reply calmed people equally well. But the kind that helped people handle the feeling themselves left them better able to recover without the AI. The kind that only comforted left them feeling they needed it more (${link('2026', PM(42774417))}).</div>
     <div class="call q"><b>To test, not to build yet:</b> 7 · one personal line before a recorded practice. &nbsp; <b>All six can run on fixed rules.</b> The decision “no live AI in the product” can stay as it is.</div>`],
  ['What comes back today', 'Whatever a person types in design v18, they get text and a session to change. The rest sits elsewhere, or was lost on the way.',
    `<div class="tri3"><div class="box"><h2>Works in v18</h2><ul><li>A plan and its road</li><li>A chapter to play (one short loop)</li><li>One minute of breathing, from a button</li><li>One feeling scale after a chapter</li><li>Five milestones</li></ul><p class="nt2">None of these is an answer to what the person wrote.</p></div>
      <div class="box"><h2>Built, then lost or left aside</h2><ul><li>Help shown when a message sounds like danger (v10, v11)</li><li>“Which one is closer?” when unsure (v10)</li><li>A sentence about the next chapter after a check-in (v10)</li><li>A month in review (v10, on example data)</li><li>Seven days as dots, no streak (v11)</li></ul></div>
      <div class="box"><h2>In the coach chat page only</h2><ul><li>Checks every message for danger first</li><li>Asks one health question</li><li>Picks from checked practices</li><li>One card: Play or Not now</li><li>Rests a declined practice for a week</li></ul><p class="nt2">But the practice arrives as text. You read how to relax.</p></div></div>
     <div class="call"><b>The biggest gap:</b> the coach already holds 74 types of practice, written step by step in short sentences and with changes for pain, age and pregnancy. No screen walks you through them.</div>`],
  ['What the research says', 'The best support is for simple things a person does. The weakest is for what looks most like “AI”.',
    `<table class="ev"><tr><th>Kind of answer</th><th>What was found</th><th>How sure</th></tr>
     ${[
      ['What to do when awake in bed', `Getting up until sleepy added total sleep time; relaxing and explaining sleep showed no clear effect (${link('80 studies', PM(39504928))})`, 3],
      ['Breathing together', `Less stress, small to medium (${link('12 trials', PM(36624160))}). Long out-breaths beat sitting quietly on mood (${link('one trial', PM(36630953))})`, 2],
      ['Music for sleep', `People rate their sleep better; measured sleep may not change (${link('Cochrane, 13 studies', PM(36000763))})`, 2],
      ['Writing it down', `A specific to-do list sped up sleep, one lab night, 57 healthy young adults (${link('2018', PM(29058942))}). A specific plan for worry cut worrying by about 15 minutes more than a loose one, but did not help sleep (${link('186 people', PM(41347618))})`, 2],
      ['A person involved', `Online programmes with a guide did slightly better than without, at first (${link('39 studies', PM(33471111))})`, 2],
      ['An AI writing about your week', `Small gains, 20 students, nobody to compare with (${link('MindScape', 'https://arxiv.org/abs/2409.09570')})`, 1],
      ['Session written just for you', `Tailoring the words made no difference; a good voice did (${link('143 people', PM(41057603))})`, 1],
      ['Talking with an AI by voice', `No better than text over four weeks. People who used it more felt slightly worse, in every group (${link('981 people', 'https://arxiv.org/abs/2503.17473')})`, 0],
     ].map(([a, b, c]) => `<tr><td><b>${a}</b></td><td>${b}</td><td><span class="dots">${[1, 2, 3].map((i) => `<i class="${i <= c ? 'on' : ''}"></i>`).join('')}</span>${['No gain', 'Weak', 'Fair', 'Good'][c]}</td></tr>`).join('')}</table>
     <p class="nt2">Chatbots built and watched by clinicians can help: one trial with 210 people found large drops in symptoms, against a waiting list (${link('2025', PM(42932588))}). That is a treatment product. Aurelia is not one, and one review found that chatbots still struggle to step up care when someone is at risk (${link('2026', PM(43097719))}).</p>`],
  ['How an answer is chosen', 'Always in this order. The shape of the answer comes last.',
    `<div class="flow"><div class="st s1"><b>1</b><h2>Is this person safe?</h2><p>Every message is checked first, by fixed rules.</p><em>Not sure or no: stop. Help for their country and one direct question. None of the six appears.</em></div>
      <span class="ar"></span><div class="st"><b>2</b><h2>Is it right for their body?</h2><p>One health question, asked once.</p><em>No answer yet: only what is safe for everyone.</em></div>
      <span class="ar"></span><div class="st"><b>3</b><h2>What do they need now?</h2><p>To calm down, sleep, be understood, or reach someone?</p><em>Unsure: ask, with two answers to pick from. Never guess.</em></div>
      <span class="ar"></span><div class="st"><b>4</b><h2>Which form fits?</h2><p>One line that shows it was heard, then <b>one</b> card.</p><em>Eyes closed: sound. In bed: dim. Said no: nothing tonight.</em></div></div>
     <div class="rules"><div><b>One card at a time</b>Never a menu of six.</div><div><b>“Not now” is a full answer</b>It is not asked again that evening.</div><div><b>Sometimes only words</b>If they want to be heard, no card.</div><div><b>It ends</b>After the card: “That’s all for now.”</div></div>
     <div class="call"><b>Steps 1 and 2 are the first two must-haves of the product audit.</b> They come first here too. No new kind of answer should be switched on before them.</div>`],
  feature(1, 'Do it with me', 'The practice appears as something you follow, one step at a time.',
    phone(`<p class="sm">Step 2 of 4 · 1:20 left</p><h3>Now open your hands.</h3><p class="so">Let them be heavy for ten seconds.</p><div class="c">${sun(120)}</div><div class="bar"><i style="width:46%"></i></div><p class="sm ctr">Skip any part that hurts</p><div class="btn gh">Stop here</div>`),
    ['My shoulders are up by my ears and I can’t switch off.', 'Shoulders up by your ears, and still switched on. Want to let them down together? It takes two minutes.', 'The light swells while you tense and sinks while you let go. The steps are on screen, so it works without sound.'],
    [['Start with', 'Eight practices the coach already has: long out-breaths, tense and release, body scan, five senses, naming the feeling, kind words, slow walk, sit and move.'],
     ['Evidence', `Fair. Breathing lowers stress a little to medium (${link('12 trials', PM(36624160))}). Tense and release helped sleep in 31 trials, but they disagree a lot (${link('2026', PM(41633054))}).`],
     ['Never when', 'The safety check fired; the health answer rules it out; the person is driving; they said not now.'],
     ['It worked if', '6 of 10 started are finished, and the feeling after is not lower than before.'],
     ['Effort and cost', '4–6 hours. $0 per use. Works offline. <b>Needs</b> the teacher and the clinical lead to read the steps.']]),
  feature(2, 'A plan for 3 am', 'Made in daylight, used half asleep. Nobody can think well at 3 am.',
    phone(`<p class="sm">Your plan for the night</p><h3>If I’m awake and it drags on</h3><ol class="stp"><li>Leave the clock alone</li><li>Get up, one low light</li><li><u>The blue chair</u>, with <u>my book</u></li><li>Back to bed when my eyes get heavy</li></ol><div class="btn">Keep this</div><p class="sm ctr">Tap a line to change it</p>`) + phone(`<p class="sm">The night part</p><h3>The blue chair. One low light.</h3><p class="so">Back to bed when your eyes get heavy.</p><div class="c">${sun(64)}</div><p class="sm ctr">Nothing else to do</p>`, true),
    ['I wake at 3 and just lie there checking the clock.', 'Awake at three, watching the clock. Want to make a small plan for it now, so you don’t have to think then?', 'Four short lines they can change. At night one dim screen shows only the next line, with no clock.'],
    [['Evidence', `Good, the best of the six. Getting up until sleepy is one of the two parts of sleep therapy that work best (${link('80 studies, 15,351 people', PM(39504928))}).`],
     ['Never when', 'Getting up is unsafe (falls, pain, a baby in arms): then a version for in bed. We never offer the other strong part, sleeping less on purpose: it can harm.'],
     ['Also says', 'If it goes on for weeks, or they gasp in their sleep: see a doctor.'],
     ['It worked if', 'Half of the people who made a plan opened it on a bad night, or said they did not need it.'],
     ['Effort and cost', '2–3 hours. $0 per use. Works offline. <b>Needs</b> the clinical lead.']]),
  feature(3, 'Put it down', 'A worry is easier to leave when you know someone will hand it back.',
    phone(`<p class="sm">Put down until tomorrow</p><div class="note"><b>The budget meeting</b><p>First small step: open the file and read page one.</p></div><p class="sm">Bring it back</p><div class="chips"><i class="on">After breakfast</i><i>At lunch</i><i>I’ll look myself</i></div><div class="btn">Put it down</div>`) + phone(`<p class="sm">Good morning</p><h3>You put this down last night.</h3><div class="note"><b>The budget meeting</b><p>First small step: open the file and read page one.</p></div><div class="btn">Look at it now</div><div class="btn gh">Let it go</div>`),
    ['I keep going over tomorrow’s meeting.', 'The meeting keeps coming back round. Want to put it down until tomorrow?', 'A card with their worry, one first step and a time. It comes back <b>once</b>, then it is gone.'],
    [['Evidence', `Fair, with an honest limit. Being specific is what helped in both studies (${link('to-do list', PM(29058942))}, ${link('worry plan', PM(41347618))}). It cut worrying, but the longer trial found no better sleep. We must not promise sleep.`],
     ['Never when', 'The worry is about being hurt, being ill or not being safe. Those are not for tomorrow.'],
     ['Limit', 'Three cards at most. An old one leaves quietly. It must never become a to-do app.'],
     ['It worked if', 'Half of the cards are opened the next day, and people say the worry got smaller.'],
     ['Effort and cost', '2–3 hours. $0 per use. The return shows when they open the app; a phone reminder needs their yes.']]),
  feature(4, 'A message to someone', 'The best thing an AI coach can do is point at a real person.',
    phone(`<p class="sm">To: <u>someone you choose</u></p><div class="note"><p>Hi. This week was heavy and I didn’t say. Could we have a coffee on Saturday?</p></div><div class="chips"><i>Shorter</i><i>No question</i></div><p class="sm">Every word is yours to change. Aurelia never sends anything.</p><div class="btn">Copy it</div><div class="btn gh">Not now</div>`),
    ['It’s been a heavy week and I haven’t told anyone.', 'A heavy week, and nobody knows. Would you like help to tell one person a little of it?', 'Two or three lines made only from what they wrote. They pick the person, change the words and send it themselves.'],
    [['Evidence', `Indirect. A human guide helped a little in online programmes (${link('39 studies', PM(33471111))}), and heavy chatbot use went with less contact with people (${link('981 people', 'https://arxiv.org/abs/2503.17473')}). That this card helps is our opinion.`],
     ['Never when', 'There is any sign of danger: then help lines, not a draft. Never name a person for them. After one no, it does not come back.'],
     ['Watch for', 'Home may be the problem. The card asks “someone you choose”, never “your family”.'],
     ['It worked if', '1 in 4 copied, and nobody says they felt pushed. We never see whom they wrote to.'],
     ['Effort and cost', `2–3 hours with fixed openings. With live AI about ${$(reply, 3)} a draft. <b>Needs</b> the clinical lead.`]]),
  feature(5, 'Your week, in your words', 'The person asks if it did anything. We show, and they judge.',
    phone(`<p class="sm">Seven evenings</p><h3>Your week</h3><div class="wk">${[['M', 1], ['T', 2], ['W', 0], ['T', 3], ['F', 3], ['S', 4], ['S', 3]].map(([d, v]) => `<span><i style="--v:${v}" class="${v ? '' : 'no'}"></i>${d}</span>`).join('')}</div><p class="sm">Wednesday is empty, and that is fine</p><div class="note"><p>“Less buzzing after the hands thing.”</p><small>You, Thursday</small></div><div class="note"><b>Finished most</b><p>Tense and release, 3 times</p></div><div class="btn gh">Keep this page</div>`),
    ['Did any of this do anything?', 'Here’s your week, in your words. You can judge better than I can.', 'Their feelings as small lights, one line they wrote, what they finished. No score, no percent, no “you improved”.'],
    [['Evidence', `Weak to fair. Writing about feelings helped in one trial of 70 patients (${link('2018', PM(30530460))}). A sibling with AI had 20 students and no comparison (${link('2024', 'https://arxiv.org/abs/2409.09570')}).`],
     ['Never when', 'There are fewer than three check-ins, or in the days after a crisis. Hard notes stay hidden until they choose to show them.'],
     ['Not the same as', 'v10’s month in review, which ran on example data. This uses only what the person did.'],
     ['It worked if', '15 of 20 keep the page, and can say one thing they will go on doing.'],
     ['Effort and cost', '3–4 hours. $0 per use. <b>Needs</b> the saved journey (audit item 5) to survive a new phone.']]),
  ['6 and 7 · Music that fades, and one line worth testing', 'The first is simple and fairly well supported. The second is where “made for you” should prove itself.',
    `<div class="pair"><div class="add"><h2><i>6</i>Slow music that fades</h2><div class="say"><p><i>Person</i>It’s too quiet in here, I hear everything.</p><p class="a"><i>Aurelia</i>Quiet rooms can be loud. Want slow music that fades out by itself?</p><p class="g"><i>Comes back</i>20 or 45 minutes, then silence. No screen, no next track.</p></div>
      ${row('Evidence', `Fair. People rated their sleep clearly better (${link('10 studies, 708 people', PM(36000763))}). Machines may not see a difference.`)}
      ${row('Never when', 'Straight after a crisis message. Never with claims about frequencies.')}
      ${row('Worked if', 'Half of the people who try it use it again the same week.')}
      ${row('Cost', `2–3 hours. ${tracks} shared tracks, about ${Math.round(tracks * m.v.ct * m.v.redo)} credits (${$(music, 0)}) once, or licensed music. Then $0. <b>Needs</b> the music licence checked: that is why it ranks sixth.`)}</div>
      <div class="add t"><h2><i>7</i>One personal line, as a test</h2><div class="say"><p><i>Person</i>I keep going over tomorrow’s meeting.</p><p class="g"><i>Comes back</i>The shared recording, with one new sentence first: “This one is for the meeting that keeps coming back round.” Then the normal practice.</p></div>
      ${row('Why test', `In the one study we found, a script made to fit did not score better; a good voice did (${link('143 people', PM(41057603))}). So the cheap version should win first.`)}
      ${row('How', 'Half of the evenings with the line, half without. Compare how many finish.')}
      ${row('Never when', 'The words touch danger, health or another person’s name. Always say it is a computer voice.')}
      ${row('Cost', `2–3 hours, about ${$(lineCost)} a line. Waiting time was not measured. Needs live AI to be good, so after the retreat.`)}</div></div>`],
  ['What not to build', `${cuts} ideas we would turn down even with time and money. They are the ones an AI product is expected to have.`,
    `<div class="nob">${[
      ['A voice you talk with', 'No better than text in the largest trial. Dearer, and the room-mate hears it.'],
      ['An AI friend with a name and face', `The more human people found the chatbot, the more they depended on it. ${link('New laws', 'https://fpf.org/blog/understanding-the-new-wave-of-chatbot-legislation-california-sb-243-and-beyond/')} aim here first.`],
      ['A whole session made per person', `Nobody hears it before they do. Everything new costs ${$(m.o.r_new, 0)} for the retreat, against ${$(m.o.r_shared, 0)} shared.`],
      ['Pictures and films made on the spot', 'We found no study that they help. Eyes are closed, the screen is bright.'],
      ['Reading feelings from voice or face', 'Extra legal duties in the EU, often wrong, and it feels watched.'],
      ['A score for your day', `Rest becomes a test. Sleep doctors describe patients who chase a perfect number (${link('2017', PM(27855740))}).`],
      ['A strict sleep timetable', 'It works, and it can harm. That belongs to a clinician.'],
      ['Food, supplements, medicine', 'Medical advice.'],
      ['Labels and predictions', '“Your type” and “tomorrow will be hard” are guesses that stick.'],
     ].map(([a, b]) => `<div><h2>${a}</h2><p>${b}</p></div>`).join('')}</div>
     <p class="nt2">Rules that shape this list: Apple asks for clear notice and a yes before personal data goes to an outside AI (${link('5.1.2', 'https://developer.apple.com/app-store/review/guidelines/')}). The EU asks that people know they talk to an AI (${link('Article 50', 'https://artificialintelligenceact.eu/article/50/')}). In the US, staying a wellness product means no claims to treat (${link('FDA, January 2026', 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/general-wellness-policy-low-risk-devices')}). A lawyer should read all three.</p>`],
  ['At the retreat, and what it takes', 'About 20 people, one week. Four of the seven fit; two wait; one is for after.',
    `<table class="ev rt"><tr><th>Order</th><th>What</th><th>At the retreat</th><th>Agent time</th><th>Per use</th></tr>
     ${[
      ['First', '<b>Safety net</b> and <b>health question</b> (product audit 1 and 2)', 'Required. Without them, none of the rest', '5–7 h', '$0'],
      ['1', 'Do it with me', '<b>Yes.</b> Also what the host can use in the room', '4–6 h', '$0'],
      ['5', 'Your week, in your words', '<b>Yes.</b> The take-home page for day 8', '3–4 h', '$0'],
      ['2', 'A plan for 3 am', '<b>Yes.</b> A strange bed is the first test', '2–3 h', '$0'],
      ['3', 'Put it down', '<b>Yes.</b> People arrive with work in their heads', '2–3 h', '$0'],
      ['4', 'A message to someone', 'Wait. In that week the host is the someone', '2–3 h', '$0'],
      ['6', 'Slow music that fades', 'If the licence is clear', '2–3 h', `${$(music, 0)} once`],
      ['7', 'One personal line', 'After. It needs live AI', '2–3 h', $(lineCost)],
     ].map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>
     <div class="two"><div class="call"><b>Without live AI</b> (today’s decision): all six work from fixed rules and what the coach already knows. When it is not sure what someone means, it asks with two answers.</div>
     <div class="call q"><b>With live AI:</b> it understands freer sentences. About ${$(reply, 3)} an answer; three a day for 20 people for a week is about ${$(week, 0)}. It would reopen an earlier decision.</div></div>
     <p class="nt2">If only two can be made: <b>1 and 5</b>. One gives people something to do, the other gives them something to take home. “Works if” numbers are proposals; 20 invited people can show whether something is used and liked, not whether it heals.</p>`],
]
const total = pages.length
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Aurelia answer features</title><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 900}
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font-family:M;color:#331b04;font-size:11pt;line-height:1.4}
section{width:297mm;height:210mm;padding:12mm 16mm 8mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:#fbf7f0}
header{display:flex;align-items:center;gap:12px}header img{width:30px}h1{font-size:23pt;font-weight:500;letter-spacing:-.02em;margin:0;line-height:1.15}.pn{margin-left:auto;color:#75644f;font-size:10pt;white-space:nowrap}
.lead{margin:5px 0 0;color:#6b5a49;font-size:12.5pt}main{flex:1;min-height:0;margin-top:6mm}footer{font-size:8.5pt;color:#75644f;margin-top:4mm}a{color:#8a4b08}
h2{font-size:13pt;font-weight:600;margin:0 0 4px;line-height:1.25}ul{margin:4px 0 0;padding-left:18px}li{margin:3px 0}p{margin:0}
.six{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.six>div{background:#fff;border:1px solid #f1e4cc;border-radius:18px;padding:14px 18px 16px}.no{display:inline-flex;width:30px;height:30px;border-radius:99px;align-items:center;justify-content:center;background:linear-gradient(135deg,#ffe682,#f2b705 55%,#ff881b);margin-bottom:8px}.six h2{font-size:15pt}.six p{color:#6b5a49}
.call{background:#fff3d6;border-radius:16px;padding:12px 18px;margin-top:12px}.q{background:#fff;border:1px solid #f1e4cc}
.tri3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.box,.add{background:#fff;border:1px solid #f1e4cc;border-radius:18px;padding:16px 18px}.nt2{color:#6b5a49;font-size:10pt;margin-top:9px}
.ev{width:100%;border-collapse:collapse;background:#fff;border-radius:14px;overflow:hidden;font-size:10.5pt}.ev th{text-align:left;font-size:9.5pt;color:#6b5a49;font-weight:600;padding:7px 14px;background:#fff3d6}.ev td{padding:6.5px 14px;border-top:1px solid #f3e9d8;vertical-align:top}.ev td:first-child{width:23%}.ev td:last-child{width:15%;white-space:nowrap}.rt td:first-child{width:8%;font-weight:600}.rt td:last-child{width:12%}.rt td:nth-child(4){white-space:nowrap}
.dots i{display:inline-block;width:10px;height:10px;border-radius:9px;background:#eadfcf;margin-right:4px}.dots i.on{background:#f2b705}.dots{margin-right:6px}
.flow{display:grid;grid-template-columns:1fr 18px 1fr 18px 1fr 18px 1fr;align-items:stretch}.st{background:#fff;border:1px solid #f1e4cc;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:6px}.st>b{width:30px;height:30px;border-radius:99px;background:#ffe682;display:flex;align-items:center;justify-content:center}.st em{font-style:normal;margin-top:auto;background:#fbf2e2;border-radius:12px;padding:9px 12px;font-size:10.5pt}.s1{border:2px solid #f2b705}.ar{align-self:center;justify-self:center;width:9px;height:9px;border-top:2.5px solid #c98a00;border-right:2.5px solid #c98a00;transform:rotate(45deg)}
.rules{display:grid;grid-template-columns:repeat(4,1fr);gap:22px;margin-top:16px;color:#6b5a49;padding:0 6px}.rules b{display:block;color:#331b04}
.fe{display:grid;grid-template-columns:auto 1fr;gap:26px}.mocks{display:flex;gap:14px}.pw{width:218px}.mk{text-align:center;color:#8a4b08;font-size:9pt;font-weight:600;margin-top:6px}
.ph{height:438px;border-radius:30px;border:6px solid #331b04;padding:24px 15px 14px;display:flex;flex-direction:column;gap:9px;background:radial-gradient(90% 40% at 0 20%,rgba(255,230,130,.45),transparent 70%),radial-gradient(90% 40% at 100% 60%,rgba(255,136,27,.13),transparent 70%),#fffdf8;font-size:9.5pt}
.ph h3{font-size:15.5pt;font-weight:300;line-height:1.2;margin:0;letter-spacing:-.02em}.sm{font-size:8.5pt;color:#6b5a49}.so{color:#6b5a49;font-size:10.5pt}.ctr{text-align:center}.c{flex:1;display:flex;align-items:center;justify-content:center}
.sun{border-radius:99px;background:radial-gradient(circle at 34% 30%,#fff6cf 0,#ffe682 26%,#f2b705 64%,#ff881b 100%)}.nt{background:radial-gradient(80% 40% at 50% 58%,#4b2b0c,transparent 75%),#1f1207;color:#e9d8bf}.nt .sm,.nt .so{color:#cdb99c}.nt .sun{opacity:.55}
.btn{margin-top:auto;background:#331b04;color:#fff;border-radius:99px;text-align:center;padding:9px;font-weight:600}.btn+.btn,.sm+.btn.gh{margin-top:0}.gh{background:#fff;color:#331b04;border:1px solid #eadfcf}.bar{height:5px;border-radius:9px;background:#eadfcf}.bar i{display:block;height:5px;border-radius:9px;background:linear-gradient(90deg,#ffe682,#ff881b)}
.stp{margin:0;padding:0;list-style:none;counter-reset:s;display:flex;flex-direction:column;gap:8px}.stp li{margin:0;background:#fff;border:1px solid #f1e4cc;border-radius:14px;padding:9px 11px;font-size:10pt}u{text-decoration-color:#f2b705;text-decoration-thickness:2px;text-underline-offset:3px}
.note{background:#fff;border:1px solid #f1e4cc;border-radius:16px;padding:11px 12px;font-size:10pt}.note small{color:#6b5a49;font-size:8.5pt}.chips{display:flex;flex-wrap:wrap;gap:6px}.chips i{font-style:normal;border:1px solid #eadfcf;background:#fff;border-radius:99px;padding:5px 10px;font-size:9pt}.chips .on{background:#ffefc4;border-color:#f2b705}
.wk{display:flex;justify-content:space-between;height:74px;align-items:flex-end;font-size:8.5pt;color:#6b5a49;text-align:center}.wk span{display:flex;flex-direction:column;align-items:center;gap:6px}.wk i{display:block;width:calc(8px + var(--v)*3.5px);height:calc(8px + var(--v)*3.5px);border-radius:99px;background:radial-gradient(circle at 34% 30%,#fff6cf,#ffe682 30%,#f2b705);margin-bottom:calc(var(--v)*7px)}.wk .no{background:none;border:1.5px dashed #cdb99c;width:12px;height:12px;margin:0}
.say{background:#fff;border:1px solid #f1e4cc;border-radius:18px;padding:12px 16px;display:grid;gap:7px;margin-bottom:12px;font-size:11.5pt}.say p{display:grid;grid-template-columns:86px 1fr}.say i{font-style:normal;font-size:9pt;color:#75644f;padding-top:2px}.say .a{font-weight:600}
.r{display:grid;grid-template-columns:98px 1fr;padding:6px 0;border-top:1px solid #eee1cb;font-size:10.5pt}.r b{color:#8a4b08}
.pair,.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}.add h2{font-size:15pt;display:flex;gap:9px;align-items:center;margin-bottom:10px}.add h2 i{font-style:normal;width:30px;height:30px;border-radius:99px;background:#ffe682;display:flex;align-items:center;justify-content:center;font-size:12pt}.add .say{background:#fbf7f0;font-size:10.5pt}.t{border-style:dashed;border-color:#c98a00}
.nob{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.nob>div{background:#fff;border:1px solid #f1e4cc;border-radius:16px;padding:13px 16px}.nob p{color:#6b5a49;font-size:10.5pt}
</style><body>${pages.map(([t, l, b], i) => `<section><header><img src="data:image/png;base64,${mark}" alt=""><h1>${t}</h1><span class="pn">${i + 1} / ${total}</span></header><p class="lead">${l}</p><main><div class="fit">${b}</div></main><footer>${SRC}</footer></section>`).join('')}</body></html>`

const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const page = await browser.newPage({ viewport: { width: 1123, height: 794 } })
await page.setContent(html)
await page.evaluate(() => document.fonts.ready)
// Fill the page: the largest size at which each page's content still fits.
await page.evaluate(() => { for (const x of document.querySelectorAll('.fit')) { let z = 1.34; do { z -= 0.01; x.style.zoom = z } while (z > 1 && x.parentElement.scrollHeight > x.parentElement.clientHeight) } })
const over = await page.$$eval('main, .ph', (ms) => ms.map((x, i) => (x.scrollHeight > x.clientHeight + 1 ? `${x.className || 'main'} ${i}: ${x.scrollHeight - x.clientHeight}px (${x.textContent.slice(0, 30)})` : 0)).filter(Boolean))
const png = process.argv.indexOf('--png')
if (png > 0) { const s = await page.$$('section'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `${process.argv[png + 1]}/p${String(i + 1).padStart(2, '0')}.png` }) }
if (over.length) { await browser.close(); throw new Error(`overflow: ${over.join(' | ')}`) }
await page.pdf({ path: resolve(here, 'aurelia-answer-features.pdf'), preferCSSPageSize: true, printBackground: true })
await browser.close()
console.log('ok', total, 'pages')
