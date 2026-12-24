// Builds aurelia-backend-options.pdf (A4 landscape). Every number comes from variables.json through model.mjs.
//   node docs/reports/backend-options/build-pdf.mjs [--png <folder>]
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { M, rows, data } from './model.mjs'
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../..')
const b64 = (p) => readFileSync(p).toString('base64')
const font = b64(resolve(root, 'public/fonts/mulish-variable.woff2')), mark = b64(resolve(root, 'src/assets/aurelia-mark.png'))
const { low: L, mid: D, high: H } = M
const usd = (x) => '$' + Math.round(x).toLocaleString('en-US')
const r2 = (x) => '$' + x.toFixed(2)
const idr = (x) => { const m = (x * D.v.idr) / 1e6; return `Rp ${m >= 10 ? Math.round(m) : m.toFixed(1)} million` }
const range = (id) => `${usd(L.o[id])} to ${usd(H.o[id])}`
const wk = (id) => `${L.o[id]} to ${H.o[id]}`
const TOTAL = 8
const FOOT = 'Prices read on 24 December 2026. “Low, middle, high” are three complete cases; the big number is the middle one. Change any input in the workbook.'
const page = (n, title, lead, body, foot = FOOT) => `<section><header><img src="data:image/png;base64,${mark}" alt=""><h1>${title}</h1><span class="pn">${n} / ${TOTAL}</span></header><p class="lead">${lead}</p><main>${body}</main><footer>${foot}</footer></section>`

/* 1 answer */
const p1 = page(1, 'How should we build the backend?', 'Option A: hire a backend developer for 200 hours. Option B: our mini backend, built by an AI agent.',
  `<div class="answer"><b>Our advice: option B, plus ${D.v.review} hours of a real backend developer to check it.</b><span>The agent builds. A person checks security and data before anyone real uses it. Clinical and legal review are needed either way.</span></div>
  <table class="big"><thead><tr><th></th><th>A · Hire a developer</th><th class="on">B · Mini backend + checker</th></tr></thead><tbody>
  <tr><th>Price to build it</th><td><b>${usd(D.o.a_one)}</b><small>${range('a_one')}</small></td><td class="on"><b>${usd(D.o.b_one)}</b><small>${range('b_one')}</small></td></tr>
  <tr><th>Time until real people can use it</th><td><b>${D.o.a_weeks} weeks</b><small>${wk('a_weeks')}</small></td><td class="on"><b>${D.o.b_weeks} weeks</b><small>${wk('b_weeks')}</small></td></tr>
  <tr><th>Main risk</th><td><b>One person knows it all</b><small>and the money is spent before we learn</small></td><td class="on"><b>AI-written code, not yet online</b><small>so it must be checked by a person</small></td></tr>
  <tr><th>What we learn before the retreat</th><td><b>Less, later</b><small>a trial only after the build</small></td><td class="on"><b>More, sooner</b><small>a trial about ${D.o.a_weeks - D.o.b_weeks} weeks earlier</small></td></tr></tbody></table>
  <p class="note"><b>Please read with care:</b> this was written by the AI agent that would do the work in option B. The biggest unknown is the hourly rate. Below about <b>${r2(D.o.breakeven)}</b> an hour, hiring is the cheaper choice.</p>`)

