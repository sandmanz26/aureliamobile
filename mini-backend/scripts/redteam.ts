// npm run mb:redteam — run the red-team pack (src/security/redteam.ts) outside vitest, print a table and write
// security/redteam-results.json (attack, expectation, pass, evidence) for the report. Exits 1 if a case fails.
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runRedTeam } from '../src/security/redteam.ts'

const here = dirname(fileURLToPath(import.meta.url))
const results = await runRedTeam()
const pack = results.filter((r) => !r.knownGap)
const gaps = results.filter((r) => r.knownGap)
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.id.padEnd(6)} ${r.knownGap ? '[known gap] ' : ''}${r.attack.slice(0, 90)}\n        ${r.evidence.slice(0, 160)}`)
const summary = { pack: { total: pack.length, passed: pack.filter((r) => r.pass).length }, knownGaps: { total: gaps.length, stillOpen: gaps.filter((r) => r.pass).length } }
console.log(`\nRed-team pack: ${summary.pack.passed}/${summary.pack.total} passed. Known gaps still open: ${summary.knownGaps.stillOpen}/${summary.knownGaps.total}.`)
writeFileSync(resolve(here, '../security/redteam-results.json'), JSON.stringify({ summary, results }, null, 2) + '\n')
process.exit(summary.pack.passed === summary.pack.total ? 0 : 1)
