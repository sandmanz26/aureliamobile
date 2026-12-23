// Iteration 10th (J478): AI + Aurelia brain on prompt-v5, brain v4 and the 10th patch layer. Twenty people on seed 9d and
// 9d's seven on the fresh seed.
//   SCRATCH_9D=<dir> MODEL_9D=<model> node docs/simulation/board/series-b/ai-coach/10th/run.mjs --all --jobs 6
//   node docs/simulation/board/series-b/ai-coach/10th/run.mjs --all --replay
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as D from './design.mjs'
import * as P from './patch.mjs'
import * as V from './brain.mjs'
import { makeEngine, body, cli } from './engine.mjs'
const here = dirname(fileURLToPath(import.meta.url))
export const PROMPT = body(resolve(here, '../prompt-v5.md'))
export const engine = makeEngine({ D, P, V, prompt: PROMPT, brainFile: resolve(here, 'brain.mjs'), dir: here, prefix: '10th', replay: process.argv.includes('--replay') })
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await cli(engine, D.RUNS, D.runId)