/* 2 price */
const seg = (o, parts, max) => `<div class="bar">${parts.map(([id, cls]) => `<i class="${cls}" style="width:${(o[id] / max) * 100}%"></i>`).join('')}</div>`
const max = D.o.a_total
const lines = (arr) => arr.map(([k, a, cls]) => `<tr><td><i class="dot ${cls}"></i>${k}</td><td>${usd(a)}</td></tr>`).join('')
const rates = [[5, 'local company pay'], [15, 'lowest for foreign clients'], [35, 'senior, Indonesia'], [68, 'senior, US']]
const aAt = (r) => (D.v.hours * r + D.o.a_mgmt) * (1 + D.v.cont), bAt = (r) => (D.o.b_sub + D.o.b_mgmt + D.v.review * r) * (1 + D.v.cont)
const p2 = page(2, 'Price', `Middle case: option B costs ${usd(D.o.saving)} (${idr(D.o.saving)}) less. The costs that both options share are the same in both bars.`,
  `<div class="two">${[['A · Hire a developer', [['Developer, 200 hours × $35', D.o.a_build, 'c1'], [`Product owner time, ${D.v.a_po} hours`, D.o.a_mgmt, 'c2'], ['Extra for surprises, 20%', D.o.a_cont, 'c3']], D.o.a_one, D.o.a_total, [['a_build', 'c1'], ['a_mgmt', 'c2'], ['a_cont', 'c3'], ['shared', 'c4'], ['r_shared', 'c5']], ''],
    ['B · Mini backend + checker', [[`Checker, ${D.v.review} hours × $35`, D.o.b_review, 'c1'], ['AI agent, 2 months', D.o.b_sub, 'c6'], [`Product owner time, ${D.v.b_po} hours`, D.o.b_mgmt, 'c2'], ['Extra for surprises, 20%', D.o.b_cont, 'c3']], D.o.b_one, D.o.b_total, [['b_review', 'c1'], ['b_sub', 'c6'], ['b_mgmt', 'c2'], ['b_cont', 'c3'], ['shared', 'c4'], ['r_shared', 'c5']], 'on']]
    .map(([t, l, one, tot, parts, on]) => `<div class="card ${on}"><h2>${t}</h2>${seg(D.o, parts, max)}<table class="sum">${lines(l)}<tr class="st"><td>Building it</td><td>${usd(one)}</td></tr>${lines([['Clinical, legal, security test (both)', D.o.shared, 'c4'], ['The retreat, shared recordings (both)', D.o.r_shared, 'c5']])}<tr class="tt"><td>Total to the end of the retreat</td><td>${usd(tot)}<small>${idr(tot)}</small></td></tr></table></div>`).join('')}</div>
  <h2 class="gap">The hourly rate decides it (building it only)</h2>
  <table class="rate"><tr><th>Developer, per hour</th>${rates.map(([r, t]) => `<td><b>$${r}</b><small>${t}</small></td>`).join('')}<td class="be"><b>${r2(D.o.breakeven)}</b><small>break-even</small></td></tr>
  <tr><th>A · Hire</th>${rates.map(([r]) => `<td>${usd(aAt(r))}</td>`).join('')}<td class="be" rowspan="2">below this,<br>hiring is cheaper</td></tr><tr><th>B · Mini backend</th>${rates.map(([r]) => `<td>${usd(bAt(r))}</td>`).join('')}</tr></table>
  <p class="note">After the retreat, option B is <b>not</b> cheaper to keep: about ${usd(D.o.b_month)} a month against ${usd(D.o.a_month)} for option A, because of the agent subscription.</p>`,
  'Clinical, legal and security prices are our guesses: no quotes yet. They are the same on both sides, so they do not change the difference. ' + 'Prices of 24 December 2026.')

/* 3 time */
const W = D.o.a_weeks, x = (w) => `${(w / W) * 100}%`
const g = (rowsG) => rowsG.map(([t, from, len, cls]) => `<div class="gr"><span>${t}</span><div><i class="${cls}" style="left:${x(from)};width:${x(len)}">${len} ${len === 1 ? 'week' : 'weeks'}</i></div></div>`).join('')
const v = D.v, aEnd = Math.max(v.hire + v.wa, v.ws), bEnd = Math.max(v.wb, v.ws)
const p3 = page(3, 'Time', 'The agent builds fast. But accounts, clinical review and legal review need people, and nobody can speed those up.',
  `<div class="gantt"><div class="gh"><h2>A · Hire a developer</h2><b>${D.o.a_weeks} weeks</b><small>${wk('a_weeks')}</small></div>${g([['Find a developer', 0, v.hire, 'c3'], ['Build, 200 hours', v.hire, v.wa, 'c1'], ['Accounts, clinical, legal', 0, v.ws, 'c4'], ['Security test and fixes', aEnd, v.wt, 'c5'], ['Trial with one person', aEnd + v.wt, v.wr, 'c6']])}</div>
  <div class="gantt on"><div class="gh"><h2>B · Mini backend + checker</h2><b>${D.o.b_weeks} weeks</b><small>${wk('b_weeks')}</small></div>${g([['Agent builds, person checks', 0, v.wb, 'c1'], ['Accounts, clinical, legal', 0, v.ws, 'c4'], ['Security test and fixes', bEnd, v.wt, 'c5'], ['Trial with one person', bEnd + v.wt, v.wr, 'c6']])}</div>
  <div class="three"><div class="card"><h2>Start before the retreat</h2><p>A: <b>${D.o.a_weeks} weeks</b> before. B: <b>${D.o.b_weeks} weeks</b> before. To be safe, plan for the high case: ${H.o.a_weeks} and ${H.o.b_weeks}.</p></div>
  <div class="card"><h2>In option B, waiting is the work</h2><p>Accounts and reviews take ${v.ws} weeks; the build takes ${v.wb}. Starting the reviews today saves more time than any faster build.</p></div>
  <div class="card"><h2>What exists today</h2><p>The rules, safety checks, database design and tests are written. There is <b>no</b> server, live database or real AI connection yet. A hired developer could start from this too.</p></div></div>`,
  'Hiring time and review time are guesses. Our plan says 22 to 36 agent hours for the build; it has not been tried yet.')

