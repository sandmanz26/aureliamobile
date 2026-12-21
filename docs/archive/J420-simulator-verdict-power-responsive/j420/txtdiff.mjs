import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
const f = process.argv[2]
const old = JSON.parse(execFileSync('git', ['show', `HEAD:${f}`], { maxBuffer: 1 << 30 }).toString()), neu = JSON.parse(readFileSync(f, 'utf8'))
let n = 0
old.personas.forEach((p, i) => p.chapters.forEach((c, j) => c.log.forEach((e, k) => {
  const e2 = neu.personas[i].chapters[j].log[k]
  if ((e.reply?.t ?? '') !== (e2.reply?.t ?? '') || (e.said ?? '') !== (e2.said ?? '')) { n++; if (n < 40) console.log(p.id, c.n, e.ui, '|', e.reply?.t ?? e.said, '=>', e2.reply?.t ?? e2.said) }
})))
console.log('changed', n, 'sizes', JSON.stringify(old).length, JSON.stringify(neu).length)
