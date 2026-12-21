import { readFileSync } from 'node:fs'
for (const it of [1,2,3,4]) {
  const d = JSON.parse(readFileSync(`src/admin/data/simulation/seriesB-iteration${it}.json`, 'utf8'))
  for (const p of d.personas) for (const c of p.chapters) {
    const i = c.log.findIndex(e => e.id === '006' && e.reply?.t === 'Body')
    if (i >= 0 && c.log.some(e=>e.id==='011')) console.log(it, p.id, c.n, 'day', c.brain.day, c.log.map(e => `${e.id}:${e.reply?.t ?? (e.reply?.kind)}${e.reply?.late?'(late '+e.reply.late+')':''}`).join(' | '))
  }
}
