// Iteration 10th (J478): the 9th's coach, with the 9th's own frozen files, on the fresh seed for 9d's seven people, so the
// two coaches also meet lives nobody had read when the 10th was written. Files: 10th/runs/9th-f10-<person>.json.
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as D10 from './design.mjs'
import * as P from '../9th/patch.mjs'
import * as V from '../9th/brain.mjs'
import { PROMPT } from '../9th/run.mjs'
import { makeEngine, cli } from '../9th/engine.mjs'
const here = dirname(fileURLToPath(import.meta.url))
export const engine = makeEngine({ D: D10, P, V, prompt: PROMPT, brainFile: resolve(here, '../9th/brain.mjs'), dir: here, prefix: '9thf', replay: process.argv.includes('--replay') })
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await cli(engine, D10.RUNS_9TH_FRESH, D10.runId)
