import { readFileSync } from 'node:fs'
const root = '/home/user/aureliamobile/.claude/worktrees/agent-a53eb683c0f87ba34'
const dir = process.argv[2] ?? `${root}/src/admin/data/simulation`
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
await server.close()
for (const n of [2, 3, 4]) {
  const d = JSON.parse(readFileSync(`${dir}/seriesB-iteration${n}.json`, 'utf8'))
  const it = d.iteration
  const v = V.iterationVerdict({ ...it, seeds: it.seeds })
  const ch = v.judgement.checks.map((c) => `${c.id} ${c.t.better}/${c.t.worse} p${c.t.p.toFixed(3)}`).join('; ')
  const s = d.personas.map((p) => `${p.id} ${p.end.outcome}${p.end.ch}`).join(' ')
  console.log(`it${n} [${v.reality}] ${v.judgement.verdict}${v.other ? ` (other ${v.other.reality}: ${v.other.verdict})` : ''} | ${ch}\n   ${s}`)
}