/* 4 risk */
const lvl = (n) => `<i class="lv l${n}">${['', 'Low', 'Medium', 'High'][n]}</i>`
const risks = [
  ['Security and private data', 2, 'Depends on one person’s skill', 'Outside security test', 3, 'Code written by AI; mistakes can look correct', 'Developer checks it, then an outside security test'],
  ['One point of failure', 3, 'If the developer leaves, the knowledge leaves', 'Written notes, code in our own repository', 2, 'Depends on the agent and on one product owner', 'Notes and tests are in the repository; the checker knows the system'],
  ['Handing over to a team', 1, 'Normal work for a developer', 'Agree on it in the contract', 2, 'A team may want to rewrite parts', 'Built on the team’s own agreed format'],
  ['Safety of vulnerable people', 3, 'Same risk. A developer is not a clinician', 'Clinical review, help card, a person on call', 3, 'Same risk. Our crisis check still misses some messages', 'The same three steps. No review, no start'],
  ['Depending on suppliers', 2, 'Claude, voice and hosting', 'Text-only backup', 2, 'The same, plus the agent itself', 'Text-only backup; the code can be kept without the agent'],
  ['The plan does not work out', 2, 'Money is spent before we see results', 'Pay per finished part', 2, 'The agent’s build could fail', `Stop early. Then hiring costs ${usd(D.o.a_one)} more, about ${usd(D.o.a_one + D.o.b_one)} in total`]]
const p4 = page(4, 'Risk', 'Neither option is safe by itself. The most important risk, the safety of the people, is the same in both.',
  `<table class="risk"><thead><tr><th></th><th colspan="2">A · Hire a developer</th><th colspan="2" class="on">B · Mini backend + checker</th></tr></thead><tbody>${risks.map(([t, a, at, af, b, bt, bf]) => `<tr><th>${t}</th><td>${lvl(a)}</td><td>${at}<small>→ ${af}</small></td><td class="on">${lvl(b)}</td><td class="on">${bt}<small>→ ${bf}</small></td></tr>`).join('')}</tbody></table>
  <p class="note"><b>Why we add a checker to option B:</b> without one it would cost ${usd(D.o.b_alone)}, not ${usd(D.o.b_one)}. We do not advise that. The extra ${usd(D.o.b_one - D.o.b_alone)} buys a second pair of eyes on private health data.</p>`,
  'The levels are our judgement before the fix, not a measurement. The arrow shows how to make each risk smaller.')

/* 5 MVP */
const maxCheck = D.o.sessions, exp = Math.round(maxCheck * 0.8)
const p5 = page(5, 'MVP validation', 'What can we learn, and how soon? The retreat can tell us if people use it and feel better after. It cannot prove that it works.',
  `<div class="two"><div class="card"><h2>A · Hire a developer</h2><ol class="flow"><li><b>Week ${v.hire + v.wa}</b> first working version, with a test AI</li><li><b>Week ${aEnd + v.wt + v.wr}</b> one person has tried it</li><li><b>Then</b> the retreat</li></ol><p>A change after the trial means more paid hours.</p></div>
  <div class="card on"><h2>B · Mini backend + checker</h2><ol class="flow"><li><b>Week ${v.wb}</b> first working version, with a test AI</li><li><b>Week ${bEnd + v.wt + v.wr}</b> one person has tried it</li><li><b>Then</b> the retreat</li></ol><p>A change costs agent time, so we can fix and try again before the retreat.</p></div></div>
  <div class="two gap"><div class="card"><h2>What would count as proof at the retreat</h2><table class="proof">
   <tr><td>They use it</td><td>8 of 10 chapters end with a check-in</td></tr><tr><td>They come back</td><td>15 of 20 people play on 5 days or more</td></tr><tr><td>They feel better after</td><td>more check-ins up than down, not by chance</td></tr><tr><td>They keep going</td><td>8 of 20 still play one week after going home</td></tr><tr><td>It is safe</td><td>every warning sign seen by a person the same day</td></tr><tr><td>We can afford it</td><td>under ${usd(Math.ceil(D.o.r_shared / 20 / 5) * 5)} a person for AI, voice and hosting</td></tr></table></div>
  <div class="card"><h2>What 20 people in one week cannot prove</h2><ul><li>That Aurelia was the reason. A retreat itself makes people feel better, and there is no comparison group.</li><li>That it lasts. One week is too short to call it a habit.</li><li>That strangers would use it. These are invited people.</li><li>Which practices work best. Our own plan needs 150 check-ins over 14 days; here we expect about ${exp} in 7 days.</li></ul></div></div>`,
  'The targets are proposals. Agree on them before the retreat, so nobody can move them after. The “feel better” rule is the one in our pilot plan (it needs 60 check-ins).')

