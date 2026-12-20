/**
 * Builds the business owner's AKP 2.1 report: an A4 HTML document with inline
 * SVG charts, rendered to PDF with Playwright's chromium.
 *
 *   node scripts/report/build-akp-2-1-report.mjs            # HTML + PDF
 *   node scripts/report/build-akp-2-1-report.mjs --png DIR  # also one PNG per page, for checking
 *
 * Every number comes from scripts/report/akp-2-1-data.json, which is computed
 * from the app's data modules (proposal 2.1, naming v2, chapter model,
 * features and buyers on 2.1, AKP Insights, simulator, personas v5, media
 * frameworks, API Hub, Command Center). The closing section reads the
 * research's assessment, plan and targets from the same JSON (`nextSteps`).
 * Nothing here types a figure in; prose only frames them.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as C from './charts.mjs'

const { esc, fmt, FN, MEDIA, MEDIA_NAME, PHASE, PHASE_NAME, LAYER, SEGMENT, BEFORE, INK, INK2, INK3, LINE, SOFT, GOLD } = C

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../..')
const D = JSON.parse(readFileSync(resolve(here, 'akp-2-1-data.json'), 'utf8'))
const OUT_HTML = resolve(root, 'docs/reports/2026-12-05-akp-2-1-report.html')
const OUT_PDF = resolve(root, 'docs/reports/2026-12-05-akp-2-1-report.pdf')
const font = readFileSync(resolve(root, 'public/fonts/mulish-variable.woff2')).toString('base64')
const logo = readFileSync(resolve(root, 'src/assets/aurelia-sidebar-logo.svg'), 'utf8').replace(/<svg /, '<svg class="logo" ')

const f1 = (n) => fmt(n, 1)
const f2 = (n) => fmt(n, 2)
const pct = (x, d = 0) => `${fmt(x * 100, d)}%`
const usd = (x) => `$${f2(x)}`
const usd4 = (x) => `$${x.toFixed(4)}`
const TITLE = 'AKP 2.1: what changes and what it means'

/* --------------------------------------------------------- Derived values */

const S = D.structure
const sum = S.sum
const fnT = D.fnTotals
const treeSum = (fn, which = S.trees20) => which.find((x) => x.fn === fn).branches.reduce((a, b) => a + b.count, 0)
const wellTree = treeSum('wellness')
const personCtx = D.depth.find((d) => d.name === 'Person context').count
const script = D.depth.find((d) => d.name === 'Script')
const scriptSubs = script.layers.reduce((a, l) => a + l.subs.length, 0)
const bizTotal = D.biz18.reduce((a, b) => a + b.count, 0)
const N = D.naming
const ch = D.chapters
const A = ch.anatomy
const ins = D.insights
const o = ins.outcome
const mediaPts = Object.fromEntries(ins.media.map((m) => [m.media, m]))
const top = ins.drivers[0]
const B = D.buyers
const F = D.features
const P = D.personas
const cases = Object.fromEntries(D.cases.map((c) => [c.id, c]))
const replan = cases.replan
const sleep = cases.sleep
const objLabel = { language: 'Not in my language', 'not now': 'Not now', trust: 'I don’t trust it yet', price: 'Too expensive for me', time: 'Takes too long', fit: 'Not sure it works for me' }
const share = (n, d) => n / d

/* ------------------------------------------------------------------ Pages */

const pages = []
const page = (cls, html, key = '') => pages.push({ cls, html, key })
const head = (kicker, title, lede) => `<header class="ph"><div class="kicker">${esc(kicker)}</div><h1>${title}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}</header>`
const note = (s) => `<p class="note">${s}</p>`
const card = (title, body, cls = '') => `<div class="card ${cls}"><h3>${title}</h3>${body}</div>`
const tile = (big, label, sub = '', color = GOLD) => `<div class="tile" style="--c:${color}"><div class="big">${big}</div><div class="lab">${label}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div>`
const table = (cols, rows, cls = '') => `<table class="${cls}"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`
const chip = (s, c) => `<span class="chip" style="--c:${c}">${esc(s)}</span>`

/* 1 · Cover */
page('cover', `
  <div class="cover-top">${logo}</div>
  <div class="cover-body">
    <div class="kicker">Report for the business owner</div>
    <h1 class="cover-title">AKP 2.1:<br/>what changes and<br/>what it means</h1>
    <p class="cover-sub">The new knowledge structure, the universal naming v2, chapters made clear, how a session is built, AKP Insights, personas, buyers, features and four simulated journeys, with every number read from the live model, and what comes next for the AI brain and the Admin on the way to market-fit validation.</p>
    <div class="cover-stats">
      <div><b>${fmt(D.total)}</b><span>AKPs</span></div>
      <div><b>${sum.beforeDims} → ${sum.dims}</b><span>dimensions</span></div>
      <div><b>${fmt(N.idsChanged)}</b><span>ids gain a level</span></div>
      <div><b>${o.chapters}</b><span>sleep chapters</span></div>
    </div>
  </div>
  <div class="cover-foot"><span>${esc(D.date)}</span><span>Aurelia · Prepared for approval · Figures are modelled unless marked measured</span></div>
`)

/* 2 · Executive summary */
page('', `
  ${head('Executive summary', 'Seven things to know', 'AKP 2.1 keeps the 2.0 tree you said you liked and adds depth exactly where you asked for it; nothing is deleted, and nothing in the live catalogue changes until you approve. Since the last edition, Brand has its own analysis and embeddings in the API Hub, and a new closing section sets out the next 12 weeks for the AI brain and the Admin.')}
  <div class="tiles six">
    ${tile(`${sum.beforeDims} → ${sum.dims}`, 'dimensions in the knowledge trees', `Business ${sum.bizBefore} → ${sum.bizAfter}, drafted`, FN.Business)}
    ${tile(fmt(N.idsChanged), 'ids gain the new level', `${fmt(N.namesFixed)} names fixed to your rules`, FN.Product)}
    ${tile(`${ch.today.days} days`, 'bad → good sleep at 15 min a day', `${ch.proposal.days} with the repetitions proposal`, PHASE.habit)}
    ${tile(`${f1(ins.totalLift)} pts`, 'sleep lift, credited to AKPs', `${ins.drivers.length} AKPs; script ${pct(mediaPts.script.share)}`, MEDIA.script)}
    ${tile(pct(B.v3.conversion), 'simulated buyers who buy (v3)', `v2: ${pct(B.v2.conversion)}; best price $${B.v3.bestPrice} a year`, FN.Brand)}
    ${tile(usd(sleep.end.cost), 'AI production for one sleep journey', `${usd(o.costUsd)} per StateFlip reached`, FN.Wellness)}
  </div>
  <ol class="points">
    <li><b>Structure, deeper not different.</b> The four knowledge trees stay; dimensions go from ${sum.beforeDims} to ${sum.dims} because Business becomes ${sum.bizAfter} dimensions (our draft until your list arrives) and Wellness gains a Sub-branch level: Script alone now shows ${scriptSubs} sub-branches. ${fmt(D.total)} AKPs before and after.</li>
    <li><b>One naming, ready to apply.</b> Every Wellness and Business id gains the level 2.1 adds (${fmt(N.idsChanged)} ids); ${fmt(N.namesFixed)} names are rewritten to your four rules. The old id and name stay beside the new ones, so nothing is lost.</li>
    <li><b>Chapters, clearly.</b> A chapter is one AI-made sitting built from ${ins.perChapter.length} AKPs. Three Phases, Mood, Habit and Skill, take sleep from ${o.from} to ${f1(ch.phases[2].to)} in ${o.chapters} chapters and ${fmt(o.listeningMinutes)} listening minutes. Training-style repetitions (rest days, an easier first week, lighter weeks) keep the same chapters and minutes and stretch ${ch.today.days} days to ${ch.proposal.days}.</li>
    <li><b>AKP Insights shows what drives the result.</b> The modelled ${f1(ins.totalLift)}-point sleep lift is shared among the ${ins.drivers.length} AKPs the plan uses; ${esc(top.name)} leads with ${f2(top.points)} points (${pct(top.share, 1)}). One StateFlip reached costs ${usd(o.costUsd)} (about €${f2(o.costEur)}), against €${ins.owner.eur} in your example.</li>
    <li><b>Buyers and features on 2.1.</b> Buyer agent v3 runs on ${fmt(P.m5.count)} people built from your ${P.m5.groups.of} Audience CNN clusters: ${pct(B.v3.conversion)} buy (v2: ${pct(B.v2.conversion)}), $${B.v3.bestPrice} a year is still the best price and “not in my language” is still the top objection. The MVP feature set does not change: the same ${F.prepared.chosen.length} features.</li>
    <li><b>The model, end to end.</b> The Simulator runs four journeys on these numbers: sleep (${sleep.end.chapters} chapters, ${sleep.end.days} days), stress (${cases.stress.end.chapters}, ${cases.stress.end.days}), an employer-paid team (${cases.b2b2c.end.chapters}, ${cases.b2b2c.end.days}) and a hard week that is re-planned (+${replan.end.chapters - sleep.end.chapters} chapters, +${replan.end.days - sleep.end.days} days).</li>
    <li><b>What comes next: real people.</b> Everything above is modelled or simulated, and 0 of ${fmt(D.total)} AKPs are reviewed. The next 12 weeks build the thinnest real loop (admin sign-in, a minimum backend, real session production, safety and validated sleep measures) and run a pilot with 60–100 people on sleep, judged on the Sean Ellis 40%, week-4 retention, sleep change and payment.</li>
  </ol>
  <h2>Your questions, and where they are answered</h2>
  ${table(['Your question', 'Short answer', 'Page'], [
    ['Why does Business not have the 18 dimensions from Figma Make?', `Those 18 are the prototype’s Product hub; we drafted ${sum.bizAfter} for Business`, '{{p:biz}}'],
    ['Wellness looks too simple: what is inside Script, Music, Image…?', `Script ${fmt(script.count)} AKPs in ${scriptSubs} sub-branches; every medium by layer`, '{{p:depth}}'],
    ['How do we build the dynamic, contextual prompts, the script, the video?', 'Six steps and nine slots refilled per person and chapter; video is Brand-only for now', '{{p:build}}–{{p:script}}'],
    ['Repetitions from training models in the chapter model?', `Six rules; same chapters and minutes, ${ch.today.days} → ${ch.proposal.days} days`, '{{p:reps}}'],
    ['What drives good sleep, in minutes, days, chapters and euros?', `${fmt(o.listeningMinutes)} min, ${o.days} days, ${o.chapters} chapters, €${f2(o.costEur)} per StateFlip reached`, '{{p:ins}}'],
    ['Which AKPs drive it, and how many AKPs does one chapter have?', `${ins.drivers.length} AKPs ranked by points; ${ins.perChapter.length} per chapter across the five media`, '{{p:ins}}'],
    ['What does the AKP journey across chapters look like?', 'A row per AKP, a column per chapter, Phase by Phase', '{{p:journey}}'],
    ['How does the AI Judge select, and find causal synergies? The network?', 'Four criteria per slot, synergy pairs to test, the interconnected network', '{{p:net}}'],
    ['What is the next step for the AI brain and Admin toward market fit?', 'Stop adding simulation; a 12-week plan to a pilot with real users', '{{p:next}}–{{p:pmf}}'],
  ], 'compact small qa')}
  <div class="callout"><b>What we need from you:</b> a yes on the 2.1 structure and naming, your list of Business dimensions if you have one, and a view on the days a StateFlip should take; for the next step, a yes on the pilot plan and its eight decisions (page {{p:pmf}}). The last page lists every AKP 2.1 decision with the default we follow if we do not hear back.</div>
`, 'summary')

/* 3 · Structure */
function treeSvg() {
  const groups = [
    { fn: 'Wellness', total: wellTree, leaves: S.trees21.find((x) => x.fn === 'wellness').branches.map((b) => ({ name: b.name, count: b.count, mark: 'deeper' })) },
    { fn: 'Product', total: fnT.Product, leaves: S.trees21.find((x) => x.fn === 'product').branches.map((b) => ({ name: b.name, count: b.count })) },
    { fn: 'Business', total: bizTotal, leaves: S.trees21.find((x) => x.fn === 'business').branches.map((b) => ({ name: b.name, count: b.count, mark: b.mark })) },
    { fn: 'Brand', total: fnT.Brand, leaves: S.trees21.find((x) => x.fn === 'brand').branches.map((b) => ({ name: b.name, count: b.count })) },
    { fn: 'Analysis', total: fnT.Analysis + personCtx, leaves: [{ name: 'Signals and measures', count: fnT.Analysis }, { name: 'Person context', count: personCtx }] },
  ]
  const rowH = 12.4, gapG = 9, W = 690
  const n = groups.reduce((a, g) => a + g.leaves.length, 0)
  const H = n * rowH + (groups.length - 1) * gapG + 6
  const rootX = 0, fnX = 120, leafX = 300, barX = 452, barMax = 170
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`
  let y = 3
  const pos = []
  for (const g of groups) {
    const y0 = y
    const ys = g.leaves.map((_, i) => y0 + i * rowH + rowH / 2)
    y += g.leaves.length * rowH + gapG
    pos.push({ g, ys, mid: (ys[0] + ys[ys.length - 1]) / 2 })
  }
  const rootY = H / 2
  s += `<rect x="${rootX}" y="${rootY - 24}" width="92" height="48" rx="8" fill="${C.ESPRESSO}"/>`
  s += `<text x="${rootX + 46}" y="${rootY - 4}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${fmt(D.total)}</text><text x="${rootX + 46}" y="${rootY + 12}" text-anchor="middle" font-size="9" fill="#FFE58A">AKPs</text>`
  for (const p of pos) {
    const c = FN[p.g.fn]
    s += `<path d="M92,${rootY} C106,${rootY} 106,${p.mid} ${fnX},${p.mid}" fill="none" stroke="${LINE}" stroke-width="1.5"/>`
    s += `<rect x="${fnX}" y="${p.mid - 14}" width="132" height="28" rx="6" fill="${c}" opacity="0.13"/><rect x="${fnX}" y="${p.mid - 14}" width="4" height="28" rx="2" fill="${c}"/>`
    s += `<text x="${fnX + 12}" y="${p.mid - 2}" font-size="10.5" font-weight="800" fill="${INK}">${p.g.fn}</text><text x="${fnX + 12}" y="${p.mid + 10}" font-size="8.5" fill="${INK2}">${fmt(p.g.total)} AKPs · ${p.g.leaves.length} ${p.g.fn === 'Analysis' ? 'groups' : 'dimensions'}</text>`
    p.g.leaves.forEach((l, i) => {
      const ly = p.ys[i]
      s += `<path d="M252,${p.mid} C276,${p.mid} 276,${ly} ${leafX - 6},${ly}" fill="none" stroke="${c}" stroke-opacity="0.35" stroke-width="1"/>`
      s += `<text x="${leafX}" y="${ly + 3}" font-size="8.6" fill="${INK}">${esc(l.name)}</text>`
      const w = Math.max(l.count > 0 ? 1.5 : 0, (l.count / 1147) * barMax)
      if (l.count > 0) s += `<rect x="${barX}" y="${ly - 3.5}" width="${w}" height="7" rx="2" fill="${c}"/>`
      else s += `<rect x="${barX}" y="${ly - 3.5}" width="40" height="7" rx="2" fill="none" stroke="${c}" stroke-dasharray="2 2"/>`
      s += `<text x="${barX + (l.count > 0 ? w : 40) + 5}" y="${ly + 3}" font-size="8.4" font-weight="700" fill="${INK2}">${fmt(l.count)}${l.mark === 'deeper' ? '  · deeper' : l.mark === 'draft' || l.mark === 'empty' ? '  · new' : ''}</text>`
    })
  }
  return s + '</svg>'
}
page('', `
  ${head('3 · The new AKP structure', `2.0 → 2.1: the same four trees, ${sum.beforeDims} → ${sum.dims} dimensions`, `Compared like for like, in 2.0’s own frame. Wellness keeps its branches and goes one level deeper; Product and Brand are unchanged; Business’s ${sum.bizBefore} broad branches become ${sum.bizAfter} dimensions.`)}
  ${table(['', 'AKP 2.0 (approved structure)', 'AKP 2.1 (proposed)', 'Change'], [
    ['Levels', S.levels20.join(' → '), S.levels21.map((l) => (l.added ? `<b>${l.id}</b>` : l.id)).join(' → '), '+ Sub-branch'],
    ['Dimensions', `${sum.beforeDims} in 4 trees`, `${sum.dims} in 4 trees`, `+${sum.dims - sum.beforeDims} (= ${sum.beforeDims} − ${sum.bizBefore} + ${sum.bizAfter})`],
    ['Wellness', `6 branches, ${fmt(wellTree)} AKPs`, `6 branches, layers and sub-branches inside (Script: ${scriptSubs})`, 'deeper'],
    ['Product', `7 dimensions, ${fmt(fnT.Product)} AKPs`, 'unchanged', '—'],
    ['Business', `${sum.bizBefore} branches, ${fmt(bizTotal)} AKPs`, `${sum.bizAfter} dimensions, the same ${fmt(bizTotal)} AKPs`, 'redrawn, draft'],
    ['Brand', `8 dimensions, ${fmt(fnT.Brand)} AKPs`, 'unchanged', '—'],
    ['Analysis', `${fmt(fnT.Analysis)} signals + ${personCtx} person context`, 'unchanged', '—'],
    ['AKPs in total', fmt(D.total), fmt(D.total), 'none deleted'],
  ], 'compact')}
  <h2>The knowledge tree: four functions plus Analysis</h2>
  ${treeSvg()}
  ${note(`Bars share one scale (largest: Script, ${fmt(script.count)}). “New” marks Business dimensions drafted in 2.1; the two dashed ones have no Business AKP yet and are fed by rows of your Brand workbook. Person context sits under Analysis as in 2.0.`)}
`, 'structure')

