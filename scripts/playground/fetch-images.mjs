// Downloads the Unsplash crops the playground's screens ask for (U288) into
// <out>/pg-img/<id>-<w>x<h>.jpg, the name `unsplash()` returns in the
// playground build. The list is scripts/playground/images.json; refresh it with
// `node scripts/playground/discover-images.mjs` after the screens change.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const out = join(process.argv[2] ?? 'dist-playground', 'pg-img')
mkdirSync(out, { recursive: true })
const list = JSON.parse(readFileSync(new URL('./images.json', import.meta.url), 'utf8'))
let ok = 0
const failed = []
for (const name of list) {
  const m = /^(.+)-(\d+)x(\d+)\.jpg$/.exec(name)
  if (!m) continue
  const file = join(out, name)
  if (existsSync(file)) { ok++; continue }
  const url = `https://images.unsplash.com/photo-${m[1]}?fm=jpg&fit=crop&w=${m[2]}&h=${m[3]}&q=75`
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(String(res.status))
    writeFileSync(file, Buffer.from(await res.arrayBuffer()))
    ok++
  } catch (e) {
    failed.push(`${name} (${e.message})`)
  }
}
console.log(`cover photos: ${ok} of ${list.length}${failed.length ? `; failed: ${failed.join(', ')}` : ''}`)
