// The same battle when the judges are run by hand as separate agents instead of by battle.mjs (same line-ups, same
// words, same counting). Folder names carry no design number: L01 … L30, in the order of `lineups()`.
//
//   node pairs.mjs make <judge-png-dir> <out-dir>          30 folders, each with A.png and B.png and nothing else
//   node pairs.mjs brief <judge>                           the system prompt and the task for one judge role
//   node pairs.mjs add <results.json> <L01> <judge> <answer-file>   records one judge's JSON answer
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { JUDGES, SEED, TASK, lineups, parseVerdict } from './battle.mjs'

const [cmd, ...a] = process.argv.slice(2)
const all = lineups()
const tag = (i) => `L${String(i + 1).padStart(2, '0')}`

if (cmd === 'make') {
  const [png, out] = a
  all.forEach((l, i) => {
    const dir = resolve(out, tag(i))
    mkdirSync(dir, { recursive: true })
    copyFileSync(resolve(png, `v${l.A}-${l.surface}.png`), resolve(dir, 'A.png'))
    copyFileSync(resolve(png, `v${l.B}-${l.surface}.png`), resolve(dir, 'B.png'))
  })
  console.log(`${all.length} folders in ${out}`)
} else if (cmd === 'brief') {
  if (!JUDGES[a[0]]) throw new Error(`judge is one of: ${Object.keys(JUDGES).join(', ')}`)
  console.log(`${JUDGES[a[0]]}\n\n${TASK}`)
} else if (cmd === 'add') {
  const [file, t, judge, answer] = a
  const i = all.findIndex((_, k) => tag(k) === t)
  if (i < 0 || !JUDGES[judge]) throw new Error('unknown line-up or judge')
  const store = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { seed: SEED, calls: 0, retries: 0, verdicts: {} }
  const verdict = parseVerdict(readFileSync(answer, 'utf8'))
  store.calls++
  if (!verdict) store.retries++
  store.verdicts[`${all[i].id}-${judge}`] = verdict ? { ...all[i], judge, verdict } : { ...all[i], judge, verdict: null, note: 'not the JSON asked for' }
  writeFileSync(file, JSON.stringify(store, null, 1))
  console.log(t, judge, verdict ? verdict.overall.winner : 'MISSING', `(${Object.values(store.verdicts).filter((v) => v.verdict).length} of ${all.length * Object.keys(JUDGES).length} recorded)`)
} else {
  console.log('usage: node pairs.mjs make|brief|add …')
}