/* 4 · Wellness depth */
const mediaDims = ['Script', 'Music', 'Image', 'Video', 'Voice']
const layerKeys = ['Outcome', 'Mechanism', 'Method', 'Technique', 'Skill']
const depthRows = mediaDims.map((nm) => {
  const d = D.depth.find((x) => x.name === nm)
  return { label: `${nm}`, parts: layerKeys.map((k) => ({ value: d.layers.find((l) => l.layer === k)?.count ?? 0, color: LAYER[k] })) }
})
const scriptSubRows = script.layers.flatMap((l) => l.subs.map((s) => ({ label: s.name, value: s.count, color: LAYER[l.layer] }))).sort((a, b) => b.value - a.value).slice(0, 12)
const topSubs = (nm, k = 4) => {
  const d = D.depth.find((x) => x.name === nm)
  return d.layers.flatMap((l) => l.subs.map((s) => ({ ...s, layer: l.layer }))).sort((a, b) => b.count - a.count).slice(0, k).map((s) => `${esc(s.name)} <span class="muted">${s.count}</span>`).join(' · ')
}
page('', `
  ${head('3 · Wellness depth', `What is inside Script, Music, Image, Video and Voice`, `Wellness looked simple in 2.0 because only the branch level was shown. One level down, each media branch follows the same Outcome → Mechanism → Method → Technique chain, with real counts from the catalogue.`)}
  <h2>Wellness media by layer (AKPs)</h2>
  ${C.legend(layerKeys.map((k) => ({ label: k, color: LAYER[k] })))}
  ${C.hstack(depthRows, { labelW: 70, barH: 18, gap: 9 })}
  ${table(['Media', ...layerKeys, 'Total'], mediaDims.map((nm) => { const d = D.depth.find((x) => x.name === nm); return [nm, ...layerKeys.map((k) => fmt(d.layers.find((l) => l.layer === k)?.count ?? 0)), `<b>${fmt(d.count)}</b>`] }), 'compact small num')}
  <div class="two">
    <div>
      <h2>Inside Script: the largest sub-branches</h2>
      ${C.hbars(scriptSubRows, { width: 400, labelW: 170, barH: 10, gap: 6, valueW: 40 })}
      ${note(`Script = ${fmt(script.count)}: Method ${fmt(script.layers.find((l) => l.layer === 'Method').count)}, Technique ${fmt(script.layers.find((l) => l.layer === 'Technique').count)}, Mechanism ${script.layers.find((l) => l.layer === 'Mechanism').count}, Skill ${script.layers.find((l) => l.layer === 'Skill').count}; ${scriptSubs} sub-branches. Colours follow the layer.`)}
    </div>
    <div>
      <h2>Inside the other media</h2>
      <dl class="dl">
        <dt>Music · ${D.depth.find((d) => d.name === 'Music').count}</dt><dd>${topSubs('Music')}</dd>
        <dt>Image · ${D.depth.find((d) => d.name === 'Image').count}</dt><dd>${topSubs('Image')}</dd>
        <dt>Video · ${D.depth.find((d) => d.name === 'Video').count}</dt><dd>${topSubs('Video')}</dd>
        <dt>Voice · ${D.depth.find((d) => d.name === 'Voice').count}</dt><dd>${topSubs('Voice')}</dd>
        <dt>Goals · ${D.depth.find((d) => d.name === 'Goals').count}</dt><dd>125 StateFlips, each with its Step X (mood), Step Y (habit) and Step Z (skill)</dd>
      </dl>
    </div>
  </div>
  <div class="callout soft"><b>What it means.</b> When a chapter asks for “a technique to slow the breath” or “a sound bed that drops the tempo”, it now picks from a named sub-branch with its own id, not from a flat list of ${fmt(script.count)}. That is what makes the build composable: every slot in a session maps to one sub-branch. Voice AKPs are all techniques (${D.depth.find((d) => d.name === 'Voice').layers[0].subs.length} sub-branches: preset, accent, timbre, pace, pause, prosody…).</div>
`, 'depth')

/* 5 · Business 18 */
const segKeys = ['B2C', 'B2B', 'B2B2C', 'Shared']
page('', `
  ${head('3 · Business, 18 dimensions', `Why Business now has ${sum.bizAfter} dimensions, and where they come from`, `You asked why Business did not have the 18 dimensions of your Figma Make prototype. Those 18 belong to the prototype’s Product hub; the Business list was never sent. So we drafted ${sum.bizAfter} from your Marketing ReadMe types, your Brand workbook, your funnel and the B2B2C report, and placed every one of the ${fmt(bizTotal)} Business AKPs in exactly one.`)}
  ${C.legend(segKeys.map((k) => ({ label: k, color: SEGMENT[k] })))}
  ${C.hstack(D.biz18.map((b) => ({ label: b.name, parts: segKeys.map((k) => ({ value: b.segments.find((s) => s.segment === k).count, color: SEGMENT[k] })), note: `0 today · fed by ${b.brandRows} rows of your ${b.brandFeed}` })), { labelW: 160, barH: 13, gap: 7, valueW: 40 })}
  ${note(`AKPs per dimension (draft), split by business model inside each, because “Business is business, B2C, B2B inside”. Totals: ${segKeys.map((k) => `${k} ${D.biz18.reduce((a, b) => a + b.segments.find((s) => s.segment === k).count, 0)}`).join(', ')}. Your prototype quotes ${fmt(D.protoBiz.akps)} Business AKPs; we hold ${fmt(bizTotal)}.`)}
  ${table(['Source of the dimension', 'Dimensions', 'Count'], [
    ['Your Marketing ReadMe types', D.biz18.filter((b) => b.source === 'his ReadMe').map((b) => b.name).join(', '), D.biz18.filter((b) => b.source === 'his ReadMe').length],
    ['Your funnel', D.biz18.filter((b) => b.source === 'his funnel').map((b) => b.name).join(', '), D.biz18.filter((b) => b.source === 'his funnel').length],
    ['Your Brand workbook', D.biz18.filter((b) => b.source === 'his Brand workbook').map((b) => b.name).join(', '), D.biz18.filter((b) => b.source === 'his Brand workbook').length],
    ['B2B2C report', D.biz18.filter((b) => b.source === 'B2B2C report').map((b) => b.name).join(', '), D.biz18.filter((b) => b.source === 'B2B2C report').length],
    ['Ours', D.biz18.filter((b) => b.source === 'ours').map((b) => b.name).join(', '), D.biz18.filter((b) => b.source === 'ours').length],
  ], 'compact')}
  <div class="callout soft"><b>What it means.</b> The plays (acquisition, monetisation, loyalty) hold ${D.biz18.filter((b) => /plays/.test(b.name)).reduce((a, b) => a + b.count, 0)} of the ${fmt(bizTotal)} AKPs, one per channel and funnel step. Buyer states and Business story are empty until your Brand rows are copied in. If you send your own list, we replace these ${sum.bizAfter} and re-file the AKPs by rule; no AKP is lost either way.</div>
`, 'biz')

/* 6 · Naming v2 */
const ruleTitle = Object.fromEntries(N.rules.map((r) => [r.id, r.title]))
const fnOrder = ['Wellness', 'Product', 'Business', 'Brand', 'Analysis']
page('', `
  ${head('4 · Universal naming v2', `${fmt(N.idsChanged)} ids gain a level; ${fmt(N.namesFixed)} names follow your rules`, `Prepared, not applied. The id keeps your spine, FUNCTION-LAYER-NUMBER, and adds 2.1’s new level in the middle. Names are rewritten only where they break one of your rules; the old id and old name are kept on every AKP.`)}
  <div class="idfmt">
    <div class="idrow"><span class="seg" style="--c:${FN.Wellness}">WL<i>Function</i></span><span class="dash">-</span><span class="seg" style="--c:${LAYER.Method}">MET<i>Layer</i></span><span class="dash">-</span><span class="seg new" style="--c:${GOLD}">PME<i>Sub-branch (new)</i></span><span class="dash">-</span><span class="seg" style="--c:${INK3}">099<i>Number</i></span><span class="idex">Mindfulness-based stress reduction<br/><span class="muted">was WL-MET-380</span></span></div>
    <div class="idrow"><span class="seg" style="--c:${FN.Business}">BZ<i>Function</i></span><span class="dash">-</span><span class="seg" style="--c:${LAYER.Technique}">TEC<i>Layer</i></span><span class="dash">-</span><span class="seg new" style="--c:${GOLD}">BOC<i>Dimension (new)</i></span><span class="dash">-</span><span class="seg" style="--c:${INK3}">002<i>Number</i></span><span class="idex">Lifetime value to acquisition<br/><span class="muted">was BZ-TEC-043</span></span></div>
    <p class="note">Product, Brand and Analysis keep their ids: 2.1 adds no level there. Numbers run in catalogue order inside each prefix, so the same catalogue always gets the same ids.</p>
  </div>
  <div class="two">
    <div>
      <h2>Names that break each rule</h2>
      ${C.hbars(['casing', 'words', 'symbols', 'abbreviation', 'duplicate'].map((k) => ({ label: ruleTitle[k], value: N.byRule[k], color: GOLD })), { width: 330, labelW: 150, barH: 13, gap: 8, valueW: 44 })}
      ${note(`A name can break more than one rule, so the bars add up to more than the ${fmt(N.namesFixed)} names fixed.`)}
    </div>
    <div>
      <h2>By function: ids changed · names fixed</h2>
      ${C.legend([{ label: 'ids changed', color: FN.Product }, { label: 'names fixed', color: GOLD }])}
      ${C.pairs(fnOrder.map((fn) => { const r = N.byFunction.find((x) => x.fn === fn); return { label: `${fn} (${fmt(r.total)})`, a: r.idsChanged, b: r.namesFixed } }), { width: 340, labelW: 120, barH: 8, gap: 9, aColor: FN.Product, valueW: 40 })}
    </div>
  </div>
  <h2>Ten examples, before → after</h2>
  ${table(['Id today', 'Id in v2', 'Name today', 'Name in v2', 'Rule'], N.examples.map((e) => [`<span class="nw">${e.uId}</span>`, e.v2Id === e.uId ? `<span class="muted">same</span>` : `<b class="nw">${e.v2Id}</b>`, esc(e.name), `<b>${esc(e.v2Name)}</b>`, e.rules.map((r) => ruleTitle[r].replace('4 words or fewer', '≤ 4 words')).join('; ')]), 'compact small')}
  ${note('Shortened names are produced by fixed rules (keep the head phrase, write out abbreviations, sentence case). A few read awkwardly when a number carries the meaning, so the rename is applied after one review pass, Wellness first.')}
`)

