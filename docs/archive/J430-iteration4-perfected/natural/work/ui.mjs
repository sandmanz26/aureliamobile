const root = '/home/user/aureliamobile/.claude/worktrees/agent-a53eb683c0f87ba34'
const { readFileSync } = await import('node:fs')
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const U = await server.ssrLoadModule('/src/admin/data/simulation/uiNeeds.ts')
const F = await server.ssrLoadModule('/src/admin/data/simulation/featureNeeds.ts')
await server.close()
const dir = process.argv[2]
const d = JSON.parse(readFileSync(`${dir}/seriesB-iteration4.json`, 'utf8'))
const r = U.uiNeeds ? U.uiNeeds(d) : null
const keys = Object.keys(U).filter((k) => typeof U[k] === 'function')
const rep = (U.uiNeedsOf ?? U.uiNeeds ?? U[keys.find((k) => /needs/i.test(k))])(d)
for (const n of rep.needs) console.log('UI', n.id, n.priority, n.people?.length ?? n.reach, n.instances, '|', n.line, process.argv[3] ? '\n   ' + (n.detail ?? []).join('\n   ') : '')
const fk = Object.keys(F).find((k) => /^featureNeeds$|needsOf|^needs$/i.test(k))
const fr = F.featureNeeds(d)
for (const n of fr.needs) console.log('F', n.id, n.status, n.priority, n.confidence, n.instances)
