// Writes each persona's mapped parameters into persona-psychology.json (`params`: the engine numbers as written, the
// registered mapping's deltas and results, the derived composer and timing parameters), so the board reads them without
// recomputing. Run after editing a trait, a profile or a coefficient:
//   node docs/simulation/board/series-b/lib/world/persona-psychology-params.mjs [--check]
// library.test.ts fails when the file is stale.
import { readFileSync, writeFileSync } from 'node:fs'
import { PERSONAS } from '../../../v4/personas.mjs'
import { paramsOf, psychCoverage } from './persona-psychology.mjs'

const file = new URL('./persona-psychology.json', import.meta.url)
const before = readFileSync(file, 'utf8')
const J = JSON.parse(before)
for (const P of PERSONAS) {
  const r = paramsOf(P.id, P)
  J.people[P.id].params = { written: { talk: P.talk, tap: P.tap, maxMin: P.maxMin }, delta: r.delta, mapped: r.applied, derived: r.derived }
}
J.coverage = psychCoverage()
const after = JSON.stringify(J, null, 2) + '\n'
if (process.argv.includes('--check')) { console.log(after === before ? 'check: persona-psychology.json is current' : 'check: STALE'); process.exit(after === before ? 0 : 1) }
writeFileSync(file, after)
console.log('persona-psychology.json: params written')
