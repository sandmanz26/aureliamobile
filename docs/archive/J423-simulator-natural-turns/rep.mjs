import { readFileSync } from 'node:fs'
for (const it of [1,2,3,4]) {
  const d = JSON.parse(readFileSync(`src/admin/data/simulation/seriesB-iteration${it}.json`, 'utf8'))
  let out=[]
  for (const p of d.personas) { const m = new Map(); for (const c of p.chapters) for (const e of c.log) { for (const t0 of [e.reply?.kind==='typed'?e.reply.t:null, e.said, e.reply?.t?.includes(' · ')?e.reply.t.split(' · ').slice(1).join(' · '):null]) { if(!t0) continue; const t=t0.trim(); if (t.split(/\s+/).length<3) continue; m.set(t,(m.get(t)??[]).concat(c.n)) } }
   for (const [t,chs] of m) if (chs.length>1) out.push(`${p.id} x${chs.length} [${chs}] ${t}`) }
  console.log('it',it, out.length); console.log(out.slice(0,12).join('\n'))
}
