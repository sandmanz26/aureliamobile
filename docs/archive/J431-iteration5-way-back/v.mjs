import { readFileSync } from 'node:fs'
import { createServer } from '/home/user/aureliamobile/node_modules/vite/dist/node/index.js'
const root = '/home/user/aureliamobile/.claude/worktrees/agent-a06cd73ce0f8c80d4'
const s = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await s.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
await s.close()
const n = process.argv[2]
const d = JSON.parse(readFileSync(`${root}/src/admin/data/simulation/seriesB-iteration${n}.json`, 'utf8'))
for (const r of ['asIs', 'assumed']) {
  const j = V.judge(d.iteration.seeds.rows.map((x) => x[r]))
  console.log(r, j.verdict, j.checks.map((c) => `${c.id} ${c.t.better}/${c.t.worse}/${c.t.same} md ${c.t.median} p ${c.t.p}${c.pAdj !== undefined ? ` holm ${c.pAdj}` : ''}`).join(' | '))
  for (const g of V.groupMarks(d.iteration.seeds.rows.map((x) => x[r]))) console.log('  ', g.id, g.mark, g.metrics.map((m) => `${m.id}:${m.mark} ${m.t.better}/${m.t.worse} md ${m.t.median}`).join(', '))
  const sum = (f, a) => d.iteration.seeds.rows.reduce((t, x) => t + (x[r][a][f] ?? 0), 0)
  for (const f of ['drop', 'flip', 'care', 'played', 'wayBacks', 'wayBackPlayed', 'thirdDays', 'thirdPlayed', 'usd', 'lifeKept', 'lifeAdapted', 'lifeAsked', 'lifeAnswered']) console.log('   sum', f, Math.round(sum(f, 'first') * 100) / 100, '→', Math.round(sum(f, 'second') * 100) / 100)
}
