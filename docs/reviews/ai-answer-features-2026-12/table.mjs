// Writes the scored long list into RESEARCH.md between the markers. node table.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { LIST, score } from './list.mjs'
const p = new URL('./RESEARCH.md', import.meta.url)
const rows = LIST.map((r, i) => ({ r, i, s: score(r) })).sort((a, b) => b.s - a.s || a.i - b.i)
const t = ['| Score | Answer | For | Benefit | Evidence | Risk | Brain | Brand | Cost | Hours | Offline | Retreat | Runs on | Verdict | Why |', '| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- |',
  ...rows.map(({ r, s }) => `| ${s} | ${r[1]} | ${r[0]} | ${r.slice(2, 9).join(' | ')} | ${r[9] ? 'yes' : 'no'} | ${r[10] ? 'yes' : 'no'} | ${r[11]} | **${r[12]}** | ${r[13]} |`)].join('\n')
const s = readFileSync(p, 'utf8')
writeFileSync(p, s.replace(/<!-- LIST -->[\s\S]*<!-- \/LIST -->/, `<!-- LIST -->\n${t}\n<!-- /LIST -->`))
console.log(LIST.length, rows.slice(0, 12).map((x) => `${x.s} ${x.r[1]} [${x.r[12]}]`).join('\n'))
