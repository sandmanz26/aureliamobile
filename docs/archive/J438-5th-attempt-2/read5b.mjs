// Prints the phone thread of the committed 5b file (board seed, as our rules are) for chosen persona chapters.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const { createServer } = await import('/home/user/aureliamobile/node_modules/vite/dist/node/index.js')
const root = '/home/user/aureliamobile/.claude/worktrees/agent-aca4d632ebebf8a08'
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
await server.close()
const d = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration5b.json'), 'utf8'))
const want = process.argv.slice(2) // e.g. maya:9 lina:6
const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
for (const w of want) {
  const [pid, chs] = w.split(':')
  const p = d.personas.find((x) => x.id === pid)
  for (const c of p.chapters.filter((x) => String(x.n) === chs)) {
    const steps = tt.withBuilds(c, sim.thread(p, c))
    const st = tl.stampChapter(p, c, steps)
    console.log(`\n=== ${p.name} ch ${c.n} (day ${c.play?.attempts?.at(-1)?.day ?? '?'}, played ${c.play.ok}) ${c.wayBack ? '[way back]' : ''}`)
    const items = tt.toItems(p, c, steps, steps.length, false, st)
    for (const it of items) {
      const k = Number(it.key.split('-').at(-1)); const t = st[k] ? `d${st[k].day} ${hm(st[k].at)}` : '        '
      if (it.type === 'message') console.log(`${t}  ${it.message.from === 'user' ? 'ME ' : 'AI '}  ${it.message.text.replace(/\n/g, ' / ')}`)
      else if (it.type === 'answer') console.log(`${t}  ME   [tap] ${it.text}`)
      else if (it.type === 'card') console.log(`${t}  AI   [card] ${it.card.title ?? ''} ${(it.card.lines ?? []).join(' | ').slice(0, 160)}`)
      else if (it.type === 'notice') console.log(`${t}  --   [${it.icon}] ${it.text}`)
      else if (it.type === 'apply') console.log(`${t}  AI   [apply] ${it.title}`)
      else if (it.type === 'build') console.log(`${t}  AI   [build] ${it.title} · ${it.status}`)
      else if (it.type === 'day' || it.type === 'gap' || it.type === 'chapter') console.log(`        -- ${it.label}`)
    }
  }
}
