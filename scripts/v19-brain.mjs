// Design v19 (J504): the app's copy of the brain's pack. The source is docs/simulation/board/series-b/graph/brain-v6/app-pack.json,
// written by brain-v6.mjs; this copies it to src/v19/brainPack.json so the app bundles it. Never edit the copy.
//   node scripts/v19-brain.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const src = readFileSync(resolve(root, 'docs/simulation/board/series-b/graph/brain-v6/app-pack.json'), 'utf8')
const out = resolve(root, 'src/v19/brainPack.json')
if (process.argv.includes('--check')) { if (readFileSync(out, 'utf8') !== src) { console.error('src/v19/brainPack.json is stale: run node scripts/v19-brain.mjs'); process.exit(1) } console.log('v19 pack: current') } else { writeFileSync(out, src); console.log(`v19 pack written (${src.length} bytes)`) }
