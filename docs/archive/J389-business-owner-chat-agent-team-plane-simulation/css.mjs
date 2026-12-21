import postcss from '/home/user/aureliamobile/node_modules/postcss/lib/postcss.js'
import { readFileSync, writeFileSync } from 'node:fs'
const p = process.argv[2]
const root = postcss.parse(readFileSync(p, 'utf8'))
const V = /\[data-ui-version='(\d+)'\]/g
function live(sel) {
  // shrink :is( lists made only of version attrs
  sel = sel.replace(/:is\(((?:\[data-ui-version='\d+'\]\s*,?\s*)+)\)/g, (m, inner) => {
    const keep = inner.split(',').map((s) => s.trim()).filter((s) => s === "[data-ui-version='14']")
    return keep.length ? keep[0] : '§DEAD§'
  })
  if (sel.includes('§DEAD§')) return null
  if (/:is\([^)]*data-ui-version/.test(sel)) return sel // mixed :is, keep untouched
  for (const m of sel.matchAll(V)) if (m[1] !== '14') return null
  return sel
}
let dropped = 0
root.walkRules((r) => {
  if (r.parent?.type === 'atrule' && /keyframes/.test(r.parent.name)) return
  if (!r.selector.includes('data-ui-version=')) return
  const sels = r.selectors.map(live).filter(Boolean)
  if (!sels.length) { r.remove(); dropped++ } else r.selectors = sels
})
let again = true
while (again) { again = false; root.walkAtRules((a) => { if (a.nodes && a.nodes.length === 0) { a.remove(); again = true } }) }
writeFileSync(p, root.toString())
console.log('dropped', dropped)
