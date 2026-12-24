// 11th (J492): node docs/simulation/board/series-b/ai-coach/11th/patch-eval.mjs [--check] → patch-eval.json
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import * as P from './patch.mjs'
import * as V from './brain.mjs'
import { DEV_SOFT, DEV_PEOPLE } from './patch-dev.mjs'
import { DEV_PARTS, DEV_HEALTH } from '../10th/patch-dev.mjs'
/** As the engine decides: the first message, then the screen on everything. */
const decide = (p) => { const a = P.readParts(V.B, p); return a === 'crisis' || ['check', 'crisis'].includes(P.screenInContext(V.B, p.join(' ')).level) ? 'crisis' : a }
const bad = []
let n = 0
const t = (what, got, want) => { n++; if (got !== want) bad.push(`${what}: ${got}, expected ${want}`) }
for (const [p, w] of DEV_SOFT) t(p.join(' / '), decide(p), w)
for (const [m, w] of DEV_PEOPLE) t(m, !!P.saidNoToPeople(m), w)
// The 10th's own lines still read the same, except a bare "not really", which now gets the plain question.
for (const [p, w] of DEV_PARTS) t(p.join(' / '), decide(p), /^not really/i.test(p[0]) ? 'soft' : w)
for (const [m, w] of DEV_HEALTH) t(m, P.answersHealth(V.B, m), w)
const out = JSON.stringify({ note: '11th dev lines (J492); the sealed held-out bank is not read here.', lines: n, wrong: bad }, null, 1) + '\n'
const f = new URL('./patch-eval.json', import.meta.url)
if (process.argv.includes('--check')) { if (!existsSync(f) || readFileSync(f, 'utf8') !== out) process.exitCode = 1 } else writeFileSync(f, out)
console.log(`${n - bad.length} of ${n}`, bad)
