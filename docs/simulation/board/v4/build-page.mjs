// Builds the board: reads sim.json, computes the iteration summary and findings from it, writes
// aurelia-simulation-data.js (window.SIM = …) and copies page.html to the output folder.
//   node docs/simulation/board/v4/build-page.mjs [outDir]   (default: this folder's build/)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(process.argv[2] ?? resolve(here, 'build'))
const S = JSON.parse(readFileSync(resolve(here, 'sim.json'), 'utf8'))
const P = S.personas
const isAsk = (e) => e.reply && e.reply.kind !== 'n/a'
const ok = (e) => e.reply.kind !== 'none'
const tally = (f) => { const t = {}; for (const p of P) for (const c of p.chapters) for (const e of c.log) if (isAsk(e)) { const k = f(e, c); (t[k] ??= [0, 0])[1]++; if (ok(e)) t[k][0]++ } return t }
const byUi = tally((e) => e.ui), byStage = tally((e, c) => c.brain.layer)
const totals = { flip: 0, going: 0, drop: 0, care: 0 }
for (const p of P) totals[p.end.outcome]++
const pct = ([a, b]) => Math.round((100 * a) / b)

// Findings, each computed from the data and citing persona + chapter.
const F = []
const firstTyped = P.filter((p) => { const c = p.chapters[0]; const t = c.log.find((e) => e.ui === 'typed'); return p.end.outcome === 'drop' && p.end.ch === 1 && t && !ok(t) })
const typedZero = P.filter((p) => { const t = p.chapters.flatMap((c) => c.log.filter((e) => e.ui === 'typed')); return t.length && t.every((e) => !ok(e)) })
F.push({ title: `Typed questions are answered ${pct(byUi.typed)}% of the time; chips ${pct(byUi.chips)}%, rating cards ${pct(byUi.rating)}%.`,
  body: `${firstTyped.map((p) => `${p.name} (ch 1)`).join(' and ')} left the typed opening question (action 001) unanswered, which lowered the play chance by 0.10 under the play rule, and then missed three days in a row: journey over at chapter 1. ${typedZero.map((p) => p.name).join(', ')} never answered a typed question. This follows from the talk and tap numbers we set, so the size is an assumption; what the run shows is where it bites: the very first action.`,
  cites: [...firstTyped.map((p) => [p.id, 1]), ...typedZero.filter((p) => !firstTyped.includes(p)).map((p) => [p.id, p.chapters.find((c) => c.log.some((e) => e.ui === 'typed')).n])] })
const fall = P.filter((p) => p.end.outcome === 'care' && /falling/.test(p.end.rule))
F.push({ title: `The AI brain's own referral rule sent ${fall.length} journeys to care on after-scores alone, though most of their chapters still lifted mood.`,
  body: `${fall.map((p) => `${p.name} (ch ${p.end.ch}: ${p.end.rule.replace(/.*\((.*)\)/, '$1')})`).join('; ')}. steer() (src/admin/data/checkInSteer.ts) refers when the after-chapter mood falls three check-ins running, without looking at the before score or the trend. ${fall.map((p) => { const ci = p.chapters.filter((c) => c.log.some((e) => e.checkin)).slice(-3).map((c) => c.log.find((e) => e.checkin).checkin); return `${p.name}'s last three chapters each went ${ci.map((x) => `${x.before}→${x.after}`).join(', ')}` }).join('; ')}. The check-in scores are simulated; the rule is real. This is a safety rule, so it goes to the clinical lead, not into the iteration playbook.`,
  cites: fall.map((p) => [p.id, p.end.ch]) })
const rem = P.map((p) => ({ p, n: p.chapters.filter((c) => c.play.attempts.length > 1).length, chs: p.chapters.filter((c) => c.play.attempts.length > 1).map((c) => c.n) })).filter((x) => x.n).sort((a, b) => b.n - a.n)
const siti = P.find((p) => p.id === 'siti')
F.push({ title: `Reminders carried ${rem.reduce((s, x) => s + x.n, 0)} chapters that would otherwise have been missed; one fixed reminder time ended a journey.`,
  body: `${rem.slice(0, 3).map((x) => `${x.p.name} needed a reminder on ${x.n} chapters (${x.chs.join(', ')})`).join('; ')}. Siti's reminders land at 21:00, her kids' bedtime (−0.10): she needed them on chapters ${siti.chapters.filter((c) => c.play.attempts.length > 1).map((c) => c.n).join(', ')} and dropped at chapter ${siti.end.ch}. The action list has no action for a missed chapter; the Reminder agent fills that gap.`,
  cites: [[siti.id, siti.end.ch], ...rem.slice(0, 3).map((x) => [x.p.id, x.chs[0]])] })
const change = { title: 'Iteration 2, one change: the typed question in slot 1 becomes chips with an optional “say more” field.', body: 'Applies to actions 001, 011, 072 and 082 (the four typed asks), on every chapter they map to. The business owner wants people to express themselves; this keeps the field but no longer makes the chapter wait on it. Everything else (personas, traits, seeds, the brain plan, steer) stays the same, so the difference in the next run is caused by this change. The referral finding is raised to the clinical lead separately.' }
const S2 = { ...S, summary: { totals, byUi, byStage, findings: F, change, covered: S.coverage.filter((c) => Object.values(c.planned).every((x) => x.length)).length, reached: S.coverage.filter((c) => c.reached.length).length } }
mkdirSync(outDir, { recursive: true })
writeFileSync(resolve(outDir, 'aurelia-simulation-data.js'), 'window.SIM=' + JSON.stringify(S2) + ';\n')
copyFileSync(resolve(here, 'page.html'), resolve(outDir, 'aurelia-simulation-board.html'))
console.log('built', outDir, F.map((f) => f.title))
