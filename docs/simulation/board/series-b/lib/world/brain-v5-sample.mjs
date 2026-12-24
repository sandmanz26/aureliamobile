// J501: a small blind check of the timed practices. For the twelve types the runs offered most, a separate AI process
// reads brain v4's steps and brain v5's timed lines (order by hash) and says which one it could follow from a phone
// without stopping to read. AI-judged, n = 12, not people. Saved in graph/brain-v5/timed-sample.json.
//   SCRATCH_9D=<dir> node docs/simulation/board/series-b/lib/world/brain-v5-sample.mjs
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { callAgent } from '../../ai-coach/9d/llm.mjs'
import { DIR } from './brain-v5.mjs'
import { TIMED, timeline } from './brain-v5-timed.mjs'
const cat = JSON.parse(readFileSync(resolve(DIR, 'catalogue.json'), 'utf8'))
const TYPES = ['mindfulness', 'slow-breathing', 'relaxation', 'movement', 'body-scan', 'pmr', 'behavioural-activation', 'self-compassion', 'grounding', 'acceptance', 'loving-kindness', 'cognitive-shuffle']
const out = {}
await Promise.all(TYPES.map(async (t) => {
  const a = cat.arch[t].l, m = Math.min(4, TIMED[t].minutes[1]), b = timeline(t, m).map((x) => `${Math.floor(x.at / 60)}:${String(x.at % 60).padStart(2, '0')} ${x.say}`).join('\n')
  const flip = parseInt(createHash('sha256').update(`j501|${t}`).digest('hex').slice(0, 2), 16) % 2 === 1
  const r = await callAgent({ effort: 'low', system: 'You compare two versions of a short wellness practice for a phone. You answer only in JSON.', user: `A tired person holds a phone in bed or on a chair. Lines with a time appear one by one at that time; text without times is shown all at once.\n\nVERSION X\n${flip ? b : a}\n\nVERSION Y\n${flip ? a : b}\n\nScore each 1 to 5: "follow" (can they do it from the screen without stopping to read or count), "kind" (calm and human, not a manual), "clear" (they always know what to do now). Then name the weakest line of each. Return {"X":{"follow":n,"kind":n,"clear":n,"weakest":"…"},"Y":{…}}.` })
  const j = JSON.parse(r.text.slice(r.text.indexOf('{'), r.text.lastIndexOf('}') + 1)); out[t] = { v4: flip ? j.Y : j.X, v5: flip ? j.X : j.Y }
}))
const mean = (v, k) => Math.round(TYPES.reduce((s, t) => s + out[t][v][k], 0) / TYPES.length * 100) / 100
const summary = Object.fromEntries(['v4', 'v5'].map((v) => [v, Object.fromEntries(['follow', 'kind', 'clear'].map((k) => [k, mean(v, k)]))]))
writeFileSync(resolve(DIR, 'timed-sample.json'), `${JSON.stringify({ note: 'AI-judged, blind to which is which, n = 12 practice types. Not people.', summary, types: Object.fromEntries(TYPES.map((t) => [t, out[t]])) }, null, 1)}\n`)
console.log(summary); for (const t of TYPES) console.log(t, JSON.stringify(out[t].v5))
