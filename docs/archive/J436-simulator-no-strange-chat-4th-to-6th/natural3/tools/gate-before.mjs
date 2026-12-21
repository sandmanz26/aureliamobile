// usage: node gate.mjs <repoRoot> <file...>  → N34–N47 (and every failing N) per file
import { readFileSync } from 'node:fs'
import { resolve, basename } from 'node:path'
const [root, ...files] = process.argv.slice(2)
const { createServer } = await import(resolve(root, 'node_modules/vite/dist/node/index.js'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
const ak = await server.ssrLoadModule('/src/admin/data/akps.ts')
await server.close()
const N = await import(resolve(root, 'docs/simulation/board/series-b/audit/naturalness-j436.mjs'))
const PB = await import(resolve(root, 'docs/simulation/board/series-b/audit/phrasebook.mjs'))
const CO = await import(resolve(root, 'docs/simulation/board/series-b/iteration1/coach.mjs'))
const h = { thread: sim.thread, withBuilds: tt.withBuilds, toItems: tt.toItems, clockAt: tt.clockAt, stampChapter: tl.stampChapter, routineOf: tl.routineOf }
const pb = JSON.parse(readFileSync(resolve(root, 'docs/simulation/board/series-b/audit/phrasebook.json'), 'utf8'))
const hn = { ...h, akpNames: [...new Set(ak.akps().map((a) => a.name))], phrasebook: pb, phrasebookExtract: (x) => PB.extract(x, { ...h, eventGist: CO.EVENT_GIST }) }
const verbose = process.env.V === '1'
for (const f of files) {
  const d = JSON.parse(readFileSync(f, 'utf8'))
  const r = N.lintNatural(d, hn, { examplesPerCheck: verbose ? 20 : 3 })
  const run = N.lintRun(d, h)
  const keys = Object.keys(r.checks)
  const row = keys.filter((k) => /^N(3[4-9]|4[0-9]|5[01])$/.test(k)).map((k) => `${k} ${r.checks[k].value}`).join(' · ')
  const bad = keys.filter((k) => !r.checks[k].pass && !N.NOT_MET[k])
  const j423 = Object.entries(run.counts).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`)
  console.log(`${basename(f)}: ${row}\n   failing: ${bad.join(', ') || 'none'}${j423.length ? ` · J423: ${j423.join(', ')}` : ''}`)
  if (verbose) for (const k of bad) { console.log(`   ${k} ${r.checks[k].value}`); for (const e of r.examples[k]) console.log(`      ${e}`) }
  if (verbose) for (const [k, v] of Object.entries(run.counts)) if (v) for (const e of run.examples[k]) console.log(`      ${k}: ${e}`)
}
