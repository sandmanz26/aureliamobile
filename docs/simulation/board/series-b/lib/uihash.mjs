// The UI hash of the app map (J463). `app-map.json` is read from the consumer app on a dev server (app-explore/map.mjs),
// so it can only drift when the consumer UI source or the map generator changes. This hashes exactly that: the import
// closure of the consumer entry (src/main.tsx, index.html, src/index.css) followed through relative imports, CSS
// @imports and lazy import(), not into the admin screens (src/admin/ outside src/admin/data/), the wiki (src/guides/,
// src/designsystem/) or anything outside src/; plus the map generator (map.mjs, browser.mjs, graph.mjs), index.html,
// vite.config.ts and package-lock.json. Tests are not in it.
//
// The hash is stored with the map in app-map.uihash.json (next to app-map.json) whenever map.mjs writes the map or
// `map.mjs --check` passes. run.mjs's `mapcheck` step runs the ten-minute check only when the current hash differs from
// the stored one, or when --mapcheck forces it, and logs the skip and its reason.
//
//   node docs/simulation/board/series-b/lib/uihash.mjs            print the hash, the stored one and the file count
//   node docs/simulation/board/series-b/lib/uihash.mjs --files    list the files hashed
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(here, '../../../../..')
export const MAP_DIR = resolve(ROOT, 'docs/simulation/app-explore')
export const UIHASH_FILE = resolve(MAP_DIR, 'app-map.uihash.json')
const ROOTS = ['index.html', 'src/main.tsx', 'src/index.css']
const FIXED = ['index.html', 'vite.config.ts', 'package-lock.json', 'docs/simulation/app-explore/map.mjs', 'docs/simulation/app-explore/browser.mjs', 'docs/simulation/app-explore/graph.mjs']
const EXT = ['', '.ts', '.tsx', '.js', '.mjs', '.jsx', '.json', '.css', '/index.ts', '/index.tsx', '/index.js']
const IMPORT = /(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]|@import\s+(?:url\()?['"]([^'"]+)['"]|<script[^>]+src=["']([^"']+)["']|<link[^>]+href=["'](\/src\/[^"']+)["']/g

const isFile = (p) => { try { return statSync(p).isFile() } catch { return false } }
/** Whether a resolved file belongs to the consumer UI closure. */
export function inScope(rel) {
  if (!rel.startsWith('src/')) return false
  if (/\.test\.[tj]sx?$/.test(rel) || rel.startsWith('src/test/')) return false
  if (rel.startsWith('src/admin/') && !rel.startsWith('src/admin/data/')) return false
  if (rel.startsWith('src/guides/') || rel.startsWith('src/designsystem/')) return false
  return true
}
function resolveImport(fromAbs, spec) {
  const s = spec.split('?')[0]
  let base
  if (s.startsWith('.')) base = resolve(dirname(fromAbs), s)
  else if (s.startsWith('/src/')) base = resolve(ROOT, s.slice(1))
  else if (s.startsWith('@/')) base = resolve(ROOT, 'src', s.slice(2))
  else return null // a package: covered by package-lock.json
  for (const e of EXT) if (isFile(base + e)) return base + e
  return null
}

/** The closure's files (relative, sorted) and the hash over their contents. */
export function uiHash() {
  const seen = new Set()
  const stack = ROOTS.map((r) => resolve(ROOT, r)).filter(isFile)
  while (stack.length) {
    const f = stack.pop()
    const rel = relative(ROOT, f)
    if (seen.has(rel)) continue
    seen.add(rel)
    if (!/\.(tsx?|jsx?|mjs|css|html)$/.test(f)) continue
    const text = readFileSync(f, 'utf8')
    for (const m of text.matchAll(IMPORT)) {
      const spec = m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[5] ?? m[6]
      const to = resolveImport(f, spec)
      if (!to) continue
      const r = relative(ROOT, to)
      if (inScope(r) && !seen.has(r)) stack.push(to)
    }
  }
  for (const f of FIXED) if (isFile(resolve(ROOT, f))) seen.add(f)
  const files = [...seen].sort()
  const h = createHash('sha256')
  for (const f of files) h.update(`${f}\u0000${createHash('sha256').update(readFileSync(resolve(ROOT, f))).digest('hex')}\n`)
  return { hash: h.digest('hex').slice(0, 16), files }
}

export const storedUiHash = () => (existsSync(UIHASH_FILE) ? JSON.parse(readFileSync(UIHASH_FILE, 'utf8')) : null)

/** Store the current UI hash beside the map (after map.mjs wrote it or a `--check` matched it). */
export function storeUiHash(how) {
  const { hash, files } = uiHash()
  const map = JSON.parse(readFileSync(resolve(MAP_DIR, 'app-map.json'), 'utf8'))
  const rec = { about: 'The consumer UI source app-map.json was read from (lib/uihash.mjs). run.mjs skips the map check while this hash is current.', hash, files: files.length, mapCounts: map.counts ?? null, how }
  writeFileSync(UIHASH_FILE, `${JSON.stringify(rec, null, 1)}\n`)
  return rec
}

/** Whether `mapcheck` must run: { run, why, hash, stored }. */
export function mapcheckNeeded({ force = false } = {}) {
  const { hash, files } = uiHash()
  const s = storedUiHash()
  if (force) return { run: true, why: 'forced (--mapcheck)', hash, stored: s?.hash ?? null, files: files.length }
  if (!s) return { run: true, why: 'no UI hash stored with the map yet', hash, stored: null, files: files.length }
  if (s.hash !== hash) return { run: true, why: `the consumer UI or the map generator changed (UI hash ${s.hash} → ${hash})`, hash, stored: s.hash, files: files.length }
  return { run: false, why: `UI unchanged since the map was last read or checked (UI hash ${hash}, ${files.length} files)`, hash, stored: s.hash, files: files.length }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const { hash, files } = uiHash()
  if (process.argv.includes('--files')) console.log(files.join('\n'))
  console.log(`UI hash ${hash} over ${files.length} files; stored ${storedUiHash()?.hash ?? '(none)'}`)
}
