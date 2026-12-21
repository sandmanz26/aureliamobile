// strip-compare: every key of the old file must be equal in the new file (new keys allowed)
const [a, b] = process.argv.slice(2).map((f) => require(f))
let diffs = 0, added = 0
function walk(o, n, path) {
  if (o && typeof o === 'object') {
    if (!n || typeof n !== 'object') { if (diffs++ < 10) console.log('type', path); return }
    for (const k of Object.keys(o)) walk(o[k], n[k], `${path}.${k}`)
    for (const k of Object.keys(n)) if (!(k in o)) added++
  } else if (o !== n) { if (diffs++ < 10) console.log('diff', path, o, n) }
}
walk(a, b, '$')
console.log('diffs', diffs, 'added keys', added)
