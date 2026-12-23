// Persona set v2 (J469): writes one generated file per persona (the authored profile, everything derived, and the
// attribute rows the admin Personas page reads) and set.json (the list, coverage before → after, diversity, formulas).
//   node docs/simulation/personas/v2/build.mjs [--check]
// Never edit generated/ by hand: edit personas.mjs (or a formula in lib.mjs) and rebuild. personasV2.test.ts fails on drift.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  FORMULAS_V2, PERSONAS_V2, ROLES, TARGETS, attributesOf, coverageOf, derive, diversityOf, diversityRowsV1, diversityRowsV2,
  factsOf, factsV1, familyLabel, here,
} from './lib.mjs'

const out = resolve(here, 'generated')
const files = {}
for (const p of PERSONAS_V2) {
  const d = derive(p)
  const { attributes, ...naturalUse } = d.naturalUse
  files[`${p.id}.json`] = {
    id: p.id, set: 'v2', request: 'J469', assumption: 'A-v2', status: 'prepared, not run: read by no iteration yet (9c will)',
    labels: { need: familyLabel(p.need.family), stated: familyLabel(p.need.stated), secondary: p.need.secondary.map(familyLabel) },
    persona: p,
    derived: { written: d.written, psych: d.psych, dials: d.dials, engagement: d.engagement, naturalUse },
    attributes: attributesOf(p, d),
  }
}
const before = factsV1(), after = PERSONAS_V2.map(factsOf)
files['set.json'] = {
  id: 'personas-v2', request: 'J469', assumption: 'A-v2',
  note: 'Fictional test users for the simulation only. Set v1 (the 1st–8th runs and 9b) is unchanged; v2 is read from 9c on.',
  personas: PERSONAS_V2.map((p) => ({ id: p.id, name: p.name, age: p.age, gender: p.gender, v1: p.v1, need: familyLabel(p.need.family), stated: familyLabel(p.need.stated), roles: p.roles, place: p.place })),
  roles: ROLES,
  coverage: { before: coverageOf(before), after: coverageOf(after), targets: TARGETS },
  diversity: { before: diversityOf(diversityRowsV1()), after: diversityOf(diversityRowsV2()) },
  formulas: FORMULAS_V2,
}

const check = process.argv.includes('--check')
let stale = 0
if (!check) mkdirSync(out, { recursive: true })
for (const [name, obj] of Object.entries(files)) {
  const f = resolve(out, name)
  const text = JSON.stringify(obj, null, 2) + '\n'
  if (check) { if (!existsSync(f) || readFileSync(f, 'utf8') !== text) { stale++; console.log(`stale: ${name}`) } } else writeFileSync(f, text)
}
const extra = existsSync(out) ? readdirSync(out).filter((n) => n.endsWith('.json') && !files[n]) : []
if (check) {
  if (extra.length) console.log(`extra: ${extra.join(', ')}`)
  console.log(stale || extra.length ? `check: ${stale + extra.length} STALE` : `check: persona set v2 is current (${PERSONAS_V2.length} personas)`)
  process.exit(stale || extra.length ? 1 : 0)
}
console.log(`persona set v2: ${PERSONAS_V2.length} persona files and set.json written`)