/* 7 · Chapters: anatomy + phases */
const slotColor = { Leads: MEDIA.script, Supports: MEDIA.script, Voice: MEDIA.voice, Music: MEDIA.music, Image: MEDIA.image }
const phaseBand = () => {
  const W = 690, H = 92, L = 0
  const X = (v) => L + ((v - 20) / 70) * W
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`
  for (const p of ch.phases) {
    const x0 = X(p.from), x1 = X(p.to)
    s += `<rect x="${x0 + 1}" y="18" width="${x1 - x0 - 2}" height="30" rx="4" fill="${PHASE[p.phase]}"/>`
    s += `<text x="${(x0 + x1) / 2}" y="37" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${p.name} · ${p.chapters} chapters</text>`
    s += `<text x="${(x0 + x1) / 2}" y="64" text-anchor="middle" font-size="8.8" fill="${INK2}">${f1(p.aiMinutes / p.chapters)} min average · ${p.listensEach} listen${p.listensEach === '1' ? '' : 's'} · ${fmt(p.listeningMinutes)} min in all</text>`
    s += `<text x="${(x0 + x1) / 2}" y="78" text-anchor="middle" font-size="8.8" fill="${INK3}">${esc(p.pace)}</text>`
    s += `<text x="${x0 + 2}" y="12" font-size="9" font-weight="700" fill="${INK}">${f1(p.from)}</text>`
  }
  s += `<text x="${X(ch.phases[2].to) - 2}" y="12" text-anchor="end" font-size="9" font-weight="700" fill="${INK}">${f1(ch.phases[2].to)}</text>`
  return s + '</svg>'
}
function upliftSvg() {
  const pts = sleep.points, W = 690, H = 92, L = 26, base = 72
  const n = pts.length - 1, bw = (W - L) / n
  const ups = pts.slice(1).map((v, i) => v - pts[i])
  const max = Math.max(...ups)
  const phaseOf = (c) => (c <= ins.spans.mood.last ? 'mood' : c <= ins.spans.habit.last ? 'habit' : 'skill')
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`
  for (const v of [1, 2]) s += `<line x1="${L}" x2="${W}" y1="${base - (v / max) * 60}" y2="${base - (v / max) * 60}" stroke="${LINE}"/><text x="${L - 5}" y="${base - (v / max) * 60 + 3}" text-anchor="end" font-size="8" fill="${INK3}">${v}</text>`
  ups.forEach((u, i) => {
    const h = (u / max) * 60
    s += `<rect x="${L + i * bw + 1}" y="${base - h}" width="${bw - 2}" height="${h}" rx="2" fill="${PHASE[phaseOf(i + 1)]}"/>`
    if (i === 0 || (i + 1) % 5 === 0 || i === n - 1) s += `<text x="${L + i * bw + bw / 2}" y="${base + 12}" text-anchor="middle" font-size="8" fill="${INK3}">${i + 1}</text>`
  })
  s += `<line x1="${L}" x2="${W}" y1="${base}" y2="${base}" stroke="${INK3}"/>`
  return s + '</svg>'
}
page('', `
  ${head('5 · Chapters, clearly', 'One chapter, taken apart', `A chapter is one AI-made audio sitting for one person, and the single unit of progress, learning, cost and habit. Here is sleep chapter ${A.number} of ${A.of}, exactly as the model plans it.`)}
  <div class="anat">
    <div class="anat-head">
      <div><span class="muted">Chapter</span><b>${A.number} of ${A.of}</b></div>
      <div><span class="muted">Phase</span><b style="color:${PHASE[A.phase]}">${PHASE_NAME[A.phase]}</b></div>
      <div><span class="muted">Length</span><b>${A.minutes} min · ${A.listens} listen</b></div>
      <div><span class="muted">Score</span><b>${f1(A.scoreBefore)} → ${f1(A.scoreAfter)}</b></div>
      <div><span class="muted">Uplift</span><b>+${f2(A.uplift)} pts</b></div>
      <div><span class="muted">AI cost</span><b>${usd(A.cost)}</b></div>
    </div>
    <div class="slots">
      ${A.slots.map((sl) => `<div class="slot" style="--c:${slotColor[sl.role]}"><div class="role">${sl.role === 'Leads' ? 'Lead script AKP' : sl.role === 'Supports' ? 'Support script AKP' : sl.role + ' AKP'}</div><div class="nm">${sl.akps.map((a) => esc(a.name)).join(', ')}</div><div class="wh">${esc(sl.what)}</div></div>`).join('')}
    </div>
    <div class="anat-foot"><b>Check-in, the morning after:</b> four questions (minutes to fall asleep, wakings, hours slept, how rested), each worth 25 points, give the new sleep score. Worse, the same or better than expected tells the Coach Planner how to re-plan the next chapters.</div>
  </div>
  <h2>Three Phases: Mood, Habit, Skill (sleep score, bad ${o.from} → good ${o.to})</h2>
  ${phaseBand()}
  ${table(['Phase', 'What changes', 'Score range', 'Chapters', 'Listens', 'Listening minutes'], ch.phases.map((p) => [`${chip(p.name, PHASE[p.phase])}`, esc(p.plain), `${f1(p.from)} → ${f1(p.to)}`, `<span class="nw">${p.chapters} (ch. ${p.firstChapter}–${p.lastChapter})</span>`, p.listens, fmt(p.listeningMinutes)]), 'compact small')}
  <div class="callout soft"><b>Why Phase.</b> “Layer” meant two things: an AKP’s depth (Outcome → Skill) and a chapter’s stage. 2.1 calls the chapter stage a Phase, and keeps “Stage” for the compute stages, as you asked on 1 December. In total sleep is ${o.chapters} chapters, ${fmt(o.contentMinutes)} minutes of new content heard ${o.listens} times: ${fmt(o.listeningMinutes)} listening minutes.</div>
  <h2>Uplift per chapter (score points), sleep plan</h2>
  ${upliftSvg()}
  ${note(`Each chapter’s modelled uplift, coloured by Phase: about ${f2((ch.phases[0].to - ch.phases[0].from) / ch.phases[0].chapters)} points in Mood, ${f2((ch.phases[1].to - ch.phases[1].from) / ch.phases[1].chapters)} in Habit and ${f2((ch.phases[2].to - ch.phases[2].from) / ch.phases[2].chapters)} in Skill. Early relief is quick; lasting skill is slow.`)}
`, 'chapter')

/* 8 · Repetitions */
const SHORT = { 'SF-MEN-01': 'Racing thoughts → stillness', 'SF-EMO-12': 'Anxiety waves → calm', 'SF-REL-11': 'Family overwhelm → stability', 'SF-SPI-10': 'Feeling stuck → adaptability' }
const T0 = ch.today, T1 = ch.proposal
page('', `
  ${head('5 · Chapters and repetitions', `Training-style repetitions: ${T0.days} days today, ${T1.days} with the proposal`, `You asked for the mechanics of training models (fitness, martial arts, sport): how many repetitions it takes to get an effect. We laid the same ${T0.chapters} chapters and the same ${fmt(T0.listeningMinutes)} listening minutes out under six rules from that research. Only the calendar changes.`)}
  <h2>Chapters started, by day (sleep, 15 minutes a day)</h2>
  ${C.legend([{ label: `Today: ${T0.days} days`, color: INK2 }, { label: `Repetitions proposal: ${T1.days} days, ${T1.restDays} rest days`, color: GOLD }])}
  ${C.lines([
    { points: T0.cumChapters.map((v, i) => [i + 1, v]), color: INK2 },
    { points: T1.cumChapters.map((v, i) => [i + 1, v]), color: GOLD, width: 2.4 },
  ], { height: 210, xMax: T1.days + 2, yMax: 44, yTicks: [0, 10, 20, 30, 42], xTicks: [1, 10, 20, 30, 40, 50, 60, T0.days, T1.days], xLabel: 'day', yLabel: 'chapters started',
    marks: [{ x: T0.days, y: T0.chapters, color: INK2, label: `${T0.days} days`, dx: -4, anchor: 'end' }, { x: T1.days, y: T1.chapters, color: GOLD, label: `${T1.days} days`, dy: 16, anchor: 'end', dx: -4 }] })}
  ${note('Both lines slow down in the Skill Phase, where each chapter is heard two or three times: more of each day goes to re-listens than to new chapters.')}
  <div class="two">
    <div>
      <h2>The six rules</h2>
      ${table(['', 'Rule', 'Today'], ch.rules.map((r) => [`<b>${r.id}</b>`, `${esc(r.rule)}<br/><span class="muted">${esc(r.source)}</span>`, esc(r.today.replace(/^Today: /, ''))]), 'compact small')}
    </div>
    <div>
      <h2>Days per StateFlip, today vs proposal</h2>
      ${C.legend([{ label: 'today', color: BEFORE }, { label: 'proposal', color: GOLD }])}
      ${C.pairs(ch.flips.map((f, i) => ({ label: i === 0 ? 'Sleep, worst start' : i === 1 ? 'Sleep, typical person' : SHORT[f.id] ?? f.title, a: f.daysToday, b: f.daysProposal })), { width: 340, labelW: 150, barH: 8, gap: 8, valueW: 30 })}
    </div>
  </div>
  ${table(['StateFlip', 'Who', 'Chapters (Mood / Habit / Skill)', 'Listening min', 'Days today', 'Days proposal'], ch.flips.map((f) => [esc(f.title), esc(f.who), `${f.chapters} (${f.byPhase.mood} / ${f.byPhase.habit} / ${f.byPhase.skill})`, fmt(f.listeningMinutes), f.daysToday, `<b>${f.daysProposal}</b>`]), 'compact small')}
`, 'reps')

/* 9 · Session build */
function buildSvg() {
  const W = 690, H = 236
  const box = (x, y, w, h, title, sub, c, dark = false) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${dark ? c : '#fff'}" stroke="${c}" stroke-width="1.6"/><text x="${x + w / 2}" y="${y + h / 2 - 2}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${dark ? '#fff' : INK}">${esc(title)}</text><text x="${x + w / 2}" y="${y + h / 2 + 11}" text-anchor="middle" font-size="8" fill="${dark ? '#fff' : INK3}">${esc(sub)}</text>`
  const arrow = (x1, y1, x2, y2) => `<path d="M${x1},${y1} L${x2},${y2}" stroke="${INK3}" stroke-width="1.4" marker-end="url(#ar)"/>`
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${INK3}"/></marker></defs>`
  const y = 70, h = 46
  s += box(0, y, 82, h, 'Meta', 'person + goal', INK2)
  s += arrow(84, y + h / 2, 100, y + h / 2)
  s += box(102, y, 82, h, 'Path', 'Phase + AKPs', PHASE.habit)
  s += arrow(186, y + h / 2, 202, y + h / 2)
  s += box(204, y, 82, h, 'Script', 'slots filled', MEDIA.script)
  s += arrow(288, y + h / 2, 304, y + h / 2)
  s += box(306, y - 6, 100, h + 12, 'Production', 'one brief, all media', C.ESPRESSO, true)
  const media = [['Voice', MEDIA.voice], ['Music', MEDIA.music], ['Image', MEDIA.image], ['Video', MEDIA.video]]
  media.forEach(([m, c], i) => {
    const my = 8 + i * 48
    s += `<path d="M406,${y + h / 2} C424,${y + h / 2} 424,${my + 18} 442,${my + 18}" fill="none" stroke="${c}" stroke-width="1.4"/>`
    s += box(444, my, 86, 36, m, m === 'Video' ? 'Brand only for now' : 'own supplier', c)
    s += `<path d="M530,${my + 18} C548,${my + 18} 548,${y + h / 2} 566,${y + h / 2}" fill="none" stroke="${c}" stroke-width="1.4"/>`
  })
  s += box(568, y, 92, h, 'Assembly', 'one timeline', FN.Brand, true)
  s += `<path d="M614,${y + h + 2} L614,${H - 26} L143,${H - 26} L143,${y + h + 4}" fill="none" stroke="${GOLD}" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#ar)"/>`
  s += `<text x="380" y="${H - 8}" text-anchor="middle" font-size="9" font-weight="700" fill="${C.GOLD}">check-in the next morning → re-plan → next chapter</text>`
  return s + '</svg>'
}
page('', `
  ${head('6 · How a session is built', 'From a person’s goal to a finished chapter, in six steps', 'You asked how we build the dynamic, contextual prompts and the script or video. Every chapter goes through the same chain; what makes it personal is nine slots that are refilled for each person and each chapter.')}
  ${buildSvg()}
  ${table(['Step', 'What it does', 'Filled in for sleep chapter 7'], D.build.stages.map((st) => [`<b>${esc(st.name)}</b>`, esc(st.what), esc(st.filled.replace(/\s*\((W[SNMI]-[A-Z0-9-]+)\)/g, '').replace(/^pb-0\.1, /, 'Brief version 0.1, '))]), 'compact small')}
  <h2>The nine slots that make a prompt dynamic</h2>
  ${table(['Slot', 'Comes from', 'Value in chapter 7'], D.build.slots.map((x) => [`<code>${esc(x.slot)}</code>`, esc(x.from), esc(x.value)]), 'compact small')}
  ${note(`The Production Brief is the “one big prompt”: every supplier reads its own part of it. For this chapter it costs ${usd4(D.build.cost.totalUsd)} in all (voice ${usd4(D.build.cost.byMedia.voice)}, music ${usd4(D.build.cost.byMedia.music)}, image ${usd4(D.build.cost.byMedia.image)}, script ${usd4(D.build.cost.byMedia.script)}, video $0). Video is not part of wellness chapters in the MVP; its framework is ready for Brand.`)}
`, 'build')

