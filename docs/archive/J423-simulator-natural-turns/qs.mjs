import { readFileSync } from 'node:fs'
const ASKS = /(^|[.!]\s+)(is it|is that|should i|can i|do i|how do i|what if i)\b/i
const seen = new Map()
for (const it of [1,2,3,4]) {
  const d = JSON.parse(readFileSync(`src/admin/data/simulation/seriesB-iteration${it}.json`, 'utf8'))
  for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) {
    for (const t of [e.reply?.t, e.said]) if (t && (t.includes('?') || ASKS.test(t))) { const k = p.id+': '+t; seen.set(k, (seen.get(k)??0)+1) }
  }
}
for (const [k,v] of seen) console.log(v, k)
