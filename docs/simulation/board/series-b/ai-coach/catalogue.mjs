// 9b (J466): a frozen snapshot of the AKP catalogue's ids and names and the StateFlip ids, so the catalogue-only check
// and the admin page read a file, not the live catalogue. Run once before the AI arm; the snapshot is committed.
//   node docs/simulation/board/series-b/ai-coach/catalogue.mjs
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const s = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const { akps } = await s.ssrLoadModule('/src/admin/data/akps.ts')
const B = await s.ssrLoadModule('/src/admin/data/badStates.ts')
await s.close()
const all = akps().filter((a) => !a.deleted)
const flips = [...new Set(Object.values(B).flatMap((v) => (typeof v === 'string' && /^SF-[A-Z]+-\d+$/.test(v) ? [v] : [])))].concat(['SF-PHY-01', 'SF-EMO-01', 'SF-MEN-04', 'SF-EMO-02', 'SF-EMO-11'])
writeFileSync(resolve(here, '9b/catalogue-ids.json'), JSON.stringify({ note: 'J466 snapshot of akps() ids and names, and StateFlip ids, for the 9b catalogue-only check.', ids: all.map((a) => a.id).sort(), names: [...new Set(all.map((a) => a.name))].sort(), byId: Object.fromEntries(all.filter((a) => /^W[SNMI]-/.test(a.id)).map((a) => [a.id, a.name])), flips: [...new Set(flips)].sort() }) + '\n')
console.log(all.length)