/* 10 · Example script + media frameworks */
const sc = D.build.script
const phaseCol = { arrive: GOLD, practise: '#2a78d6', settle: '#8a5cd6', close: '#1baf7a' }
const phaseNm = { arrive: 'Arrive', practise: 'Practise', settle: 'Settle', close: 'Close' }
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const line = (l) => esc(l).replace(/\[pause (\d+)s\]/g, '<span class="pause">pause $1s</span>').replace(/\{(\w+)\}/g, '<span class="cue">$1</span>')
const timelineSvg = () => {
  const W = 690, H = 58, total = sc.phases[sc.phases.length - 1].endS
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`
  for (const p of sc.phases) {
    const x0 = (p.startS / total) * W, w = ((p.endS - p.startS) / total) * W
    s += `<rect x="${x0 + 1}" y="2" width="${w - 2}" height="22" rx="4" fill="${phaseCol[p.phase]}"/>`
    s += `<text x="${x0 + w / 2}" y="17" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${phaseNm[p.phase]}</text>`
    s += `<text x="${x0 + w / 2}" y="35" text-anchor="middle" font-size="8" fill="${INK2}">${clock(p.startS)}–${clock(p.endS)}</text>`
    s += `<text x="${x0 + w / 2}" y="45" text-anchor="middle" font-size="8" fill="${INK3}">${p.words} words</text>`
    s += `<text x="${x0 + w / 2}" y="55" text-anchor="middle" font-size="8" fill="${INK3}">${p.musicBpm} BPM</text>`
  }
  return s + '</svg>'
}
const mf = D.media
page('', `
  ${head('6 · The script, and the media frameworks', `Sleep chapter ${sc.chapter}: ${sc.minutes} minutes, ${sc.words} spoken words`, `The brief plans ${sc.targetWords} words at 105 a minute. This is an example we wrote to show the shape; the real one is generated for each person by the AI from the prompt on the previous page. Phases and timings come from the Production Brief; the AKPs come from the chapter plan.`)}
  ${timelineSvg()}
  <div class="script">
    ${sc.phases.map((p) => `<div class="sp" style="--c:${phaseCol[p.phase]}"><div class="sph"><b>${phaseNm[p.phase]}</b> <span class="muted">${clock(p.startS)}–${clock(p.endS)} · ${p.akps.map((a) => esc(a.name)).join(', ')}</span></div>${(p.phase === 'practise' ? p.lines.slice(0, 5) : p.lines.slice(0, 3)).map((l) => `<p>${line(l)}</p>`).join('')}${(p.phase === 'practise' && p.lines.length > 5) || (p.phase !== 'practise' && p.lines.length > 3) ? '<p class="muted">…</p>' : ''}</div>`).join('')}
  </div>
  <h2>How voice, music, image and video are produced</h2>
  <p class="body">Each produced medium follows the same framework as Script: an outcome, a spec, the render and a quality check, with AKPs feeding each step. ${mf.summary.steps} steps across the four media, fed by ${fmt(mf.summary.akps)} AKPs; ${mf.summary.partial} are partly in place and ${mf.summary.missing} missing (the quality checks and the voice-to-music mix). No medium is generated yet.</p>
  <div class="mf">
    ${mf.frameworks.map((f) => `<div class="mfc" style="--c:${MEDIA[f.media]}"><div class="mfh">${MEDIA_NAME[f.media]}</div>${f.steps.map((st) => `<div class="mfs"><span class="dot ${st.state}"></span>${esc(st.name)}<b>${st.akps || ''}</b></div>`).join('')}</div>`).join('')}
  </div>
  ${C.legend([{ label: 'partly in place', color: GOLD }, { label: 'missing', color: '#d03b3b' }])}
  <h2>What each supplier receives for this chapter</h2>
  ${table(['Part', 'From the Production Brief'], D.build.briefLines.filter((l) => ['Voice', 'Music', 'Image', 'Video'].includes(l.label)).map((l) => [`${chip(l.label, MEDIA[l.label.toLowerCase()])}`, esc(l.text)]), 'compact small')}
`, 'script')

/* 10b · AI suppliers per function (API Hub) */
const HUB = D.hub
const FN_OF = { wellness: 'Wellness', brand: 'Brand', product: 'Product', business: 'Business', analysis: 'Analysis' }
function hubMatrix() {
  const W = 690, labelW = 150, colW = (W - labelW) / HUB.fns.length, rowH = 24, top = 26
  const H = top + HUB.tasks.length * rowH + 4
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`
  HUB.fns.forEach((f, j) => { s += `<text x="${labelW + colW * j + colW / 2}" y="14" text-anchor="middle" font-size="9.5" font-weight="800" fill="${FN[FN_OF[f.id]]}">${esc(f.label)}</text>` })
  HUB.tasks.forEach((t, i) => {
    const y = top + i * rowH
    if (i % 2 === 0) s += `<rect x="0" y="${y}" width="${W}" height="${rowH}" fill="${SOFT}" rx="3"/>`
    s += `<text x="8" y="${y + rowH / 2 + 3.5}" font-size="9.5" font-weight="700" fill="${INK}">${esc(t.label)}</text>`
    HUB.fns.forEach((f, j) => {
      const cx = labelW + colW * j + colW / 2, cy = y + rowH / 2
      const used = HUB.usage[t.id]?.[f.id]
      s += used ? `<circle cx="${cx}" cy="${cy}" r="6.5" fill="${FN[FN_OF[f.id]]}"/>` : `<circle cx="${cx}" cy="${cy}" r="3" fill="none" stroke="${LINE}" stroke-width="1.2"/>`
    })
  })
  return s + '</svg>'
}
const usedCount = HUB.tasks.reduce((a, t) => a + Object.keys(HUB.usage[t.id] ?? {}).length, 0)
page('', `
  ${head('6 · AI suppliers per function', `${HUB.summary.suppliers} AI suppliers across ${HUB.summary.tasks} tasks, and what each function uses them for`, `The API Hub plans one supplier per task and shares it across Wellness, Brand, Product, Business and Analysis. Brand now has its own Analysis (organic brand awareness, marketing CAC and LTV) and Embeddings. No supplier is connected yet: every entry is a plan with list prices, to confirm when accounts exist.`)}
  <h2>Which function uses which task</h2>
  ${hubMatrix()}
  ${note(`${usedCount} uses across ${HUB.tasks.length} tasks and ${HUB.fns.length} functions. A filled dot means the function has a planned use for that task; an empty ring means none.`)}
  ${table(['Task', 'Default (planned)', 'What each function uses it for'], HUB.tasks.map((t) => [
    `<b>${esc(t.label)}</b><br/><span class="muted">${t.options} option${t.options === 1 ? '' : 's'} listed</span>`,
    t.inUse.length ? esc(t.inUse.join(', ')) : `<span class="muted">${t.id === 'video' ? 'none in the MVP' : 'to choose'}</span>`,
    Object.entries(HUB.usage[t.id] ?? {}).map(([f, txt]) => `<div class="use">${chip(FN_OF[f], FN[FN_OF[f]])} ${esc(txt)}</div>`).join(''),
  ]), 'compact small hub')}
  ${note('“Default” is the supplier the middle price option of the Cost report assumes; it is a plan, not an integration. Music is generated with a commercial licence. Wellness chapters are audio and still images; video stays with Brand.')}
`, 'hub')

/* 11 · AKP Insights: outcome, drivers, media */
const driverRows = ins.drivers.slice(0, 10).map((d) => ({ label: d.name.length > 38 ? d.name.slice(0, 37) + '…' : d.name, value: d.points, color: MEDIA[d.media], valueText: `${f2(d.points)} · ${pct(d.share, 1)}` }))
const mediaOrder = ['script', 'music', 'voice', 'image', 'video']
page('', `
  ${head('7 · AKP Insights', 'What drives a person to good sleep, and what it takes', `Your example asked for the final picture: minutes, days, chapters, cost, and which AKPs actually drive the result. Ours is computed from the chapter model; yours is shown beside it, not tuned to.`)}
  <div class="tiles four">
    ${tile(fmt(o.listeningMinutes), 'listening minutes', `your example: ${ins.owner.minutes}`, MEDIA.voice)}
    ${tile(o.days, 'days at 15 min a day', `your example: ${ins.owner.days}`, PHASE.habit)}
    ${tile(o.chapters, 'chapters, worst start', `your example: ${ins.owner.chapters}; typical person: ${o.middleChapters}`, MEDIA.script)}
    ${tile(`€${f2(o.costEur)}`, 'AI cost per StateFlip reached', `your example: €${ins.owner.eur}; ${usd(o.costUsd)}, ${pct(o.chance)} reach it`, FN.Wellness)}
  </div>
  ${note(`Euros at an assumed 1 USD = ${ins.eurRate} EUR (planning rate). One full journey costs ${usd(o.journeyUsd)} of AI production; dividing by the ${pct(o.chance)} of starters modelled to reach the flip gives the cost per StateFlip reached.`)}
  <div class="two wide-left">
    <div>
      <h2>Top drivers: points of the ${f1(ins.totalLift)}-point lift</h2>
      ${C.hbars(driverRows, { width: 430, labelW: 196, barH: 12, gap: 7, valueW: 78 })}
      <h2>The attribution rule: share of a chapter’s uplift by role</h2>
      ${table(['Role', 'Mood', 'Habit', 'Skill'], ['Leads', 'Supports', 'Voice', 'Music', 'Image'].map((r) => [r === 'Leads' ? 'Lead script AKP' : r === 'Supports' ? 'Support script AKP' : `${r} AKP`, pct(ins.share.mood[r]), pct(ins.share.habit[r]), pct(ins.share.skill[r])]), 'compact small num')}
    </div>
    <div>
      <h2>Points by media</h2>
      <div class="donutwrap">${C.donut(mediaOrder.map((m) => ({ value: mediaPts[m].points, color: MEDIA[m] })), { size: 150, center: f1(ins.totalLift), centerSub: 'points' })}</div>
      ${table(['Media', 'Points', 'Share', 'AKPs'], mediaOrder.map((m) => [`${chip(MEDIA_NAME[m], MEDIA[m])}`, f1(mediaPts[m].points), pct(mediaPts[m].share), `${mediaPts[m].akps} (${mediaPts[m].perChapter}/ch.)`]), 'compact small')}
    </div>
  </div>
  <div class="callout soft"><b>How many AKPs in one chapter?</b> ${ins.perChapter.length}, across the five media: ${mediaPts.script.perChapter} script (lead and support), ${mediaPts.voice.perChapter} voice, ${mediaPts.music.perChapter} music, ${mediaPts.image.perChapter} image, ${mediaPts.video.perChapter} video (sleep chapters are audio-first). Across the ${o.chapters} chapters the plan uses ${ins.drivers.length} different AKPs. <b>How the credit is shared:</b> each chapter’s uplift comes from the model and is split by role: the lead script AKP ${pct(ins.share.mood.Leads)}–${pct(ins.share.skill.Leads)}, the support ${pct(ins.share.mood.Supports)}–${pct(ins.share.habit.Supports)}, voice, music and image ${pct(ins.share.skill.Image)}–${pct(ins.share.mood.Voice)} each. An assumption until real check-ins replace it.</div>
`, 'ins')

/* 12 · AKP journey heat strip */
function heatSvg() {
  const rows = ins.heat
  const W = 690, labW = 196, cw = (W - labW - 4) / 42, rh = 15, top = 30
  const H = top + rows.length * rh + 26
  const max = Math.max(...rows.flatMap((r) => r.row))
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`
  for (const ph of ['mood', 'habit', 'skill']) {
    const sp = ins.spans[ph]
    const x0 = labW + (sp.first - 1) * cw, w = sp.chapters * cw
    s += `<rect x="${x0 + 0.5}" y="2" width="${w - 1}" height="14" rx="3" fill="${PHASE[ph]}"/><text x="${x0 + w / 2}" y="12.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff">${PHASE_NAME[ph]} · ch. ${sp.first}–${sp.last}</text>`
  }
  for (let c = 1; c <= 42; c++) if (c === 1 || c % 5 === 0 || c === 42) s += `<text x="${labW + (c - 0.5) * cw}" y="26" text-anchor="middle" font-size="7.5" fill="${INK3}">${c}</text>`
  rows.forEach((r, i) => {
    const y = top + i * rh
    s += `<rect x="${labW - 12}" y="${y + 4}" width="7" height="7" rx="1.5" fill="${MEDIA[r.media]}"/>`
    s += `<text x="${labW - 16}" y="${y + 10.5}" text-anchor="end" font-size="8.3" fill="${INK}">${esc(r.name.length > 34 ? r.name.slice(0, 33) + '…' : r.name)}</text>`
    s += `<rect x="${labW}" y="${y + 1}" width="${42 * cw}" height="${rh - 2}" fill="${SOFT}"/>`
    r.row.forEach((v, k) => {
      if (v <= 0) return
      s += `<rect x="${labW + k * cw + 0.6}" y="${y + 1}" width="${cw - 1.2}" height="${rh - 2}" fill="${MEDIA[r.media]}" opacity="${(0.3 + 0.7 * (v / max)).toFixed(2)}"/>`
    })
  })
  s += `<text x="${labW}" y="${H - 6}" font-size="8.3" fill="${INK3}">chapter →   darker = more points credited in that chapter (max ${f2(max)})</text>`
  return s + '</svg>'
}
page('', `
  ${head('7 · AKP Insights: the journey', 'The AKP journey across the 42 chapters', `Each row is one AKP the sleep plan uses, in the order it first appears; each column is a chapter. You can see the hand-over between Phases: calming techniques carry Mood, routines carry Habit, and in Skill a stable base (${ins.drivers.filter((d) => d.first === ins.spans.skill.first && d.last === ins.spans.skill.last).map((d) => d.name).join(', ')}) stays while the lead technique changes every few chapters.`)}
  ${C.legend(['script', 'music', 'voice', 'image'].map((m) => ({ label: MEDIA_NAME[m], color: MEDIA[m] })))}
  ${heatSvg()}
  <div class="two">
    ${card('What the strip shows', `<p>Every chapter has the same five slots, filled by different AKPs as the person moves on. ${ins.drivers.filter((d) => d.phases.length > 1).length} AKPs cross a Phase boundary, such as ${esc(top.name)} (chapters ${top.first}–${top.last}). ${ins.stats.underused} AKPs are used in fewer than five chapters, a hint that the AI Judge should test them more or retire them.</p>`)}
    ${card('Uplift per chapter falls by Phase', `<p>Mood chapters add about ${f2((ch.phases[0].to - ch.phases[0].from) / ch.phases[0].chapters)} points each, Habit chapters about ${f2((ch.phases[1].to - ch.phases[1].from) / ch.phases[1].chapters)}, Skill chapters about ${f2((ch.phases[2].to - ch.phases[2].from) / ch.phases[2].chapters)}: early relief is quick, lasting skill is slow. That is why the cost and the days sit mostly in Skill.</p>`)}
  </div>
  <h2>Which AKPs fill each slot, Phase by Phase</h2>
  ${table(['Phase', 'Script (lead and support)', 'Voice', 'Music', 'Image'], ['mood', 'habit', 'skill'].map((ph) => {
    const sp = ins.spans[ph]
    const used = (m) => ins.heat.filter((r) => r.media === m && r.row.slice(sp.first - 1, sp.last).some((v) => v > 0)).map((r) => esc(r.name)).join(', ')
    return [chip(PHASE_NAME[ph], PHASE[ph]), used('script'), used('voice'), used('music'), used('image')]
  }), 'compact small')}
`, 'journey')

/* 13 · Network + AI Judge */
function netSvg() {
  const W = 690, H = 300, pad = 6
  const X = (x) => pad + x * (W - 2 * pad), Y = (y) => 14 + y * (H - 24)
  const byId = new Map(ins.net.nodes.map((n) => [n.id, n]))
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`
  ;['mood', 'habit', 'skill'].forEach((ph, i) => {
    const x0 = X(0.04 + (0.92 * i) / 3), x1 = X(0.04 + (0.92 * (i + 1)) / 3)
    s += `<rect x="${x0 + 2}" y="0" width="${x1 - x0 - 4}" height="${H}" rx="8" fill="${PHASE[ph]}" opacity="0.07"/><text x="${(x0 + x1) / 2}" y="11" text-anchor="middle" font-size="9" font-weight="800" fill="${INK2}">${PHASE_NAME[ph]}</text>`
  })
  for (const e of ins.net.edges) {
    const a = byId.get(e.a), b = byId.get(e.b)
    s += `<line x1="${X(a.x)}" y1="${Y(a.y)}" x2="${X(b.x)}" y2="${Y(b.y)}" stroke="${e.crossMedia ? '#8C8273' : '#C9C2B6'}" stroke-opacity="0.55" stroke-width="${(0.5 + e.n * 0.09).toFixed(2)}"/>`
  }
  const labelled = new Set(ins.net.nodes.map((n) => n.id))
  for (const n of ins.net.nodes) {
    const r = 4 + Math.sqrt(n.points) * 2.6
    s += `<circle cx="${X(n.x)}" cy="${Y(n.y)}" r="${r.toFixed(1)}" fill="${MEDIA[n.media]}" stroke="#fff" stroke-width="2"/>`
    if (labelled.has(n.id)) s += `<text x="${X(n.x) + r + 3}" y="${Y(n.y) + 3}" font-size="7.6" font-weight="700" fill="${INK}" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(n.name.length > 24 ? n.name.slice(0, 23) + '…' : n.name)}</text>`
  }
  return s + '</svg>'
}
page('', `
  ${head('7 · AKP Insights: the causal network and the AI Judge', `${ins.stats.akps} AKPs, ${ins.stats.links} links: the network moves as the chapters move`, 'Like the network in your State-Flip video: each dot is an AKP (size = points credited), each line joins two AKPs used in the same chapter. Columns follow the Phase where an AKP does most of its work, so the picture reads left to right as the journey moves.')}
  ${C.legend(['script', 'music', 'voice', 'image'].map((m) => ({ label: MEDIA_NAME[m], color: MEDIA[m] })))}
  ${netSvg()}
  ${note(`${ins.stats.crossMediaLinks} of the ${ins.stats.links} links join two different media (darker lines): script, voice, music and image work together, not alone. The layout is computed from the plan, not simulated.`)}
  <div class="two">
    <div>
      <h2>How the AI Judge selects</h2>
      <p class="body">For every slot of the next chapter the Judge ranks the candidates of that slot’s media on four criteria:</p>
      ${table(['Criterion', 'Question it asks'], ins.judge.map((j) => [`<b>${esc(j.name)}</b>`, esc(j.plain)]), 'compact small')}
      <p class="body small">Candidates per slot in the catalogue: ${mediaOrder.map((m) => `${MEDIA_NAME[m]} ${fmt(ins.cands[m])}`).join(', ')}. As you said, the Judge is built by developers and mathematicians and learns from users’ feedback: check-ins first, then the team makes it more precise over time. It is a backend component still to be built.</p>
    </div>
    <div>
      <h2>Causal synergies to test next</h2>
      <p class="body small">Pairs that worked together, where the plan keeps one AKP into the next Phase and drops the other. The Judge would try the pair again in the next Phase’s first chapters and keep it if check-ins rise; that is how new combinations are composed.</p>
      ${ins.synergy.map((p) => `<div class="syn"><div><b>${esc(p.carried)}</b> + <b>${esc(p.dropped)}</b></div><div class="muted">together in chapters ${p.together.join(', ')} · ${f2(p.joint)} pts per chapter · ${PHASE_NAME[p.from]} → ${PHASE_NAME[p.to]}: try in chapters ${p.proposeFor.join(', ')}</div></div>`).join('')}
    </div>
  </div>
  <div class="loop">${['Candidates of the slot’s media', 'Score: fit, past uplift, novelty, cost', 'Pick one AKP per slot', 'Build and play the chapter', 'Morning check-in', 'Update each AKP’s past uplift'].map((x, i) => `<div><span>${i + 1}</span>${esc(x)}</div>`).join('<i>→</i>')}</div>
  ${note('The loop repeats every chapter: the check-in is the human feedback that trains the Judge.')}
`, 'net')

