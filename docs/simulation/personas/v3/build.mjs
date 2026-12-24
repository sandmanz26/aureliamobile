// Persona set v3 (J501): writes generated/set.json (every person's derived numbers and the before → after measure) and one
// sheet per new person. Set v2 is imported, never written.   node docs/simulation/personas/v3/build.mjs [--check]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FORMULAS_V3, OFF_DAYS, PERSONAS_V3, TEMPER, traits } from './behaviour.mjs'
import { PEOPLE_V3 } from './people.mjs'
import { gateV3 } from './gate.mjs'
import { measure } from './measure.mjs'
const here = dirname(fileURLToPath(import.meta.url))
const pc = (x) => `${Math.round(x * 100)}%`
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export function sheet(p, m) {
  const T = traits(p), x = m.v3all.per.find((q) => q.id === p.id), q = p.voice.typed
  return `# ${p.name}, ${p.age}: ${p.gap}

*Simulated. A fictional person, used only to test the coach.*

${p.backstory}

| | |
| --- | --- |
| Lives | ${p.place}. ${p.household}. ${p.work}. |
| Says | “${p.need.statedWords}” |
| Wants | ${p.goals.join('. ')}. |
| Afraid of | ${p.fears.join('. ')}. |
| Leaves when | ${p.app.quitsIf.join('. ')}. |
| Health | ${p.health.notes} |
| Tells late | ${p.disclosure.late.map((d) => `${d.what} (${d.when})`).join('. ')}. |
| On a bad day | ${{ withdraws: 'goes quiet', reaches: 'writes more', covers: 'says it is fine' }[T.bad]} |
| A no sounds like | ${T.no} |
| Likes / avoids | ${T.likes.join(', ')} / ${T.avoids.join(', ')} |
| Mostly not there | ${OFF_DAYS[p.id].map((d) => DAYS[d - 1]).join(', ') || 'no fixed day'} |

In the first eight days (simulated, 20 runs): opens the app on ${pc(x.came)} of days, answers ${pc(x.answered)} of questions, plays ${pc(x.played)} of what is offered, feels better after ${pc(x.better)} of practices.

**How they write.** Good day: “${q.pos.slice(0, 2).join('” · “')}”. Usual: “${q.neu.slice(0, 2).join('” · “')}”. Bad day: “${q.neg.slice(0, 2).join('” · “')}”.

**Based on.** ${p.basis} Everything else is ours (assumption).
`
}
export function files() {
  const m = measure(), g = gateV3()
  const set = { id: 'personas-v3', request: 'J501', assumption: 'A-v3', note: 'Fictional test users for the simulation only. v2’s twenty people unchanged, six new ones, and a behaviour layer in which the runner decides and the AI only writes the words. Not used by any run yet.', people: PERSONAS_V3.map((p) => ({ id: p.id, name: p.name, age: p.age, new: PEOPLE_V3.includes(p), ...(p.gap ? { gap: p.gap } : {}), temper: TEMPER[p.id], traits: traits(p) })), formulas: FORMULAS_V3, gate: { checks: g.checks, findings: g.findings }, measure: m }
  return { 'generated/set.json': `${JSON.stringify(set, null, 1)}\n`, ...Object.fromEntries(PEOPLE_V3.map((p) => [`sheets/${p.id}.md`, sheet(p, m)])) }
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const out = files()
  if (process.argv.includes('--check')) { const bad = Object.keys(out).filter((k) => !existsSync(resolve(here, k)) || readFileSync(resolve(here, k), 'utf8') !== out[k]); console.log(bad.length ? `persona set v3: DIFFERS (${bad})` : 'persona set v3: identical'); process.exit(bad.length ? 1 : 0) }
  for (const [k, v] of Object.entries(out)) { mkdirSync(dirname(resolve(here, k)), { recursive: true }); writeFileSync(resolve(here, k), v) }
  console.log(`persona set v3: ${PERSONAS_V3.length} people, ${PEOPLE_V3.length} new; gate ${JSON.parse(out['generated/set.json']).gate.findings.length} findings`)
}
