// 9b (J466): the baseline arm = the 8th's virtual brain (EIGHTH_1), read from the committed 8th file at seed "iter1",
// the same personas, seeds and days the AI arm uses. Maya: chapters 1–8 (days 1–14); Hana: chapters 1–3 (days 1–6,
// she stops there in the 8th, so that is as far as the model goes). Noor is not in any engine run (fog.mjs is READY
// pieces only), so her brain arm is written from fog.mjs's own coach lines (see noor.mjs). Writes 9b/arm-brain.json.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { noorArm } from './noor.mjs'
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const d = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration8a1.json'), 'utf8'))
export const SPAN = { maya: 8, hana: 3 }
const personas = Object.entries(SPAN).map(([id, n]) => { const p = structuredClone(d.personas.find((x) => x.id === id)); p.chapters = p.chapters.slice(0, n); return p })
personas.push(noorArm('brain'))
writeFileSync(resolve(here, '9b/arm-brain.json'), JSON.stringify({ generated: '9b baseline: the 8th virtual brain (EIGHTH_1), seed iter1', personas }, null, 1) + '\n')
