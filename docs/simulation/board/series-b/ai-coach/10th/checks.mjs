// 10th (J478): node docs/simulation/board/series-b/ai-coach/10th/checks.mjs → checks.json, cost.json
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as D from './design.mjs'
import * as P from './patch.mjs'
import * as V from './brain.mjs'
import { PROMPT } from './run.mjs'
import { makeChecks } from './checks-lib.mjs'
export const C = makeChecks({ D, P, V, PROMPT, dir: dirname(fileURLToPath(import.meta.url)), label: '10th (J478)' })
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await C.main()
