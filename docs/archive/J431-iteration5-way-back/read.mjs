import { readFileSync } from 'node:fs'
import { createServer } from '/home/user/aureliamobile/node_modules/vite/dist/node/index.js'
const root = '/home/user/aureliamobile/.claude/worktrees/agent-a06cd73ce0f8c80d4'
const s = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await s.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await s.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
const tl = await s.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
await s.close()
const [n, ...picks] = process.argv.slice(2)
const d = JSON.parse(readFileSync(`${root}/src/admin/data/simulation/seriesB-iteration${n}.json`, 'utf8'))
for (const pk of picks) {
  const [id, ch] = pk.split(':')
  const p = d.personas.find((x) => x.id === id); const c = p.chapters.find((x) => x.n === Number(ch))
  if (!c) { console.log(`-- ${id} ch${ch}: none`); continue }
  const steps = tt.withBuilds ? tt.withBuilds(c, sim.thread(p, c)) : sim.thread(p, c)
  const st = tl.stampChapter(p, c, steps)
  const items = tt.toItems(p, c, steps, steps.length, false, st)
  console.log(`\n== ${p.name} ch ${c.n} (${c.play.ok ? 'played' : 'not played'}, tries ${c.play.attempts.length}${c.life ? `, life ${c.life.map((x) => x.type).join('/')}` : ''})`)
  for (const it of items) {
    if (it.type === 'message') console.log(`  ${it.message.from === 'user' ? 'P' : 'A'}: ${it.message.text}${it.message.time ? ` [${it.message.time}]` : ''}`)
    else if (it.type === 'notice') console.log(`  * ${it.text}`)
    else if (it.type === 'day') console.log(`  --- ${it.label ?? it.text ?? ''}`)
    else if (it.type === 'card') console.log(`  [card ${it.card.kind ?? ''}: ${it.card.title ?? (it.card.lines ?? [])[0] ?? ''}]`)
  }
}
