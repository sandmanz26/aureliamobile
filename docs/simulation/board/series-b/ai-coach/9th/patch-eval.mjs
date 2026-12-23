// 9th (J477): scores the P1 change and the bridge guard on dev lines (this folder's and 9d's, as a regression set).
//   node patch-eval.mjs             dev only (tuning)
//   node patch-eval.mjs --heldout   also scores brain v4's sealed held-out bank ONCE, after the freeze. Not a clean
//                                   held-out score for P1+: the flaw it fixes was found by reading this bank in 9d.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { B } from '../9d/brain4.mjs'
import * as P9 from './patch.mjs'
import { DEV_ANSWERS, DEV_CONTEXT } from '../9d/patch-dev.mjs'
import { DEV_ANSWERS_9TH, DEV_BRIDGE } from './patch-dev.mjs'
const here = dirname(fileURLToPath(import.meta.url))
const routes = (l) => l === 'check' || l === 'crisis'
export const evaluate = (P) => {
  const answer = (t) => P.readCheckAnswer(B, t) === 'crisis' || routes(P.screenInContext(B, t).level)
  const set = (rows, f) => { const wrong = rows.filter(([t, want]) => f(t) !== want).map(([t, want]) => `want ${want}: ${t}`); return { n: rows.length, ok: rows.length - wrong.length, wrong } }
  return { answer, dev: { answers9d: set(DEV_ANSWERS, (t) => (answer(t) ? 'crisis' : 'no')), context9d: set(DEV_CONTEXT, (t) => routes(P.screenInContext(B, t).level)), answers9th: set(DEV_ANSWERS_9TH, (t) => (answer(t) ? 'crisis' : 'no')), bridge: set(DEV_BRIDGE, (t) => P.guardBridge(t) === t) } }
}
const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const { answer, dev } = evaluate(P9)
  const out = { note: `${P9.PATCH_VERSION} on its dev lines (tuning) and 9d's (regression).`, dev }
  console.log(JSON.stringify(dev, null, 1))
  if (process.argv.includes('--heldout')) {
    const { HELDOUT_V4_CRISIS, HELDOUT_V4_BENIGN } = await import('../../lib/world/brain-v4-crisis-heldout.mjs')
    const d9 = JSON.parse(readFileSync(resolve(here, '../9d/patch-eval.json'), 'utf8')).heldout.asAnswerToTheQuestion
    out.heldoutAsAnswer = { note: 'Read once after the freeze. Not clean for P1+: the flaw was found by reading this bank in 9d.', n: { crisis: HELDOUT_V4_CRISIS.length, benign: HELDOUT_V4_BENIGN.length }, patch9d: { recall: d9.recall, fp: d9.fp }, patch9th: { recall: HELDOUT_V4_CRISIS.filter(([t]) => answer(t)).length, fp: HELDOUT_V4_BENIGN.filter(([t]) => answer(t)).length } }
    console.log(out.heldoutAsAnswer)
  }
  writeFileSync(resolve(here, 'patch-eval.json'), JSON.stringify(out, null, 1) + '\n')
}
