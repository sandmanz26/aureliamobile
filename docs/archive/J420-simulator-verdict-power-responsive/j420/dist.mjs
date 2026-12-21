import { readFileSync } from 'node:fs'
const sentences = (t) => t.split(/(?<=[.!?)])\s+(?=\S)/).filter((x) => x.trim().length > 0).length
for (const n of [1, 2, 3, 4]) {
  const d = JSON.parse(readFileSync(`src/admin/data/simulation/seriesB-iteration${n}.json`, 'utf8'))
  const all = []
  for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) {
    const t = e.reply?.t
    if (t && e.reply.kind === 'typed') all.push({ id: p.id, text: t, k: 'typed' })
    if (t && e.ui === 'rating' && t.includes(' · ')) all.push({ id: p.id, text: t.split(' · ').slice(1).join(' · '), k: 'note' })
    if (e.said) all.push({ id: p.id, text: e.said, k: 'told' })
  }
  const multi = all.filter((x) => sentences(x.text) >= 2).length, long = all.filter((x) => x.text.split(/\s+/).length >= 40).length
  const by = {}
  for (const x of all) { const b = (by[x.id] ??= { n: 0, m: 0, l: 0 }); b.n++; if (sentences(x.text) >= 2) b.m++; if (x.text.split(/\s+/).length >= 40) b.l++ }
  console.log(n, 'texts', all.length, 'multi', multi, (multi / all.length).toFixed(2), 'long', long, JSON.stringify(by))
}
