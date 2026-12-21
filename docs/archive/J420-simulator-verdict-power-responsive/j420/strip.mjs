// Compare a committed JSON (git HEAD~) with the working copy with persona text removed.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
const [rev, ...files] = process.argv.slice(2)
const strip = (x) => {
  if (Array.isArray(x)) return x.map(strip)
  if (x && typeof x === 'object') {
    const o = {}
    for (const [k, v] of Object.entries(x)) {
      if (k === 'said' || k === 'core' || k === 'len') continue
      if ((k === 't' || k === 'base') && typeof v === 'string' && x.kind !== undefined) continue
      o[k] = strip(v)
    }
    return o
  }
  return x
}
for (const f of files) {
  let old
  try { old = execFileSync('git', ['show', `${rev}:${f}`], { maxBuffer: 1 << 30 }).toString() } catch { console.log('no old', f); continue }
  const neu = readFileSync(f, 'utf8')
  const same = old === neu
  const a = JSON.stringify(strip(JSON.parse(old))), b = JSON.stringify(strip(JSON.parse(neu)))
  console.log(f, same ? 'byte-identical' : a === b ? 'identical except persona text' : 'NUMBERS DIFFER')
  if (!same && a !== b) { let i = 0; while (a[i] === b[i]) i++; console.log('  at', a.slice(i - 200, i + 100), '\n  vs', b.slice(i - 200, i + 100)) }
}
