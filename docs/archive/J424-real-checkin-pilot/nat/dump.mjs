import { readFileSync, writeFileSync } from 'node:fs'
const root = '/home/user/aureliamobile/.claude/worktrees/agent-a8b6cc6bf8c44cdf5'
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
await server.close()
const n = process.argv[2] ?? '4'
const d = JSON.parse(readFileSync(`${root}/src/admin/data/simulation/seriesB-iteration${n}.json`, 'utf8'))
const out = []; const flat = []
for (const p of d.personas) {
  out.push(`\n################ ${p.id} · ${p.name} ################`)
  for (const c of p.chapters) {
    const steps = tt.withBuilds(c, sim.thread(p, c))
    const stamps = tl.stampChapter(p, c, steps)
    const items = tt.toItems(p, c, steps, steps.length, false, stamps)
    out.push(`\n=== ${p.name} ch ${c.n} (${c.steered.lead ?? c.brain.lead}) ===`)
    for (const it of items) {
      if (it.type === 'day') out.push(`  -- ${it.label} --`)
      else if (it.type === 'gap') out.push(`  -- ${it.label} --`)
      else if (it.type === 'time') out.push(`  [${it.label}]`)
      else if (it.type === 'message') { out.push(`  ${it.message.from === 'user' ? 'P' : 'A'}: ${it.message.text}${it.message.prompts ? '  {chips: ' + it.message.prompts.join(' | ') + '}' : ''}`); flat.push({ p: p.id, name: p.name, ch: c.n, from: it.message.from, text: it.message.text, at: it.message.at }) }
      else if (it.type === 'card') out.push(`  [card ${it.card.kind ?? ''}: ${it.card.title ?? ''} ${(it.card.lines ?? []).join(' / ')}]`)
      else if (it.type === 'notice') out.push(`  (${it.text})`)
      else if (it.type === 'build') out.push(`  [build ${it.title} · ${it.status}]`)
      else if (it.type === 'apply') out.push(`  [apply: ${it.offer.map(o=>o.label).join(' | ')}]`)
    }
  }
}
writeFileSync(`threads${n}.txt`, out.join('\n'))
writeFileSync(`flat${n}.json`, JSON.stringify(flat))
console.log('ok', out.length, flat.length)
