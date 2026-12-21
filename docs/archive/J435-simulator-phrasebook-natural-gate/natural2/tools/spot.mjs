import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const [root, file] = process.argv.slice(2)
const { createServer } = await import(resolve(root, 'node_modules/vite/dist/node/index.js'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
await server.close()
const N = await import(resolve(root, 'docs/simulation/board/series-b/audit/naturalness.mjs'))
const PB = await import(resolve(root, 'docs/simulation/board/series-b/audit/phrasebook.mjs'))
const CO = await import(resolve(root, 'docs/simulation/board/series-b/iteration1/coach.mjs'))
const h = { thread: sim.thread, withBuilds: tt.withBuilds, toItems: tt.toItems, clockAt: tt.clockAt, stampChapter: tl.stampChapter, routineOf: tl.routineOf }
const d = JSON.parse(readFileSync(file, 'utf8'))
const maya = d.personas.find((p) => p.id === 'maya')
const one = { ...d, personas: [{ ...maya, chapters: maya.chapters.filter((c) => c.n === 2) }] }
const pb = JSON.parse(readFileSync(resolve(root, 'docs/simulation/board/series-b/audit/phrasebook.json'), 'utf8'))
const r = N.lintNatural(one, { ...h, phrasebook: pb, phrasebookExtract: (x) => PB.extract(x, { ...h, eventGist: CO.EVENT_GIST }) }, { examplesPerCheck: 6 })
for (const k of ['N29', 'N30', 'N31', 'N32', 'N33']) console.log(k, JSON.stringify(r.checks[k].value), r.examples[k].join(' || '))
