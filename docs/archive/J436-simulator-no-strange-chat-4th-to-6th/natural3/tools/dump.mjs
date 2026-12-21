// usage: node dump.mjs <repoRoot> <jsonFile> <persona|all> <ch,..|all>
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const [root, file, pid, chs] = process.argv.slice(2)
const { createServer } = await import(resolve(root, 'node_modules/vite/dist/node/index.js'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
await server.close()
const d = JSON.parse(readFileSync(file, 'utf8'))
const want = chs === 'all' ? null : new Set(chs.split(',').map(Number))
const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
for (const p of d.personas) {
  if (pid !== 'all' && p.id !== pid) continue
  for (const c of p.chapters) {
    if (want && !want.has(c.n)) continue
    const steps = tt.withBuilds(c, sim.thread(p, c))
    const stamps = tl.stampChapter(p, c, steps)
    const items = tt.toItems(p, c, steps, steps.length, false, stamps)
    console.log(`===== ${p.id} ch ${c.n} (${c.label ?? c.brain.lead})`)
    for (const x of items) {
      const k = x.key
      const i = Number(k.split('-')[1])
      const st = stamps[i]
      const t = st ? `D${st.day} ${hm(st.at)}` : '         '
      if (x.type === 'message') console.log(`${t}  ${x.message.from === 'user' ? '      YOU' : 'AURELIA'}: ${x.message.text}${x.message.prompts ? `  [${x.message.prompts.join(' | ')}]` : ''}${x.hint ? `  (${x.hint})` : ''}`)
      else if (x.type === 'card') console.log(`${t}     [card ${x.card.kind ?? ''}: ${x.card.title ?? ''} | ${(x.card.lines ?? []).join(' / ')}]`)
      else if (x.type === 'build') console.log(`${t}     [chapter card: ${x.title} / ${x.status}]`)
      else if (x.type === 'day' || x.type === 'gap') console.log(`  -- ${x.label}`)
      else if (x.type === 'time') {}
      else if (x.type === 'answer') console.log(`${t}        YOU [tap]: ${x.pills.map((p) => (p.label ? p.label + ' ' : '') + p.value).join(' | ')}`)
      else if (x.type === 'notice') console.log(`${t}     (${x.icon}) ${x.text}`)
      else if (x.type === 'apply') console.log(`${t}     [apply: ${x.offer.map((o) => o.label).join(', ')}]`)
      else console.log(`${t}   ${x.type}`)
    }
  }
}