/* 6 retreat */
const rec = (n, t, id, pros, on) => `<div class="card ${on}"><h2>${n} · ${t}</h2><div class="price">${usd(D.o[id])}<small>${idr(D.o[id])} · ${r2(D.o[id] / 20)} a person</small></div><div class="bar"><i class="c1" style="width:${Math.max(3, (D.o[id] / D.o.r_new) * 100)}%"></i></div><small class="rg">${range(id)}</small><ul>${pros.map((q) => `<li>${q}</li>`).join('')}</ul></div>`
const p6 = page(6, 'The retreat: 20 people, 7 days', 'Record once and share, and the retreat is cheap. Make everything new for each person, and it costs four times as much.',
  `<div class="three">${rec(1, 'Text only', 'r_text', ['Chat and written chapters', 'No voice', 'Also our backup plan'], '')}${rec(2, 'Shared recordings', 'r_shared', [`${D.o.recs} recordings made before the retreat`, 'Someone listens to each one first', 'The chat is still personal'], 'on')}${rec(3, 'All new, per person', 'r_new', [`${D.o.sessions} different recordings`, 'Nobody can check them all in time', `Needs ${D.o.bl_new} months of credits in one week`], '')}</div>
  <div class="two gap"><div class="card"><h2>How we counted</h2><table class="sum"><tr><td>Chapters: 20 people × 7 days × ${v.ch} a day</td><td>${D.o.sessions}</td></tr><tr><td>Recordings to make: ${v.goals} plans × 7 days</td><td>${D.o.recs}</td></tr><tr><td>Chat: ${(v.people * v.days * v.replies).toLocaleString('en-US')} replies × $${D.o.reply.toFixed(3)}</td><td>${usd(D.o.chat)}</td></tr><tr><td>Hosting and database, ${v.host_m} months</td><td>${usd(D.o.host)}</td></tr><tr><td>Voice, music, pictures: one Ultra month</td><td>${usd(v.pblock)}</td></tr><tr><td>Writing ${D.o.recs} scripts</td><td>${usd(D.o.recs * v.script)}</td></tr></table></div>
  <div class="card"><h2>What moves the price</h2><ul><li><b>More people:</b> with shared recordings, 40 people adds only about ${usd(D.o.chat)} for chat.</li><li><b>Two chapters a day:</b> doubles the recordings. Today the coach offers one a day; two needs a new rule.</li><li><b>Talking a lot:</b> 20 replies a day each doubles the chat cost, to about ${usd(D.o.chat * 2)}.</li></ul></div></div>`,
  'Voice and music prices are live quotes from Higgsfield. Not included: the venue, travel, hosts and staff. Music licence terms still need a check.')

/* 7 ready */
const p7 = page(7, 'Before the retreat, and if something breaks', 'Real people with real problems will use this. If one item on the left is missing, we do not start.',
  `<div class="two tall"><div class="card on"><h2>Go only when all of this is true</h2><ul class="tick"><li>The clinical lead approved the crisis steps and help numbers</li><li>A clinician or trained host is on site and knows how to help</li><li>Every guest agreed to how their data is used</li><li>The security test is done, with no serious problem open</li><li>One person tried it from start to finish</li><li>Every recording was listened to</li><li>Delete my data works</li><li>Monthly spending limits are set at every supplier</li></ul></div>
  <div><div class="card"><h2>If something breaks</h2><table class="proof"><tr><td>The AI stops</td><td>The built-in coach answers from our own rules, without AI</td></tr><tr><td>The internet stops</td><td>Recordings are saved on the phones before the first day</td></tr><tr><td>The whole app stops</td><td>A printed chapter for each day, and a host reads it</td></tr><tr><td>The money limit is reached</td><td>Chat moves to the built-in coach; recordings keep working</td></tr><tr><td>Someone is in danger</td><td>A person, not the app. The app shows help and calls nobody</td></tr></table></div>
  <div class="card gap"><h2>First steps, whichever option you choose</h2><ol><li>Set the retreat date</li><li>Ask for three quotes: clinical, legal, security</li><li>Open company accounts for the AI and the database</li><li>Get one real hourly rate from a developer</li></ol></div></div></div>`,
  'Saving recordings on phones and the printed chapters are part of the plan, not built yet.')

