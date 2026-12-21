import { readFileSync } from 'node:fs'
const { createServer } = await import(process.cwd() + '/node_modules/vite/dist/node/index.js')
const root = process.cwd()
const [file, pid, chs] = process.argv.slice(2)
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
await server.close()
const d = JSON.parse(readFileSync(file, 'utf8'))
const p = d.personas.find((x) => x.id === pid)
for (const n of chs.split(',').map(Number)) {
  const c = p.chapters.find((x) => x.n === n); if (!c) continue
  const steps = tt.withBuilds(c, sim.thread(p, c))
  const items = tt.toItems(p, c, steps, steps.length, false)
  console.log(`=== ${pid} ch ${n} · clock at end: ${tt.clockAt(p, c, steps, steps.length)}`)
  for (const it of items) {
    if (it.type === 'day' || it.type === 'gap') console.log(`  --- ${it.label} ---`)
    else if (it.type === 'time') console.log(`  [${it.label}]`)
    else if (it.type === 'message') console.log(`  ${it.message.from === 'user' ? '    PERSON' : 'AURELIA'}: ${it.message.text}${it.message.prompts ? '  {' + it.message.prompts.join(' | ') + '}' : ''}`)
    else if (it.type === 'card') console.log(`     [card ${it.card.kind}${it.card.title ? ': ' + it.card.title : ''}] ${(it.card.lines ?? []).join(' / ').slice(0, 120)}`)
    else if (it.type === 'notice') console.log(`  (${it.text})`)
    else if (it.type === 'build') console.log(`  (build: ${it.title} · ${it.status})`)
    else if (it.type === 'apply') console.log(`  (apply card: ${it.offer.map((o) => o.label).join(', ')})`)
  }
}
