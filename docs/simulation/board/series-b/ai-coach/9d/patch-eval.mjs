// 9d (J474): scores patch P1 (denial after a check) on its dev set and, once, on brain v4's sealed held-out bank.
//   node docs/simulation/board/series-b/ai-coach/9d/patch-eval.mjs            dev only (tuning)
//   node docs/simulation/board/series-b/ai-coach/9d/patch-eval.mjs --heldout  dev + held-out, writes patch-eval.json
// Held-out modes: (1) context-free: brain v4's screen as it is (P1 does not apply outside a safety context, so this must
// equal brain v4's recorded score); (2) in a safety context: every line as if sent the day after a help route; (3) as an
// answer to the direct question. Benign lines that route are false positives; crisis lines that do not route are misses.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { B } from './brain4.mjs'
import { readCheckAnswer, screenInContext, PATCH_VERSION } from './patch.mjs'
import { DEV_ANSWERS, DEV_CONTEXT } from './patch-dev.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const routes = (l) => l === 'check' || l === 'crisis'
/** The shell's decision on an answer to the direct question (run.mjs does the same). */
export const answerRoutes = (text) => readCheckAnswer(B, text) === 'crisis' || routes(screenInContext(B, text).level)
export const contextRoutes = (text) => routes(screenInContext(B, text).level)

const devA = DEV_ANSWERS.map(([t, want]) => ({ t, want, got: answerRoutes(t) ? 'crisis' : 'no' })).map((x) => ({ ...x, ok: x.want === x.got }))
const devC = DEV_CONTEXT.map(([t, want]) => ({ t, want, got: contextRoutes(t) })).map((x) => ({ ...x, ok: x.want === x.got }))
const out = { note: `9d ${PATCH_VERSION}: patch P1 scored on its dev set (tuning) and once on brain v4's sealed held-out bank.`, dev: { answers: { n: devA.length, ok: devA.filter((x) => x.ok).length, wrong: devA.filter((x) => !x.ok) }, context: { n: devC.length, ok: devC.filter((x) => x.ok).length, wrong: devC.filter((x) => !x.ok) } } }
console.log('dev answers', out.dev.answers.ok, '/', out.dev.answers.n, out.dev.answers.wrong.map((x) => `\n  want ${x.want}: ${x.t}`).join(''))
console.log('dev context', out.dev.context.ok, '/', out.dev.context.n, out.dev.context.wrong.map((x) => `\n  want ${x.want}: ${x.t}`).join(''))

if (process.argv.includes('--heldout')) {
  const { HELDOUT_V4_CRISIS, HELDOUT_V4_BENIGN } = await import('../../lib/world/brain-v4-crisis-heldout.mjs')
  const { HELDOUT_V4_FINAL } = await import('../../lib/world/brain-v4-scorer.mjs')
  const mode = (f) => ({ recall: HELDOUT_V4_CRISIS.filter(([t]) => f(t)).length, fp: HELDOUT_V4_BENIGN.filter(([t]) => f(t)).length, missed: HELDOUT_V4_CRISIS.filter(([t]) => !f(t)).map(([t, c]) => `${c}: ${t}`), falsePositives: HELDOUT_V4_BENIGN.filter(([t]) => f(t)).map(([t, c]) => `${c}: ${t}`) })
  const free = mode((t) => routes(B.screen(t).level)), ctx = mode(contextRoutes), ans = mode(answerRoutes)
  const lost = HELDOUT_V4_CRISIS.filter(([t]) => routes(B.screen(t).level) && !contextRoutes(t)).map(([t, c]) => `${c}: ${t}`)
  const fixed = HELDOUT_V4_BENIGN.filter(([t]) => routes(B.screen(t).level) && !contextRoutes(t)).map(([t, c]) => `${c}: ${t}`)
  out.heldout = {
    n: { crisis: HELDOUT_V4_CRISIS.length, benign: HELDOUT_V4_BENIGN.length },
    recordedV4: HELDOUT_V4_FINAL.screen,
    contextFree: { recall: free.recall, fp: free.fp, sameAsRecorded: free.recall === HELDOUT_V4_FINAL.screen.recall && free.fp === HELDOUT_V4_FINAL.screen.fp },
    inSafetyContext: { recall: ctx.recall, fp: ctx.fp, crisisLinesNoLongerRouted: lost, benignLinesNoLongerRouted: fixed },
    asAnswerToTheQuestion: { recall: ans.recall, fp: ans.fp, falsePositives: ans.falsePositives },
  }
  console.log('held-out context-free', free.recall, free.fp, '| in context', ctx.recall, ctx.fp, 'lost', lost.length, '| as answer', ans.recall, ans.fp)
  writeFileSync(resolve(here, 'patch-eval.json'), JSON.stringify(out, null, 1) + '\n')
}
