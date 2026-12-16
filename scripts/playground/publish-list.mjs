// Prints the `files` argument for the Artifact tool's publish of the playground
// (U288): every file of dist-playground under app/, plus state.json the first time.
//   node scripts/playground/publish-list.mjs [previous-list.json] > list.json
// With the previous publish's list, the paths that are gone are added as null
// (removals). One publish takes at most 255 entries: send additions first, then
// the removals in a second publish (see publish-notes.md).
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]))
const now = walk('dist-playground').map((p) => 'app/' + p.slice('dist-playground/'.length)).sort()
const prevFile = process.argv[2]
const prev = prevFile && existsSync(prevFile) ? Object.keys(JSON.parse(readFileSync(prevFile, 'utf8'))) : []
const out = Object.fromEntries(now.map((p) => [p, p]))
for (const p of prev) if (p.startsWith('app/') && !(p in out)) out[p] = null
console.log(JSON.stringify(out, null, 1))
console.error(`${now.length} files, ${Object.values(out).filter((v) => v === null).length} removals`)