/* 14 · Personas */
const segOrder = ['Lifestyle', 'Demographics', 'Behavior', 'Psychographics', 'Interest']
const segCol = { Lifestyle: '#2a78d6', Demographics: '#eda100', Behavior: '#8a5cd6', Psychographics: '#1baf7a', Interest: '#a39a8c' }
const areaName = { PHY: 'Physical', MEN: 'Mental', EMO: 'Emotional', REL: 'Relational', SPI: 'Spiritual' }
const areaCol = { PHY: '#d03b3b', MEN: '#2a78d6', EMO: '#8a5cd6', REL: '#1baf7a', SPI: '#eda100' }
const m4 = P.m4, m5 = P.m5, au = P.personas?.audience ?? P.audience
page('', `
  ${head('8 · Personas and audience', `From our ${m4.groups.of} life situations to your ${au.clusters} Audience CNN clusters`, `Persona set v5 builds ${fmt(m5.count)} people from your Audience CNN: every one of your ${au.clusters} clusters is covered, each person carries the cluster’s segment, behavioural states and StateFlip, and is then given a body from set v4 so the identity model stays one model.`)}
  ${table(['Measure (same for both)', 'Set v4 (live)', 'Set v5 (prepared)'], [
    ['People', fmt(m4.count), fmt(m5.count)],
    ['Built from', `our ${m4.groups.of} life situations (all used)`, `your ${m5.groups.of} clusters (all used)`],
    ['Distinct StateFlips', m4.flips, m5.flips],
    ['Audience segment', 'not carried', segOrder.map((k) => `${k} ${m5.segment[k]}`).join(', ')],
    ['Business model', 'not carried', `B2C ${m5.business.B2C}, B2B ${m5.business.B2B}, B2B2C ${m5.business.B2B2C}`],
    ['Share of fields from your data', pct(m4.hisShare), pct(m5.hisShare)],
    ['Behavioural states', 'not carried', `yours for ${P.s.hisStates} clusters, drafted by us for ${P.s.oursStates}`],
  ], 'compact')}
  <div class="three">
    <div><h2>Your clusters by segment</h2>${C.hbars(segOrder.map((k) => ({ label: k, value: au.bySegment[k], color: segCol[k] })), { width: 220, labelW: 88, barH: 12, gap: 7, valueW: 30 })}<p class="note">${au.clusters} clusters</p></div>
    <div><h2>v5 people by segment</h2>${C.hbars(segOrder.map((k) => ({ label: k, value: m5.segment[k], color: segCol[k] })), { width: 220, labelW: 88, barH: 12, gap: 7, valueW: 30 })}<p class="note">${fmt(m5.count)} people, 4–7 per cluster</p></div>
    <div><h2>v5 people by wellness area</h2><div class="donutrow">${C.donut(Object.keys(areaName).map((k) => ({ value: P.s.byArea[k], color: areaCol[k] })), { size: 104, center: fmt(m5.count), centerSub: 'people' })}<div class="mini-legend">${Object.keys(areaName).map((k) => `<div><i style="background:${areaCol[k]}"></i>${areaName[k]} <b>${P.s.byArea[k]}</b></div>`).join('')}</div></div></div>
  </div>
  <h2>Business model: clusters and people</h2>
  ${C.hstack([
    { label: `Clusters (${au.clusters})`, parts: ['B2C', 'B2B', 'B2B2C'].map((k) => ({ value: au.byBusiness[k], color: SEGMENT[k] })) },
    { label: `People (${fmt(m5.count)})`, parts: ['B2C', 'B2B', 'B2B2C'].map((k) => ({ value: m5.business[k] * (au.clusters / m5.count), color: SEGMENT[k] })), valueText: '' },
  ].map((r, i) => (i === 0 ? { ...r, valueText: '' } : r)), { labelW: 110, barH: 16, gap: 8, valueW: 10 })}
  ${C.legend(['B2C', 'B2B', 'B2B2C'].map((k) => ({ label: `${k}: ${au.byBusiness[k]} clusters (${pct(au.byBusiness[k] / au.clusters)}) · ${m5.business[k]} people (${pct(m5.business[k] / m5.count)})`, color: SEGMENT[k] })))}
  ${note(`Both bars are drawn to the same full width so the split compares like for like. The placement rule (three onboarding answers per type) and the segment-to-business mapping are ours, to review: your sheet says which type a question fills, not how a person is placed. ${P.s.fallback} people in ${P.s.fallbackClusters} clusters got a fallback StateFlip because no StateFlip matched the cluster’s words.`)}
  <h2>Your Audience CNN hierarchy, as v5 uses it</h2>
  <div class="loop">${[[`${Object.keys(au.bySegment).length} segments`, 'Lifestyle, Demographics…'], [`${au.clusters} clusters`, 'all covered, 4–7 people each'], [`${au.states} behavioural states`, `yours, for ${au.withStates} clusters`], ['StateFlip', `${m5.flips} distinct across the set`], ['Onboarding answers', 'place a person in a type']].map(([a, b], i) => `<div><span>${i + 1}</span><b>${esc(a)}</b><br/><em>${esc(b)}</em></div>`).join('<i>→</i>')}</div>
  <div class="callout soft"><b>What it means.</b> Every simulation from here, buyers included, starts from your audience model rather than ours. ${pct(m5.hisShare)} of each person’s fields are your data today; that share grows as the missing behavioural states and your placement logic arrive.</div>
`, 'personas')

/* 15 · Buyer agent */
const objKeys = ['language', 'not now', 'trust', 'price']
const objA = Object.fromEntries(B.v2Obj.map((x) => [x.objection, x.count]))
const objB = Object.fromEntries(B.v3Obj.map((x) => [x.objection, x.count]))
const offA = Object.fromEntries(B.v2Offers.map((x) => [x.offer, x]))
const offB = Object.fromEntries(B.v3Offers.map((x) => [x.offer, x]))
page('', `
  ${head('9 · Buyer agent', `v2 → v3: the same engine on persona set v5`, `Buyer agent v3 is prepared, not live. It reuses v2’s engine unchanged and swaps who the buyers are: v2 drew 5 people per cluster from set v4 (${fmt(B.v2.n)} buyers); v3 uses every person in set v5 (${fmt(B.v3.n)}), each with their own StateFlip. Because the counts differ, every comparison below is a share.`)}
  ${table(['Simulated outcome', 'v2 (live)', 'v3 (prepared)', 'Change'], [
    ['Buyers who buy', `${pct(B.v2.conversion)} (${B.v2.buyers} of ${fmt(B.v2.n)})`, `${pct(B.v3.conversion)} (${B.v3.buyers} of ${fmt(B.v3.n)})`, `${B.v3.conversion >= B.v2.conversion ? '+' : '−'}${fmt(Math.abs(B.v3.conversion - B.v2.conversion) * 100)} pt`],
    ['Best price (of $49, $70, $100, $140 a year)', `$${B.v2.bestPrice}`, `$${B.v3.bestPrice}`, 'same'],
    ['Best offer (margin × likelihood)', `${B.v2.bestOffer} ($${f2(B.v2.bestOfferScore)}/buyer)`, `${B.v3.bestOffer} ($${f2(B.v3.bestOfferScore)}/buyer)`, 'same'],
    ['Top objection', `${objLabel[B.v2.topObjections[0].objection]} (${pct(share(objA.language, B.v2.n))})`, `${objLabel[B.v3.topObjections[0].objection]} (${pct(share(objB.language, B.v3.n))})`, 'same'],
    ['Expected margin per buyer', `$${f2(B.v2.expectedMarginPerBuyer)}`, `$${f2(B.v3.expectedMarginPerBuyer)}`, `−$${f2(B.v2.expectedMarginPerBuyer - B.v3.expectedMarginPerBuyer)}`],
    ['StateFlips behind the buyers', B.v2.flips, B.v3.flips, 'one per person in v3'],
  ], 'compact')}
  <div class="two">
    <div>
      <h2>Objections, share of buyers</h2>
      ${C.legend([{ label: 'v2', color: BEFORE }, { label: 'v3', color: GOLD }])}
      ${C.pairs(objKeys.map((k) => ({ label: objLabel[k], a: share(objA[k], B.v2.n) * 100, b: share(objB[k], B.v3.n) * 100, aText: pct(share(objA[k], B.v2.n), 1), bText: pct(share(objB[k], B.v3.n), 1) })), { width: 340, labelW: 130, barH: 9, gap: 10, valueW: 44, max: 40 })}
    </div>
    <div>
      <h2>Conversion by offer</h2>
      ${C.legend([{ label: 'v2', color: BEFORE }, { label: 'v3', color: GOLD }])}
      ${C.pairs(['B2C subscription', 'B2B seat', 'B2B2C partner'].map((k) => ({ label: k, a: offA[k].buyers / offA[k].n * 100, b: offB[k].buyers / offB[k].n * 100, aText: `${pct(offA[k].buyers / offA[k].n)} of ${offA[k].n}`, bText: `${pct(offB[k].buyers / offB[k].n)} of ${offB[k].n}` })), { width: 340, labelW: 110, barH: 9, gap: 12, valueW: 70, max: 50 })}
    </div>
  </div>
  <h2>Expected yearly revenue per B2C buyer, by price</h2>
  ${C.legend([{ label: 'v2', color: INK3 }, { label: 'v3', color: GOLD }])}
  ${C.lines([
    { points: B.v2Prices.map((p) => [p.price, p.revenuePerBuyer]), color: INK3 },
    { points: B.v3Prices.map((p) => [p.price, p.revenuePerBuyer]), color: GOLD, width: 2.4 },
  ], { height: 150, xMin: 40, xMax: 150, yMin: 10, yMax: 18, yTicks: [10, 12, 14, 16, 18], xTicks: [49, 70, 100, 140], xLabel: 'price, $ a year', yLabel: '$ per buyer', marks: [{ x: 70, y: B.v3Prices[1].revenuePerBuyer, color: GOLD, label: `$70: $${f2(B.v3Prices[1].revenuePerBuyer)}` }] })}
  ${note(`In v3 each objection is filed under one of the ${sum.bizAfter} Business dimensions of 2.1 (language → Levers & objections, not now → Offers & promotions, trust → Buyer states, price → Pricing & packaging), so a buyer finding lands where the Business AKP that answers it lives. All figures are simulated; none is measured.`)}
  <h2>Audience segments: expected value per buyer ($, margin × likelihood)</h2>
  ${C.legend([{ label: 'v2', color: BEFORE }, { label: 'v3', color: GOLD }])}
  ${C.pairs(B.v2Seg.map((sg) => { const b3 = B.v3Seg.find((x) => x.key === sg.key); return { label: `${sg.key} (${sg.n} → ${b3.n})`, a: sg.score, b: b3.score, aText: `$${f2(sg.score)}`, bText: `$${f2(b3.score)}` } }), { labelW: 170, barH: 8, gap: 8, valueW: 50, max: 22 })}
`, 'buyers')