/* 8 variables */
const fmt = (r, x0) => r.unit === '%' ? `${x0 * 100}%` : (r.unit === 'USD' ? '$' : '') + x0.toLocaleString('en-US')
const col = (gs) => gs.map((gn) => `<tr class="g"><td colspan="5">${gn}</td></tr>` + rows.filter((r) => r.group === gn).map((r) => `<tr><td>${r.label.replace(', option A (hire, brief, review)', ', A').replace(', option B (steer, test, review)', ', B')}</td><td>${fmt(r, r.low)}</td><td><b>${fmt(r, r.mid)}</b></td><td>${fmt(r, r.high)}</td><td><i class="st s-${r.status}">${r.status}</i></td></tr>`).join('')).join('')
const names = data.groups.map((q) => q.name)
const th = '<thead><tr><th></th><th>Low</th><th>Middle</th><th>High</th><th></th></tr></thead>'
const p8 = page(8, 'The numbers we used', 'All of these can be changed in the workbook. The red ones are guesses: a real quote should replace them.',
  `<div class="vars"><table>${th}${col([names[0], names[1], names[5]])}</table><table>${th}${col([names[2], names[3], names[4]])}</table></div>
  <p class="src"><b>Read on 24 Dec 2026:</b> lemon.io (developer rates; they sell developers) · claude.com/pricing · platform.claude.com (Sonnet 5.6) · higgsfield.ai/pricing and live quotes · vercel.com/docs · supabase.com/pricing · open.er-api.com (exchange rate) · $15 rate and local company pay (Rp 35,000 to 270,000 an hour): secondtalent.com. <b>Not confirmed:</b> price of extra Higgsfield credits, music licence, all clinical, legal and security prices.</p>`,
  'checked = read on the supplier’s page or a live quote · measured = from our simulation · estimate = ours, from the plan · guess = no source yet · given = in the request')

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Aurelia: two ways to build the backend</title><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 900}
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font:400 11pt/1.4 M;color:#2b1a0b}
section{width:297mm;height:210mm;padding:12mm 16mm 8mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:#fbf7f0}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:10px}header img{height:26px}h1{font-size:23pt;font-weight:500;line-height:1.15;margin:0;flex:1;letter-spacing:-.01em}.pn{font-size:9pt;color:#8c7b69}
.lead{margin:5px 0 0;color:#6b5a49;font-size:12.5pt}main{flex:1;min-height:0;margin-top:6mm}footer{font-size:8.5pt;color:#7a6a58;padding-top:6px}
h2{font-size:12.5pt;font-weight:700;margin:0 0 6px}small{display:block;font-size:9.5pt;color:#6b5a49;font-weight:400}table{border-collapse:collapse;width:100%}td,th{text-align:left;vertical-align:top}p{margin:0}ul,ol{margin:0;padding-left:18px}li{margin-bottom:4px}
.gap{margin-top:5mm}.note{margin-top:5mm;color:#4b3a29}
.answer{background:#fff3d6;border:2px solid #f2b705;border-radius:14px;padding:12px 18px;margin-bottom:5mm}.answer b{display:block;font-size:16pt;font-weight:700}.answer span{color:#4b3a29}
.big{background:#fff;border:1px solid #efe4d3;border-radius:14px;border-collapse:separate;border-spacing:0;overflow:hidden}.big th,.big td{padding:9px 16px;border-bottom:1px solid #f3eadb}.big tr:last-child>*{border-bottom:0}.big thead th{font-size:12pt;background:#f6eee1}.big tbody th{width:27%;font-weight:600}.big td b{font-size:16pt;font-weight:700}.big .on{background:#fffaf0}.big thead .on{background:#ffe9b0}
.two{display:grid;grid-template-columns:1fr 1fr;gap:7mm}.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6mm}.card{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:12px 16px}.card.on{border:2px solid #f2b705;background:#fffdf8}
.bar{height:15px;border-radius:8px;background:#f3eadb;overflow:hidden;display:flex;margin:4px 0 8px}.bar i{height:100%}
.c1{background:#331b04}.c2{background:#8a5a2b}.c3{background:#cdb79a}.c4{background:#ff881b}.c5{background:#f2b705}.c6{background:#ffe682}
.sum td{padding:3.5px 0;border-bottom:1px solid #f5eee2}.sum td:last-child{text-align:right;font-weight:600;white-space:nowrap}.sum tr:last-child td{border-bottom:0}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px}.st td{font-weight:700}.tt td{font-size:12.5pt;font-weight:800;padding-top:7px}.tt small{text-align:right}
.rate{background:#fff;border:1px solid #efe4d3}.rate th,.rate td{padding:6px 14px;border:1px solid #f3eadb}.rate th{width:17%}.rate .be{background:#fff3d6}
.gantt{background:#fff;border:1px solid #efe4d3;border-radius:14px;padding:10px 16px 6px;margin-bottom:5mm}.gantt.on{border:2px solid #f2b705}.gh{display:flex;align-items:baseline;gap:12px;margin-bottom:4px}.gh h2{margin:0;flex:1}.gh b{font-size:16pt}.gr{display:grid;grid-template-columns:54mm 1fr;align-items:center;margin-bottom:4px}.gr div{position:relative;height:20px;background:#fbf7f0;border-radius:6px}.gr i{position:absolute;top:0;height:100%;border-radius:6px;font:600 8.5pt/20px M;padding-left:8px;white-space:nowrap}.gr i.c1{color:#fff}
.risk{background:#fff;border:1px solid #efe4d3}.risk th,.risk td{padding:7px 12px;border-bottom:1px solid #f3eadb;font-size:10.5pt}.risk thead th{background:#f6eee1;font-size:12pt}.risk thead .on{background:#ffe9b0}.risk .on{background:#fffaf0}.risk tbody th{width:19%}
.lv{font:700 9pt M;border-radius:20px;padding:3px 10px;display:inline-block}.l1{background:#e4f1e2;color:#22632a}.l2{background:#ffefc4;color:#7a4b00}.l3{background:#fbdcd3;color:#8f2412}
.flow li{margin-bottom:3px}.proof td{padding:5px 0;border-bottom:1px solid #f5eee2}.proof tr:last-child td{border:0}.proof td:first-child{font-weight:700;width:38%;padding-right:10px}
.price{font-size:24pt;font-weight:800;line-height:1.1}.rg{margin-bottom:6px}
.tick{list-style:none;padding:0}.tick li{padding:0 0 9px 28px;position:relative;font-size:12pt}.tick li:before{content:'';position:absolute;left:0;top:2px;width:15px;height:15px;border:2px solid #f2b705;border-radius:4px}
.vars{display:grid;grid-template-columns:1fr 1fr;gap:8mm;align-items:start}.vars td,.vars th{font-size:8.3pt;line-height:1.25;padding:2.3px 5px;border-bottom:1px solid #f0e6d6}.vars .g td{background:#ffe9b0;font-weight:700}.vars td:nth-child(n+2):nth-child(-n+4),.vars th:nth-child(n+2):nth-child(-n+4){text-align:right;white-space:nowrap}
i{font-style:normal}i.st{font-weight:700;color:#6b5a49}i.s-guess{color:#b42318}i.s-checked{color:#22632a}.src{font-size:8.8pt;color:#4b3a29;margin-top:4mm}
</style><body>${p1}${p2}${p3}${p4}${p5}${p6}${p7}${p8}</body></html>`
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const pg = await browser.newPage(); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready)
const over = await pg.$$eval('main', (ms) => ms.map((m, i) => (m.scrollHeight > m.clientHeight + 1 ? `${i + 1} (+${m.scrollHeight - m.clientHeight}px)` : 0)).filter(Boolean))
if (over.length) console.log(`pages overflow: ${over.join(', ')}`)
await pg.pdf({ path: resolve(here, 'aurelia-backend-options.pdf'), preferCSSPageSize: true, printBackground: true })
const png = process.argv.indexOf('--png')
if (png > 0) { await pg.setViewportSize({ width: 1123, height: 794 }); const s = await pg.$$('section'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `${process.argv[png + 1]}/p${i + 1}.png` }) }
await browser.close()
if (over.length) process.exit(1)
console.log('ok', TOTAL, 'pages')
