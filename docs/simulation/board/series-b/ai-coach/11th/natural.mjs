// 11th (J492): natural-use parameters for all twenty people of persona set v2, written by J456–J461's own formulas
// (app-explore/natural-use.mjs naturalUseFileOf, not edited) from each person's card: age, Big Five, AI trust, texting
// fingerprint, routine. Assumption A-use, never measured on people and never tuned. The board's ten keep their own files.
//   node docs/simulation/board/series-b/ai-coach/11th/natural.mjs [--check]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { naturalUseFileOf } from '../../../../app-explore/natural-use.mjs'
import { policyOf, registerPerson } from '../../lib/app/policy.mjs'
import { PEOPLE, person } from './design.mjs'

const here = dirname(fileURLToPath(import.meta.url))
export const DIR = resolve(here, 'natural-use')
const NIGHT = new Set(['lina', 'marcus']) // work at night by their cards; their "evening" is a morning
export function useOf(id) {
  const p = person(id)
  const o = naturalUseFileOf(id, { age: p.age, psych: p.psych, fp: p.fp, routine: { ...p.routine, ...(NIGHT.has(id) ? { nightShift: true } : {}) } })
  return { ...o, request: 'J492', status: 'read by iteration 11th' }
}
/** The tap policy of one person, from the file (lib/app/policy.mjs FORMULAS). */
export function policy(id) {
  const p = person(id)
  registerPerson(id, { mbti: p.psych.mbti, bigFive: p.psych.bigFive, ai: { writesFirst: p.fp.init.rate, ...p.psych.ai } }, JSON.parse(readFileSync(resolve(DIR, `${id}.json`), 'utf8')))
  return policyOf(id)
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  mkdirSync(DIR, { recursive: true })
  let stale = 0
  for (const { id } of PEOPLE) {
    const f = resolve(DIR, `${id}.json`), j = JSON.stringify(useOf(id), null, 1) + '\n'
    if (process.argv.includes('--check')) { if (!existsSync(f) || readFileSync(f, 'utf8') !== j) stale++ } else writeFileSync(f, j)
  }
  console.log(process.argv.includes('--check') ? (stale ? `${stale} STALE` : 'natural-use current for twenty people') : 'written')
  process.exit(stale ? 1 : 0)
}
