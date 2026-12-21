import { readFileSync } from 'node:fs'
const [a, b] = process.argv.slice(2)
for (const n of [1, 2, 3, 4]) {
  const f = (dir) => JSON.parse(readFileSync(`${dir}/seriesB-iteration${n}.json`, 'utf8'))
  const m = (d) => { let played = 0, asked = 0, answered = 0, picks = 0, typed = 0, persona = 0, ready = 0; const ends = d.personas.map((p) => `${p.end.outcome}${p.end.ch}`).join(','); for (const p of d.personas) for (const c of p.chapters) { if (c.play.ok) played++; asked += c.asked; answered += c.answered; for (const e of c.log) { if (e.reply?.kind === 'typed' && e.reply.t) typed++; if (e.reply?.t === 'Ready') ready++ } } return { played, asked, answered, typed, ready, ends } }
  const x = m(f(a)), y = m(f(b))
  let changed = 0
  const da = f(a), db = f(b)
  da.personas.forEach((p, i) => p.chapters.forEach((c, j) => { const c2 = db.personas[i].chapters[j]; if (!c2) return; c.log.filter((e) => e.ui === 'chips' && e.reply?.t).forEach((e) => { const e2 = c2.log.find((z) => z.id === e.id && z.ui === 'chips'); if (e2 && e2.reply?.t !== e.reply.t) changed++ }) }))
  const s = (d) => d.iteration?.seeds?.rows ? d.iteration.seeds.rows.map((r) => r[d.iteration.defaultReality ?? 'asIs']?.second?.goal).slice(0, 3).join('/') : ''
  console.log(`it${n}: played ${x.played}→${y.played}, asked ${x.asked}→${y.asked}, answered ${x.answered}→${y.answered}, typed ${x.typed}→${y.typed}, Ready ${x.ready}→${y.ready}, chip picks changed ${changed}, ends same ${x.ends === y.ends}; goal seeds ${s(da)} → ${s(db)}`)
}