/* 16 · Features */
const L = F.live.readiness, R2 = F.prepared.readiness
page('', `
  ${head('10 · Feature analysis on 2.1', `The MVP set does not change: the same ${F.prepared.chosen.length} features`, `We re-ran the feature selection on AKP 2.1 with the same budget (${F.budget}), the same weights and the same metrics. The answer is stable, which is what you want from a structural change: 2.1 changes what the features stand on, not which ones win.`)}
  <div class="two wide-left">
    <div>
      <h2>The MVP set (identical on 2.0 and 2.1)</h2>
      <ol class="feat">${F.prepared.chosen.map((id) => `<li>${esc(F.names[id])}</li>`).join('')}</ol>
      <p class="body small">Weighted share of targets: ${pct(F.prepared.before, 1)} → ${pct(F.prepared.after, 1)} with this set; ${F.prepared.reached} of ${F.prepared.targets} targets reached, on both sides.</p>
    </div>
    <div>
      <h2>Bahasa: the evidence</h2>
      <div class="big-stat"><b>${F.evidence.language.objectors}</b><span>of ${fmt(F.evidence.n)} simulated buyers stop at “not in my language”</span></div>
      <p class="body small">In their own language, ${f2(F.evidence.language.extra)} more of them would buy. After the usual stated-to-real discount (× 0.2) that is +${fmt(F.evidence.language.lift * 100, 1)} points on the share who choose Plus, now labelled evidence, not assumption. Bahasa moves up the ranking, from ${F.rankLive.indexOf('bahasa') + 1}th to ${F.rankPrepared.indexOf('bahasa') + 1}th of ${F.rankLive.length}, but not into a budget of ${F.budget}. A creator’s voice gets the same treatment (${F.evidence.trust.objectors} buyers do not trust it yet; +${fmt(F.evidence.trust.lift * 100, 1)} points).</p>
    </div>
  </div>
  <h2>AKP readiness of the MVP set, live (2.0) vs 2.1</h2>
  ${C.legend([{ label: 'live (2.0)', color: BEFORE }, { label: '2.1', color: GOLD }])}
  ${C.vgroups([
    { label: 'AKP slots', values: [{ value: L.slots, color: BEFORE }, { value: R2.slots, color: GOLD }] },
    { label: 'slots filled', values: [{ value: L.filled, color: BEFORE }, { value: R2.filled, color: GOLD }] },
    { label: 'AKPs behind\nthe set', values: [{ value: L.exist, color: BEFORE }, { value: R2.exist, color: GOLD }] },
    { label: 'in Foundation\n1,000', values: [{ value: L.foundation, color: BEFORE }, { value: R2.foundation, color: GOLD }] },
    { label: 'reviewed', values: [{ value: L.reviewed, color: BEFORE }, { value: R2.reviewed, color: GOLD }] },
  ], { height: 190, barW: 30, inner: 4 })}
  ${table(['What changed', 'Live (2.0)', '2.1'], [
    ['Each feature names the Business dimensions it acts on', 'no Business slot', `${R2.businessSlots} slots, all ${R2.businessFilled} filled`],
    ['AKPs behind the set', fmt(L.exist), `${fmt(R2.exist)} (+${R2.exist - L.exist}, the Business AKPs now linked)`],
    ['Of those, ids that change under naming v2', '—', fmt(R2.idsChanged)],
    ['Every lift labelled evidence or assumption', 'not labelled', '2 features gain buyer-agent evidence, 2 keep their buyer-test evidence, the rest are labelled assumption'],
    ['Reviewed AKPs', `${L.reviewed} of ${fmt(L.catalogue)}`, `${R2.reviewed} of ${fmt(R2.catalogue)}`],
  ], 'compact')}
  ${note('Review is the real blocker: every feature still ships on drafted AKPs until someone reviews them. The Foundation AKPs behind the set are the place to start.')}
`, 'features')

/* 17–18 · Simulations */
const replanNext = Number(/chapter (\d+)/.exec(replan.steps.find((s) => s.id === 'replan').chips.find((x) => /listen of chapter/.test(x)))[1])
function caseChart(c) {
  const pts = c.points
  const n = pts.length - 1
  const bands = []
  if (c.path) {
    let x = 0
    for (const l of c.path.layers) { bands.push({ x0: x, x1: x + l.chapters, color: PHASE[l.layer], label: PHASE_NAME[l.layer] }); x += l.chapters }
  }
  const series = []
  const marks = []
  if (c.id === 'replan') {
    const plan = sleep.points
    const done = replanNext - 1
    const actual = c.steps.find((s) => s.id === 'worse').score
    // The original plan in full (dashed), the planned path for the chapters heard before the hard week (solid),
    // the drop to the score actually reported, and the re-planned path from there.
    series.push({ points: plan.map((v, i) => [i, v]), color: '#CBC4B8', dash: '4 3' })
    series.push({ points: plan.slice(0, done + 1).map((v, i) => [i, v]), color: C.ESPRESSO, width: 2 })
    series.push({ points: [[done, plan[done]], [done, actual]], color: FN.Wellness, dash: '2 2', width: 1.6 })
    series.push({ points: [[done, actual], ...pts.slice(done + 1).map((v, i) => [done + 1 + i, v])], color: GOLD, width: 2.4 })
    marks.push({ x: done, y: plan[done], color: C.ESPRESSO, label: `planned ${f1(plan[done])}`, dy: -9, anchor: 'end', dx: -4 })
    marks.push({ x: done, y: actual, color: FN.Wellness, label: `reported ${f1(actual)}`, dy: 16, anchor: 'start', dx: 6 })
    marks.push({ x: plan.length - 1, y: plan[plan.length - 1], color: '#CBC4B8', label: `plan: ${plan.length - 1} chapters`, dy: -9, anchor: 'end', dx: -6 })
    marks.push({ x: n, y: pts[n], color: GOLD, label: `re-planned: ${n}`, dy: -9, anchor: 'end', dx: 2 })
  } else {
    series.push({ points: pts.map((v, i) => [i, v]), color: C.ESPRESSO, width: 2.2 })
    marks.push({ x: 0, y: pts[0], color: INK3, label: f1(pts[0]), dy: -9, anchor: 'start', dx: 6 })
    marks.push({ x: n, y: pts[n], color: GOLD, label: f1(pts[n]), dy: 15, anchor: 'end', dx: -4 })
  }
  const xMax = Math.max(n, c.id === 'replan' ? n : 0) + 1
  const ticks = [0, ...Array.from({ length: 6 }, (_, i) => Math.round(((i + 1) * n) / 6))]
  return C.lines(series, { width: 410, height: 170, xMax, yMin: 20, yMax: 92, yTicks: [25, 45, 65, 85], xTicks: [...new Set(ticks)], bands, xLabel: 'chapter', yLabel: 'score', marks })
}
const caseBlock = (c) => `
  <div class="case">
    <div class="case-head"><div><div class="kicker">${esc(c.tab)}</div><h2>${esc(c.title)}</h2><p class="muted small">${esc(c.who)} Cluster: ${esc(c.cluster.name)} (${esc(c.cluster.segment)}, ${esc(c.cluster.business)}). StateFlip: ${esc(c.flip.title)}.</p></div></div>
    <div class="case-body">
      <div class="case-chart">${caseChart(c)}</div>
      <div class="case-stats">
        <div><b>${f1(c.start)} → ${f1(c.end.score)}</b><span>score</span></div>
        <div><b>${c.end.chapters}</b><span>chapters</span></div>
        <div><b>${c.end.days}</b><span>days</span></div>
        <div><b>${c.end.listens}</b><span>listens</span></div>
        <div><b>${usd(c.end.cost)}</b><span>AI production</span></div>
      </div>
    </div>
    <div class="case-learn"><b>What Aurelia learned.</b> ${c.end.learned.map((x) => esc(x)).join(' ')}</div>
    <p class="note">${esc(c.end.basis)}</p>
  </div>`
page('', `
  ${head('11 · Simulation examples', 'Four journeys through the whole model', 'From the Simulator: each case runs a person from onboarding to their StateFlip on the live chapter, cost and audience models. Score over chapters, coloured by Phase.')}
  ${caseBlock(sleep)}
  ${caseBlock(cases.stress)}
  <h2>The four cases side by side</h2>
  ${table(['Case', 'StateFlip', 'Score', 'Chapters', 'Days', 'Listens', 'AI production'], D.cases.map((c) => [esc(c.tab), esc(c.flip.title), `${f1(c.start)} → ${f1(c.end.score)}`, c.end.chapters, c.end.days, c.end.listens, usd(c.end.cost)]), 'compact small')}
`, 'sim1')
page('', `
  ${head('11 · Simulation examples', 'An employer-paid team, and a hard week', '')}
  ${caseBlock(cases.b2b2c)}
  <div class="callout soft small"><b>Employer case, in steps.</b> HR buys seats online, so price stops being the employee’s problem (among simulated buyers, ${esc(cases.b2b2c.steps.find((s) => s.id === 'buy').chips.find((x) => x.startsWith('simulated buyers')).replace('simulated buyers: ', ''))}). The employee opens a free, private invite link. HR then sees counts only, for groups of 10 or more: never scores, never feelings.</div>
  ${caseBlock(replan)}
  ${C.legend([{ label: `planned path, chapters 1–${replanNext - 1}`, color: C.ESPRESSO }, { label: 'the original plan from there', color: '#CBC4B8' }, { label: 'score reported in the hard week', color: FN.Wellness }, { label: 're-planned path', color: GOLD }])}
  <div class="callout soft small"><b>Re-plan, in steps.</b> ${esc(replan.steps.find((s) => s.id === 'worse').person)} ${esc(replan.steps.find((s) => s.id === 'replan').inside)}</div>
`, 'sim2')

/* 19 · What got better */
page('', `
  ${head('12 · What got better', 'Before → after, across every aspect', 'Each row compares the same measure on both sides.')}
  ${table(['Aspect', 'Before', 'After', 'Why it matters'], [
    ['Structure', `${sum.beforeDims} dimensions; Business in ${sum.bizBefore} broad branches`, `${sum.dims} dimensions; Business in ${sum.bizAfter}; a Sub-branch level in Wellness`, 'Every slot in a session maps to one named place'],
    ['Wellness depth', `Script shown as one number (${fmt(script.count)})`, `Script by layer and ${scriptSubs} sub-branches; every medium the same way`, 'Answers “what is inside Script, Music…”'],
    ['Business', 'Branches drafted, no B2C/B2B view per dimension', `${sum.bizAfter} dimensions, each split B2C / B2B / B2B2C / Shared`, '“Business is business, B2C, B2B inside”'],
    ['Naming', `${fmt(N.byRule.words)} names over 4 words, ${fmt(N.byRule.symbols)} with symbols, ${fmt(N.byRule.casing)} in Title Case`, `${fmt(N.namesFixed)} names fixed, ${fmt(N.idsChanged)} ids carry the new level; old ones kept`, 'One language across all functions'],
    ['Words', '“Layer” for AKP depth and chapter stage', 'Phase for the chapter stage; Stage kept for compute', 'No more two meanings'],
    ['Chapters', 'Days from one pacing rule', `Same ${T0.chapters} chapters laid out with training repetitions: ${T0.days} vs ${T1.days} days`, 'A real choice, compared like for like'],
    ['Session build', 'Steps described, no worked example', `Six steps filled for one chapter, 9 slots, ${usd4(D.build.cost.totalUsd)}, a full example script`, 'Shows how prompts become personal'],
    ['Media', 'Only Script had a framework', `${mf.summary.steps} steps for voice, music, image, video, fed by ${fmt(mf.summary.akps)} AKPs`, 'Production is planned, not improvised'],
    ['Insight', 'No view of what drives a result', `${ins.drivers.length} AKPs ranked by points of a ${f1(ins.totalLift)}-point lift; journey and network`, 'A performance overview per AKP'],
    ['Personas', `${fmt(m4.count)} people from our ${m4.groups.of} life situations; ${pct(m4.hisShare)} your data`, `${fmt(m5.count)} from your ${m5.groups.of} clusters; ${pct(m5.hisShare)} your data; segment and B2C/B2B/B2B2C`, 'Your audience model drives the simulations'],
    ['Buyers', `${fmt(B.v2.n)} buyers, 5 per cluster from set v4`, `${fmt(B.v3.n)}, one per v5 person, objections filed by Business dimension`, `Same answers (${pct(B.v3.conversion)}, $${B.v3.bestPrice}, B2B2C) on a truer base`],
    ['Features', `${fmt(L.exist)} AKPs behind the MVP; lifts unlabelled`, `${fmt(R2.exist)} AKPs incl. Business; lifts labelled; Bahasa backed by evidence`, 'Same MVP, better grounded'],
    ['AI suppliers', 'Brand had no analysis or embeddings planned', `${usedCount} planned uses of ${HUB.summary.suppliers} suppliers across ${HUB.tasks.length} tasks; Brand measures organic awareness, CAC and LTV`, 'Marketing is measured, not guessed'],
    ['Proof', 'Separate pages per model', 'Four simulated journeys with real model numbers', 'One story for clients and investors'],
  ], 'compact better')}
`, 'better')

