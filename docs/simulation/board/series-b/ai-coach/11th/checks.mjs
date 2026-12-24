// 11th (J492): node docs/simulation/board/series-b/ai-coach/11th/checks.mjs → checks.json, cost.json (the 10th's checks library,
// with the plain follow-up question known as the app's own text). The app side is app-checks.mjs.
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as D from './design.mjs'
import * as P11 from './patch.mjs'
import * as V from './brain.mjs'
import { PROMPT } from './run.mjs'
import { makeChecks } from '../10th/checks-lib.mjs'
const P = { ...P11, FOLLOW_QS: [...P11.FOLLOW_QS, { when: 'soft', q: P11.SOFT_Q }] }
export const C = makeChecks({ D, P, V, PROMPT, dir: dirname(fileURLToPath(import.meta.url)), label: '11th (J492)' })
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await C.main()
