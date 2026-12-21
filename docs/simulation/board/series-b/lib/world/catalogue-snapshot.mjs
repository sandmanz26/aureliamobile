// The admin catalogue as a file (J452, the product owner: "make the graph information very tidy, the goal is a faster
// simulation"). src/admin/data/akps.ts `akps()` (4,058 AKPs, 1,680 wellness strategies) needs vite to load, so every
// tool that wanted it started a vite server (~several seconds). This writes the fields the simulation reads into
// series-b/graph/admin-catalogue.json once; `--check` reloads the admin list through vite and fails on any drift, so the
// snapshot can never quietly fall behind the admin. Read-only for every run.
//   node docs/simulation/board/series-b/lib/world/catalogue-snapshot.mjs --write | --check
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../../../../..')
export const SNAPSHOT = resolve(HERE, '../../graph/admin-catalogue.json')

/** Only the fields the graph and the audits read; links kept typed. Order = the admin list's own order. */
export const slim = (a) => ({ id: a.id, name: a.name, family: a.family, fn: a.fn, kind: a.kind, layer: a.layer, modality: a.modality, flips: a.flips, links: a.links.map((l) => [l.to, l.type]) })

export function snapshotJson(admin) {
  const akps = admin.map(slim)
  const body = JSON.stringify(akps)
  return `${JSON.stringify({ schema: 'aurelia.admin-catalogue/1', source: 'src/admin/data/akps.ts akps()', sha256: createHash('sha256').update(body).digest('hex').slice(0, 16), total: akps.length, wellness: akps.filter((a) => a.fn === 'wellness' && a.kind === 'strategy').length, akps }, null, 0).replace(/\},\{"id"/g, '},\n{"id"')}\n`
}

/** The snapshot without vite: what every simulation tool reads. */
export function loadCatalogue(file = SNAPSHOT) {
  const s = JSON.parse(readFileSync(file, 'utf8'))
  return { ...s, akps: s.akps.map((a) => ({ ...a, links: a.links.map(([to, type]) => ({ to, type })) })) }
}

export async function adminViaVite() {
  const { createServer } = await import('vite')
  const server = await createServer({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  try { const { akps } = await server.ssrLoadModule('/src/admin/data/akps.ts'); return akps() } finally { await server.close() }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const out = snapshotJson(await adminViaVite())
  if (process.argv.includes('--check')) {
    const same = existsSync(SNAPSHOT) && readFileSync(SNAPSHOT, 'utf8') === out
    console.log(same ? 'catalogue snapshot: identical to the admin' : 'catalogue snapshot: DRIFT (run --write, then rebuild the graph)')
    process.exit(same ? 0 : 1)
  }
  writeFileSync(SNAPSHOT, out)
  console.log(`wrote ${SNAPSHOT.replace(`${ROOT}/`, '')}`)
}
