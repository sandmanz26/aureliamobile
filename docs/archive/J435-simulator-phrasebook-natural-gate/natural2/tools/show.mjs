// usage: node show.mjs <repoRoot> <iteration> <persona> <ch[,ch..]|all>
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const [root, it, pid, chs] = process.argv.slice(2)
const { createServer } = await import(resolve(root, 'node_modules/vite/dist/node/index.js'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
await server.close()
const d = JSON.parse(readFileSync(resolve(root, `src/admin/data/simulation/seriesB-iteration${it}.json`), 'utf8'))
const p = d.personas.find((x) => x.id === pid)
const want = chs === 'all' ? null : new Set(chs.split(',').map(Number))
for (const c of p.chapters) {
  if (want && !want.has(c.n)) continue
  const steps = tt.withBuilds(c, sim.thread(p, c))
  const stamps = tl.stampChapter(p, c, steps)
  const items = tt.toItems(p, c, steps, steps.length, false, stamps)
  console.log(`===== it${it} ${pid} ch ${c.n}`)
  for (const x of items) {
    if (x.type === 'message') console.log(`  ${x.message.from === 'user' ? '      YOU' : 'AURELIA'}: ${x.message.text}${x.message.prompts ? `  [${x.message.prompts.join(' | ')}]` : ''}${x.hint ? `  (${x.hint})` : ''}`)
    else if (x.type === 'card') console.log(`    [card ${x.card.kind ?? ''}: ${x.card.title ?? ''} ${(x.card.lines ?? []).join(' / ').slice(0, 100)}]`)
    else if (x.type === 'build') console.log(`    [chapter card: ${x.title} / ${x.status}]`)
    else if (x.type === 'time' || x.type === 'day' || x.type === 'gap') console.log(`  -- ${x.label}`)
    else if (x.type === 'answer') console.log(`        YOU [tap]: ${x.pills.map((p) => (p.label ? p.label + ' ' : '') + p.value).join(' | ')}`)
    else if (x.type === 'notice') console.log(`    (${x.icon}) ${x.text}`)
    else console.log('   ', x.type)
  }
}
