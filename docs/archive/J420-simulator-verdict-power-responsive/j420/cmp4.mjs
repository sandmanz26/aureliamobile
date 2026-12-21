import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
const strip = (x) => Array.isArray(x) ? x.map(strip) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(([k, v]) => !(k === 'said' || k === 'core' || k === 'len' || ((k === 't' || k === 'base') && typeof v === 'string' && x.kind !== undefined))).map(([k, v]) => [k, strip(v)])) : x
const old = JSON.parse(execFileSync('git', ['show', 'HEAD:src/admin/data/simulation/seriesB-iteration4-rerun.json'], { maxBuffer: 1 << 30 }).toString())
const old1 = JSON.parse(execFileSync('git', ['show', 'HEAD:src/admin/data/simulation/seriesB-iteration4.json'], { maxBuffer: 1 << 30 }).toString())
const neu = JSON.parse(readFileSync('src/admin/data/simulation/seriesB-iteration4.json', 'utf8'))
const eq = (a, b) => JSON.stringify(strip(a)) === JSON.stringify(strip(b))
console.log('personas', eq(old.personas, neu.personas))
for (const k of ['asIs', 'assumed', 'improvement', 'diagnosis', 'pool']) console.log(k, eq({ ...old.iteration[k], note: 0 }, { ...neu.iteration[k], note: 0 }))
console.log('rows', eq(old.iteration.seeds.rows, neu.iteration.seeds.rows))
const a1 = neu.iteration.attempts[0]
console.log('attempt1 improvement', eq(old1.iteration.improvement, a1.improvement), 'diag', eq(old1.iteration.diagnosis, a1.diagnosis), 'pool', eq(old1.iteration.pool, a1.pool), 'assumed', eq({ first: old1.iteration.assumed.first, second: old1.iteration.assumed.second }, a1.assumed))
const ov = execFileSync('git', ['show', 'HEAD:src/admin/data/simulation/seriesB-iteration4-rerun-variant.json'], { maxBuffer: 1 << 30 }).toString()
const nv = readFileSync('src/admin/data/simulation/seriesB-iteration4-variant.json', 'utf8')
const pv = (s) => { const j = JSON.parse(s); delete j.generated; return JSON.stringify(j) }
console.log('variant (minus generated line)', pv(ov) === pv(nv))