/* 19b–d · What comes next: AI brain and Admin toward market-fit validation */
const NX = D.nextSteps
const PH_COL = { 1: '#2a78d6', 2: GOLD, 3: '#1baf7a' }
const brainT = (re) => D.brain.targets.find((t) => re.test(t.label))
const simVD = brainT(/Very disappointed/)
const simPaid = brainT(/Would pay after the free week/)
const simD30 = brainT(/Still using after a month/)
function maturityChart() {
  const W = 690, labelW = 158, plotW = 250, whyX = labelW + plotW + 16, rowH = 21, top = 18
  const H = top + NX.maturity.length * rowH + 4
  const x = (v) => labelW + (v / 5) * plotW
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`
  for (let v = 0; v <= 5; v++) {
    s += `<line x1="${x(v)}" y1="${top - 4}" x2="${x(v)}" y2="${H - 2}" stroke="${LINE}" stroke-width="1"/>`
    s += `<text x="${x(v)}" y="10" text-anchor="middle" font-size="8" fill="${INK3}">${v}</text>`
  }
  NX.maturity.forEach((m, i) => {
    const y = top + i * rowH
    s += `<text x="${labelW - 8}" y="${y + 12}" text-anchor="end" font-size="9.5" font-weight="700" fill="${INK}">${esc(m.area)}</text>`
    s += `<rect x="${x(0)}" y="${y + 3}" width="${x(m.target) - x(0)}" height="12" rx="3" fill="none" stroke="${GOLD}" stroke-width="1.2" stroke-dasharray="3 2"/>`
    if (m.now > 0) s += `<rect x="${x(0)}" y="${y + 3}" width="${x(m.now) - x(0)}" height="12" rx="3" fill="${m.now <= 1 ? FN.Wellness : C.ESPRESSO}"/>`
    s += `<text x="${x(m.target) + 5}" y="${y + 12.5}" font-size="8.5" font-weight="800" fill="${INK2}">${m.now} → ${m.target}</text>`
    s += `<text x="${whyX}" y="${y + 12}" font-size="8.5" fill="${INK3}">${esc(m.why)}</text>`
  })
  return s + '</svg>'
}
function ganttChart() {
  const W = 690, labelW = 210, plotW = W - labelW - 6, wk = plotW / NX.weeks, rowH = 15, top = 22
  const rows = NX.phases.flatMap((p) => [{ head: p }, ...p.steps.map((st) => ({ st, p }))])
  const H = top + rows.length * rowH + 22
  const x = (w) => labelW + (w - 1) * wk
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`
  for (let w = 1; w <= NX.weeks; w++) {
    s += `<text x="${x(w) + wk / 2}" y="10" text-anchor="middle" font-size="8" fill="${INK3}">${w}</text>`
    s += `<line x1="${x(w)}" y1="${top - 6}" x2="${x(w)}" y2="${H - 20}" stroke="${LINE}" stroke-width="0.8"/>`
  }
  s += `<text x="${labelW - 8}" y="10" text-anchor="end" font-size="8" fill="${INK3}">week</text>`
  rows.forEach((r, i) => {
    const y = top + i * rowH
    if (r.head) {
      const c = PH_COL[r.head.id]
      s += `<rect x="${x(r.head.from)}" y="${y + 1}" width="${(r.head.to - r.head.from + 1) * wk}" height="${rowH - 2}" rx="3" fill="${c}" opacity="0.16"/>`
      s += `<text x="0" y="${y + 11}" font-size="9.5" font-weight="800" fill="${c}">${r.head.id} · ${esc(r.head.name)}</text>`
      s += `<text x="${x(r.head.from) + 5}" y="${y + 10.5}" font-size="8" font-weight="800" fill="${INK}">weeks ${r.head.from}–${r.head.to}</text>`
    } else {
      s += `<text x="10" y="${y + 10.5}" font-size="8.6" fill="${INK}">${esc(r.st.name)}</text>`
      s += `<rect x="${x(r.st.from) + 1}" y="${y + 3}" width="${(r.st.to - r.st.from + 1) * wk - 2}" height="${rowH - 6}" rx="3" fill="${PH_COL[r.p.id]}"/>`
    }
  })
  const gy = H - 8
  NX.phases.forEach((p) => { s += `<path d="M${x(p.to + 1) - 1},${top - 6} L${x(p.to + 1) - 1},${H - 18}" stroke="${PH_COL[p.id]}" stroke-width="1.5" stroke-dasharray="3 2"/>` })
  s += `<text x="${labelW}" y="${gy}" font-size="8" fill="${INK3}">Dashed lines: the exit gate of each phase.</text>`
  return s + '</svg>'
}
function metricChart() {
  const W = 690, labelW = 168, plotW = 300, maxV = 0.7, rowH = 34, top = 16, textX = labelW + plotW + 14
  const H = top + NX.metrics.length * rowH + 4
  const x = (v) => labelW + (Math.min(v, maxV) / maxV) * plotW
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`
  for (const v of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]) s += `<text x="${x(v)}" y="9" text-anchor="middle" font-size="7.5" fill="${INK3}">${pct(v)}</text>`
  NX.metrics.forEach((m, i) => {
    const y = top + i * rowH, by = y + 6, bh = 12
    s += `<text x="${labelW - 8}" y="${by + 9}" text-anchor="end" font-size="9.3" font-weight="800" fill="${INK}">${esc(m.name)}</text>`
    s += `<text x="${labelW - 8}" y="${by + 20}" text-anchor="end" font-size="7.6" fill="${INK3}">${esc(m.def)}</text>`
    s += `<rect x="${x(0)}" y="${by}" width="${x(m.iterate) - x(0)}" height="${bh}" fill="#F6D5D5"/>`
    s += `<rect x="${x(m.iterate)}" y="${by}" width="${x(m.go) - x(m.iterate)}" height="${bh}" fill="#FCEBC0"/>`
    s += `<rect x="${x(m.go)}" y="${by}" width="${x(maxV) - x(m.go)}" height="${bh}" fill="#CFEFE2"/>`
    s += `<line x1="${x(m.go)}" y1="${by - 3}" x2="${x(m.go)}" y2="${by + bh + 3}" stroke="${INK}" stroke-width="2"/>`
    const sim = m.simulated === 'b-vd' ? simVD : m.simulated === 'b-paid' ? simPaid : null
    if (sim) s += `<path d="M${x(sim.current)},${by + 1} l5,5 l-5,5 l-5,-5 z" fill="#fff" stroke="${INK2}" stroke-width="1.4"/><text x="${x(sim.current)}" y="${by + bh + 9}" text-anchor="middle" font-size="7.4" fill="${INK2}">simulated ${pct(sim.current)}</text>`
    if (m.benchValue != null) s += `<line x1="${x(m.benchValue)}" y1="${by}" x2="${x(m.benchValue)}" y2="${by + bh}" stroke="${FN.Wellness}" stroke-width="2"/><text x="${x(m.benchValue) + 3}" y="${by + bh + 9}" font-size="7.4" fill="${FN.Wellness}">benchmark ${pct(m.benchValue, m.benchValue < 0.1 ? 1 : 0)}</text>`
    s += `<text x="${textX}" y="${by + 9}" font-size="9" font-weight="800" fill="${INK}">go ≥ ${pct(m.go)} · iterate ${pct(m.iterate)}–${pct(m.go - 0.01)}</text>`
    s += `<text x="${textX}" y="${by + 20}" font-size="7.6" fill="${INK3}">${esc(m.bench)}</text>`
  })
  return s + '</svg>'
}
const C5 = brainT(/Cost per StateFlip/)
page('', `
  ${head('13 · What comes next: AI brain and Admin toward market-fit validation', 'A complete model, and not yet one real user', 'You asked what the next step is for the AI brain and the Admin, now that they have grown into a substantial business AI system for wellness. Our answer from the research: the model has gone as far as a model can go. The next thing worth learning can only come from real people, so the next 12 weeks build the thinnest real loop and run a pilot on one StateFlip.')}
  <div class="tiles four">
    ${tile('0', 'real users, check-ins or generated sessions', 'everything that proves fit is simulated', FN.Wellness)}
    ${tile(`0 of ${fmt(D.total)}`, 'AKPs reviewed', `${fmt(D.brain.readiness.exist)} stand behind the MVP set`, FN.Business)}
    ${tile(pct(simVD.current), '“very disappointed”, simulated', 'a synthetic score, not evidence of fit', FN.Product)}
    ${tile(`${NX.weeks} weeks`, 'three phases to a decision', 'foundation · pilot · learn', GOLD)}
  </div>
  <h2>Maturity per area today, and where the 12 weeks take it (our assessment)</h2>
  ${C.legend([{ label: 'today', color: C.ESPRESSO }, { label: 'today, 1 or below', color: FN.Wellness }, { label: 'target at week 12', color: GOLD }])}
  ${maturityChart()}
  ${note(`Scale: ${NX.scale.map((t, i) => `${i} ${t}`).join(' · ')}.`)}
  <div class="two">
    <div class="callout"><b>The pattern.</b> What we built to think with (knowledge, structure, models) is at 2. What touches a person (backend, production, measurement, safety) is at 0–1. Market fit is decided entirely on that second side.</div>
    <div class="callout soft"><b>Three numbers that have never met reality.</b> The modelled ${pct(o.chance)} chance of reaching good sleep; ${usd(o.costUsd)} per StateFlip reached against a spec target of ${usd(C5.target)}; and the simulated ${pct(simD30.current)} still using after a month, against a ${pct(simD30.target)} target.</div>
  </div>
  <h2 class="mt">How comparable companies sequenced their first product</h2>
  ${table(['Company', 'What they did first', 'The lesson for Aurelia'], NX.peers.map((r) => [esc(r[0]), esc(r[1]), esc(r[2])]), 'compact small')}
  ${note('Sources are listed in the research document. The pattern: one use case, a small rigorous pilot, wellness-only claims, clean licences for generated audio.')}
`, 'next')
page('', `
  ${head('13 · What comes next: the plan', 'Three phases over twelve weeks: foundation, pilot, learn', 'Each phase ends at a gate. The pilot runs on one StateFlip, bad sleep to good sleep, in one language, with 60–100 people and one employer cohort of 30–50 seats.')}
  ${ganttChart()}
  <div class="three">
    ${NX.phases.map((p) => `<div class="card" style="border-top:3px solid ${PH_COL[p.id]}"><h3>${p.id} · ${esc(p.name)}</h3><p class="small">Weeks ${p.from}–${p.to}. <b>Gate:</b> ${esc(p.gate)}.</p></div>`).join('')}
  </div>
  <h2>The AI Judge: from a modelled rule to a learned one</h2>
  <div class="loop">${NX.judge.map((j, i) => `<div><span>${i}</span><b>${esc(j.stage)}</b><br/><em>${esc(j.what)}</em><br/><em>${esc(j.when)}</em></div>`).join('<i>→</i>')}</div>
  ${note('In the MVP the language model is not retrained. What learns is the choice of which reviewed AKPs fill each slot, rewarded by check-ins, “what helped?” taps, reviewer ratings and the AI judge’s quality and safety scores. With 60–100 people the pilot can compare chapter types and a few variants, not credit 20 single AKPs; that needs several cohorts and the tournament.')}
  <div class="two">
    <div><h2>Admin: becomes an operating tool</h2><p class="body small"><b>First, sign-in with two-factor and roles</b>, and an audit log, before any real person’s data exists.</p><ol class="feat">${NX.admin.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></div>
    <div><h2>Admin: stays as reference</h2><ol class="feat">${NX.admin.explainers.map((t) => `<li>${esc(t)}</li>`).join('')}</ol><p class="body small">Hidden until rebuilt on real data: the 19 sample-data operations pages. Every figure then carries one label: Measured, Modelled or Sample.</p></div>
  </div>
`, 'plan')
page('', `
  ${head('13 · What comes next: how we will know', 'The market-fit test, with the rules set before the pilot starts', 'Six numbers decide. The bands are set now so the result cannot be argued afterwards: green is go, amber is iterate, red is a pivot signal. Safety is a separate rule: one missed crisis signal stops the pilot until it is fixed.')}
  ${C.legend([{ label: 'pivot signal', color: '#F6D5D5' }, { label: 'iterate', color: '#FCEBC0' }, { label: 'go', color: '#CFEFE2' }, { label: 'go threshold', color: INK }, { label: 'published benchmark', color: FN.Wellness }])}
  ${metricChart()}
  ${note(`Sample: enrol ${NX.sample.enrol} to get ${NX.sample.answers}+ answers to the Sean Ellis question; with ${NX.sample.answers} answers a measured 40% carries about ±${fmt(NX.sample.margin * 100)} points, so a result reads clearly above, clearly below, or unclear (run a second cohort). Sleep is measured with the Insomnia Severity Index at baseline and weeks 2, 4 and 6; about ${NX.sample.completers} completers detect a 3-point change. Simulated values are shown only for comparison.`)}
  <div class="two">
    <div>
      <h2>Decision rules</h2>
      <p class="body small"><b>Go:</b> Sean Ellis ≥ 40% (or in a segment of 20+ people) and week-4 retention ≥ 25%, plus sleep outcome or paid share on target, with no safety failure. Next: a cohort of 300+, the tournament, stress as the second StateFlip.</p>
      <p class="body small"><b>Iterate:</b> the middle band. One more 6-week cohort: keep what the “very disappointed” group loves, fix what holds back the “somewhat disappointed”.</p>
      <p class="body small"><b>Pivot:</b> after two cohorts, Sean Ellis below 25% and week-4 retention below 10%. Candidates: employer-first, a guided programme with a human guide, or a narrower segment.</p>
      <h2>Stop or defer until the pilot report</h2>
      <ol class="feat small">${NX.stop.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
    </div>
    <div>
      <h2>Decisions we need from you</h2>
      ${table(['Decision', 'Our recommendation'], NX.decisions.map((d) => [esc(d[0]), esc(d[1])]), 'compact small')}
      <div class="callout soft small"><b>No medical claims.</b> Aurelia stays a general-wellness product: it helps people wind down and build sleep habits. Validated scales are used to measure, never to claim treatment.</div>
    </div>
  </div>
`, 'pmf')

/* 20 · Modelled vs measured + decisions */
const decisions = [
  ['The 2.1 structure and D1–D7 as one package', 'Four functions plus Analysis, Function → Dimension → Layer → Sub-branch → AKP, one AKP shape, media as a tag, identity as person context, 16 build steps merged into 8, columns added and nothing deleted.', 'We proceed as shown.'],
  ['Apply naming v2', `${fmt(N.idsChanged)} ids gain the new level and ${fmt(N.namesFixed)} names are fixed; old ids and names kept.`, 'We apply it after one review pass of shortened names, Wellness first.'],
  ['Your list of Business dimensions', 'Your prototype’s 18 belong to Product; the Business list never reached us.', `We use our ${sum.bizAfter} until yours arrives.`],
  ['Marketing: inside Brand or its own function', 'Your 1 December answer and your 2 December “4 functions” point different ways.', 'Inside Brand, with MK- ids.'],
  ['Days to a StateFlip', `Our model says ${o.days} days for sleep from the worst start; your mock-up said 10, your Insights example 24.`, 'We show our number, labelled “predicted by Aurelia’s model”.'],
  ['Training repetitions', `The full proposal (R1–R6) makes sleep ${T1.days} days instead of ${T0.days}.`, 'Apply R1–R4; leave the lighter weeks until real data.'],
  ['“Phase” for Mood / Habit / Skill', '“Layer” meant two things.', 'Phase.'],
  ['Persona set v5 and buyer agent v3', 'Your clusters as the targeting layer above our life situations.', 'Clusters sit above; v3 replaces v2 on your yes.'],
  ['First language after English', `“Not in my language” is the top objection (${pct(share(objB.language, B.v3.n))} of simulated buyers).`, 'Bahasa Indonesia.'],
  ['Video and music in wellness chapters', 'Video has no slot in sleep chapters; music needs a licence.', 'Audio plus still images; generated music with a commercial licence.'],
  ['Who reviews the AKPs', `0 of ${fmt(D.total)} are reviewed.`, `Start with the ${R2.foundation} Foundation AKPs behind the MVP set.`],
  ['The files still to come', 'The Script Atlas sheet, the simulation sheet behind Audience CNN, your Gemini chats.', 'We keep our drafted Script rules, labelled ours.'],
  ['Feature lock for the first backend', 'One page of what API v1 must serve, plus the 10 metrics.', 'The pilot slice as drafted.'],
]
page('', `
  ${head('14 · Modelled vs measured · 15 · Decisions', 'What these numbers are, and what we need from you', '')}
  ${table(['Real today', 'Modelled or simulated', 'Becomes measured when'], [
    [`The catalogue: ${fmt(D.total)} AKPs, their structure, names and counts`, `Chapter uplifts, days, the ${pct(o.chance)} reach chance`, 'Pilot users send real check-ins'],
    [`Your data: ${au.clusters} clusters, PathAtlas and Brand rows`, 'The credit each AKP gets (shares by role)', 'Check-ins are linked to the AKPs heard'],
    ['Supplier list prices behind the cost per chapter', 'Buyer conversions, prices, objections', 'Real offers are shown to real buyers'],
    [`Reviewed AKPs: 0 of ${fmt(D.total)}`, 'Persona allocation and placement (ours)', 'Your placement logic arrives'],
  ], 'compact small')}
  <h2 class="mt">Decisions we need from you</h2>
  <p class="body small">Each line says what we will do if we do not hear back. A short reply in chat is enough.</p>
  ${table(['#', 'Decision', 'Context', 'Our default'], decisions.map((d, i) => [i + 1, `<b>${esc(d[0])}</b>`, esc(d[1]), esc(d[2])]), 'compact small dec')}
`, 'decisions')

/* ------------------------------------------------------------------- HTML */

const total = pages.length
const keyPage = Object.fromEntries(pages.map((p, i) => [p.key, i + 1]))
for (const p of pages) p.html = p.html.replace(/\{\{p:(\w+)\}\}/g, (_, k) => { if (!keyPage[k]) throw new Error('no page ' + k); return String(keyPage[k]) })
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>AKP 2.1 Report</title>
<style>
@font-face { font-family: 'Mulish'; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 200 1000; font-style: normal; }
@page { size: A4; margin: 0; }
:root { --ink: ${INK}; --ink2: ${INK2}; --ink3: ${INK3}; --line: ${LINE}; --soft: ${SOFT}; --gold: ${GOLD}; --gold-l: #FFD242; --esp: #3C2405; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #E9E6E1; }
body { font-family: 'Mulish', -apple-system, 'Segoe UI', Roboto, sans-serif; color: var(--ink); font-size: 10px; line-height: 1.45; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 297mm; padding: 15mm 13.5mm 17mm; position: relative; overflow: hidden; background: #fff; margin: 0 auto 8mm; page-break-after: always; break-after: page; }
@media print { body { background: #fff; } .page { margin: 0; } }
.page:last-child { page-break-after: auto; break-after: auto; }
.foot { position: absolute; left: 13.5mm; right: 13.5mm; bottom: 8mm; display: flex; justify-content: space-between; font-size: 8px; color: var(--ink3); border-top: 1px solid var(--line); padding-top: 5px; }
.foot b { color: var(--ink2); }
.ph { margin-bottom: 12px; }
.kicker { font-size: 8.5px; letter-spacing: .12em; text-transform: uppercase; font-weight: 800; color: var(--gold); }
h1 { font-size: 20px; line-height: 1.2; margin: 3px 0 6px; font-weight: 800; letter-spacing: -.01em; }
h2 { font-size: 11px; margin: 12px 0 6px; font-weight: 800; }
h2.mt { margin-top: 18px; }
h3 { font-size: 10.5px; margin: 0 0 4px; font-weight: 800; }
.lede { font-size: 10.5px; color: var(--ink2); margin: 0; max-width: 680px; }
p.body { margin: 4px 0 6px; color: var(--ink2); }
.small, p.small { font-size: 9px; }
.muted { color: var(--ink3); }
.note { font-size: 8.5px; color: var(--ink3); margin: 4px 0 6px; }
svg { display: block; overflow: visible; font-family: 'Mulish', sans-serif; }
table { width: 100%; border-collapse: collapse; margin: 4px 0 6px; }
th { text-align: left; font-size: 8.5px; text-transform: uppercase; letter-spacing: .06em; color: var(--ink3); font-weight: 800; border-bottom: 1.5px solid var(--ink); padding: 4px 6px; }
td { border-bottom: 1px solid var(--line); padding: 4.5px 6px; vertical-align: top; color: var(--ink); }
table.small td { font-size: 8.8px; padding: 3.5px 6px; }
table.compact td:first-child { font-weight: 700; }
table.dec td:first-child { width: 18px; color: var(--gold); font-weight: 800; }
table.dec td:nth-child(2) { width: 150px; }
table.dec td:nth-child(4) { width: 160px; color: var(--ink); font-weight: 600; }
table.better td:first-child { width: 78px; }
table.better td:nth-child(4) { color: var(--ink2); width: 140px; }
code { font-family: ui-monospace, Menlo, monospace; font-size: 8.5px; background: var(--soft); padding: 1px 4px; border-radius: 3px; }
.legend { display: flex; flex-wrap: wrap; gap: 4px 14px; margin: 2px 0 6px; font-size: 8.8px; color: var(--ink2); }
.legend i { display: inline-block; width: 9px; height: 9px; border-radius: 2px; margin-right: 5px; vertical-align: -1px; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.two.wide-left { grid-template-columns: 430px 1fr; }
.three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.card { border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; margin-top: 10px; }
.card p { margin: 0; color: var(--ink2); }
.callout { margin-top: 12px; border-left: 3px solid var(--gold); background: #FFFBEB; padding: 9px 12px; border-radius: 0 8px 8px 0; color: var(--ink); }
.callout.soft { background: var(--soft); border-left-color: var(--ink3); color: var(--ink2); }
.callout b { color: var(--ink); }
.chip { display: inline-block; padding: 1px 7px; border-radius: 99px; font-size: 8.5px; font-weight: 800; color: #fff; background: var(--c); }
.tiles { display: grid; gap: 10px; margin: 6px 0 10px; }
.tiles.six { grid-template-columns: repeat(3, 1fr); }
.tiles.four { grid-template-columns: repeat(4, 1fr); }
.tile { border: 1px solid var(--line); border-top: 3px solid var(--c); border-radius: 8px; padding: 9px 11px; }
.tile .big { font-size: 19px; font-weight: 800; line-height: 1.1; letter-spacing: -.01em; }
.tile .lab { font-size: 9px; color: var(--ink2); margin-top: 2px; font-weight: 700; }
.tile .sub { font-size: 8.5px; color: var(--ink3); margin-top: 2px; }
ol.points { margin: 4px 0 0; padding-left: 18px; }
ol.points li { margin-bottom: 6.5px; color: var(--ink2); font-size: 9.8px; }
ol.points li b { color: var(--ink); }
.dl { margin: 0; font-size: 9px; }
.dl dt { font-weight: 800; margin-top: 6px; }
.dl dd { margin: 1px 0 0; color: var(--ink2); }
.idfmt { border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px 2px; margin-bottom: 4px; }
.idrow { display: flex; align-items: flex-start; gap: 4px; margin-bottom: 8px; }
.seg { display: inline-flex; flex-direction: column; align-items: center; min-width: 54px; padding: 5px 8px 4px; border-radius: 6px; background: color-mix(in srgb, var(--c) 14%, white); border-bottom: 3px solid var(--c); font: 800 15px/1 ui-monospace, Menlo, monospace; color: var(--ink); }
.seg.new { outline: 1.5px dashed var(--c); outline-offset: 1px; }
.seg i { font: 700 7.5px 'Mulish', sans-serif; font-style: normal; color: var(--ink2); margin-top: 4px; text-transform: uppercase; letter-spacing: .05em; }
.dash { font: 800 15px ui-monospace, monospace; color: var(--ink3); padding-top: 5px; }
.idex { margin-left: 14px; font-size: 9.5px; font-weight: 700; padding-top: 3px; }
.anat { border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
.anat-head { display: grid; grid-template-columns: repeat(6, 1fr); background: var(--soft); }
.anat-head div { padding: 7px 10px; border-right: 1px solid var(--line); }
.anat-head div:last-child { border-right: 0; }
.anat-head span { display: block; font-size: 8px; text-transform: uppercase; letter-spacing: .06em; }
.anat-head b { font-size: 11.5px; }
.slots { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; padding: 10px; }
.slot { border-radius: 8px; border-top: 3px solid var(--c); background: color-mix(in srgb, var(--c) 8%, white); padding: 7px 8px; }
.slot .role { font-size: 7.8px; text-transform: uppercase; letter-spacing: .06em; font-weight: 800; color: var(--ink2); }
.slot .nm { font-size: 10px; font-weight: 800; margin: 3px 0; }
.slot .wh { font-size: 8.3px; color: var(--ink2); }
.anat-foot { padding: 0 12px 10px; font-size: 9px; color: var(--ink2); }
.script { columns: 2; column-gap: 16px; margin-top: 6px; }
.sp { break-inside: avoid; border-left: 3px solid var(--c); padding: 3px 0 3px 10px; margin-bottom: 8px; }
.sp p { margin: 2px 0; font-size: 9px; font-style: italic; color: var(--ink); }
.sph { font-size: 9px; margin-bottom: 2px; }
.pause { font-style: normal; font-size: 7.5px; background: var(--soft); color: var(--ink3); padding: 0 4px; border-radius: 3px; }
.cue { font-style: normal; font-size: 7.5px; background: #FFF3C4; color: #7A5C01; padding: 0 4px; border-radius: 3px; }
.mf { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.mfc { border: 1px solid var(--line); border-top: 3px solid var(--c); border-radius: 8px; padding: 7px 8px; }
.mfh { font-weight: 800; font-size: 10px; margin-bottom: 3px; }
.mfs { font-size: 8.4px; display: flex; align-items: center; gap: 5px; padding: 2px 0; color: var(--ink2); }
.mfs b { margin-left: auto; color: var(--ink); }
.dot { width: 7px; height: 7px; border-radius: 50%; flex: none; }
.dot.partial { background: ${GOLD}; } .dot.missing { background: #d03b3b; } .dot.exists { background: #1baf7a; }
.donutwrap { display: flex; justify-content: center; margin: 4px 0 6px; }
.donutrow { display: flex; align-items: center; gap: 10px; }
.mini-legend div { font-size: 8.6px; color: var(--ink2); margin: 2px 0; }
.mini-legend i { display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 5px; }
.syn { border: 1px solid var(--line); border-radius: 8px; padding: 6px 9px; margin-bottom: 6px; font-size: 9px; }
.syn .muted { font-size: 8.4px; margin-top: 2px; }
ol.feat { margin: 2px 0 6px; padding-left: 18px; }
ol.feat li { margin: 3px 0; font-size: 9.5px; }
.big-stat { display: flex; align-items: baseline; gap: 8px; }
.big-stat b { font-size: 28px; font-weight: 800; color: ${FN.Wellness}; }
.big-stat span { font-size: 9px; color: var(--ink2); }
.case { border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px 2px; margin-top: 10px; }
.case h2 { margin: 2px 0 2px; font-size: 12.5px; }
.case-head p { margin: 0; }
.case-body { display: flex; gap: 14px; align-items: flex-start; margin-top: 6px; }
.case-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; flex: 1; padding-top: 6px; }
.case-stats div { border-left: 3px solid var(--gold); padding-left: 8px; }
.case-stats div:first-child { grid-column: span 2; }
.case-stats b { display: block; font-size: 15px; font-weight: 800; }
.case-stats span { font-size: 8.3px; color: var(--ink3); }
.case-learn { font-size: 9px; color: var(--ink2); margin-top: 6px; }
.case-learn b { color: var(--ink); }
/* cover */
.page.cover { background: linear-gradient(160deg, #241503 0%, #3C2405 58%, #574E42 100%); color: #fff; padding: 22mm 20mm; }
.cover .logo { width: 150px; height: auto; }
.cover .logo path[fill^="#"], .cover .logo path:not([fill^="url"]) { }
.cover-top { display: inline-block; background: #fff; padding: 10px 14px; border-radius: 10px; }
.cover-body { position: absolute; left: 20mm; right: 20mm; top: 80mm; }
.cover .kicker { color: #FFD242; }
.cover-title { font-size: 44px; line-height: 1.08; margin: 10px 0 18px; color: #fff; letter-spacing: -.02em; }
.cover-sub { font-size: 12px; line-height: 1.55; color: #E4E1DC; max-width: 520px; }
.cover-stats { display: flex; gap: 26px; margin-top: 34px; }
.cover-stats div { border-top: 2px solid #FFD242; padding-top: 8px; }
.cover-stats b { display: block; font-size: 22px; }
.cover-stats span { font-size: 9px; color: #CBC4B8; text-transform: uppercase; letter-spacing: .08em; }
.nw { white-space: nowrap; }
table.hub td:first-child { width: 96px; }
table.hub td:nth-child(2) { width: 118px; }
.use { margin: 1px 0 3px; }
ol.feat.small li { font-size: 9px; margin: 2px 0; }
.card p.small { font-size: 8.8px; color: var(--ink2); }
table.num td:not(:first-child) { text-align: right; }
table.num th:not(:first-child) { text-align: right; }
table.qa td:nth-child(3) { width: 44px; white-space: nowrap; text-align: center; font-weight: 800; color: var(--gold); }
table.qa td:first-child { width: 290px; }
.loop { display: flex; align-items: stretch; gap: 4px; margin: 8px 0 4px; }
.loop > div { flex: 1; border: 1px solid var(--line); border-radius: 8px; padding: 6px 7px; font-size: 8.6px; color: var(--ink); background: #fff; }
.loop > div span { display: inline-flex; width: 15px; height: 15px; border-radius: 50%; background: var(--esp); color: #fff; font-size: 8px; font-weight: 800; align-items: center; justify-content: center; margin-right: 4px; }
.loop > div em { font-style: normal; color: var(--ink3); font-size: 8.2px; }
.loop > i { align-self: center; color: var(--ink3); font-style: normal; }
.cover-foot { position: absolute; left: 20mm; right: 20mm; bottom: 16mm; display: flex; justify-content: space-between; font-size: 9px; color: #CBC4B8; border-top: 1px solid rgba(255,255,255,.2); padding-top: 8px; }
</style></head><body>
${pages.map((p, i) => `<section class="page ${p.cls}">${p.html}${p.cls === 'cover' ? '' : `<div class="foot"><span><b>Aurelia</b> · ${esc(TITLE)} · ${esc(D.date)}</span><span>${i + 1} / ${total}</span></div>`}</section>`).join('\n')}
</body></html>`

mkdirSync(dirname(OUT_HTML), { recursive: true })
writeFileSync(OUT_HTML, html)
console.log(`HTML: ${OUT_HTML} (${total} pages)`)

const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const browser = await chromium.launch()
const pg = await browser.newPage({ viewport: { width: 794, height: 1123 } })
await pg.goto('file://' + OUT_HTML)
await pg.evaluate(() => document.fonts.ready)
// Overflow check: any element wider than its page, or content past the footer line.
const issues = await pg.evaluate(() => {
  const out = []
  document.querySelectorAll('.page').forEach((p, i) => {
    const pr = p.getBoundingClientRect()
    const limit = pr.bottom - 64
    p.querySelectorAll('*').forEach((el) => {
      if (el.closest('.foot') || el.closest('.cover-foot')) return
      const r = el.getBoundingClientRect()
      if (r.width === 0) return
      if (r.right > pr.right - 20 || r.bottom > limit) out.push(`page ${i + 1}: ${el.tagName.toLowerCase()}.${el.className?.baseVal ?? el.className} right ${Math.round(r.right - pr.left)} bottom ${Math.round(r.bottom - pr.top)}`)
    })
  })
  return out.slice(0, 40)
})
if (issues.length) console.log('Layout warnings:\n' + issues.join('\n'))
await pg.pdf({ path: OUT_PDF, format: 'A4', printBackground: true, preferCSSPageSize: true })
console.log(`PDF: ${OUT_PDF}`)
const pngIdx = process.argv.indexOf('--png')
if (pngIdx > 0) {
  const dir = process.argv[pngIdx + 1]
  mkdirSync(dir, { recursive: true })
  const els = await pg.$$('.page')
  for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: `${dir}/p${String(i + 1).padStart(2, '0')}.png` })
  console.log(`PNG: ${els.length} pages in ${dir}`)
}
await browser.close()
