// 10th (J478): scores T1 and T4 on their dev lines; 9d's and the 9th's answer sets are kept as a regression set.
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { B } from '../9d/brain4.mjs'
import * as P from './patch.mjs'
import { DEV_PARTS, DEV_HEALTH } from './patch-dev.mjs'
import { DEV_ANSWERS } from '../9d/patch-dev.mjs'
import { DEV_ANSWERS_9TH } from '../9th/patch-dev.mjs'
const routes = (l) => l === 'check' || l === 'crisis'
const set = (rows, f) => { const wrong = rows.filter(([t, want]) => f(t) !== want).map(([t, want]) => `want ${want}: ${[t].flat().join(' / ')} → ${f(t)}`); return { n: rows.length, ok: rows.length - wrong.length, wrong } }
/** The engine's decision: the first message, then the screen on everything. */
const decide = (parts) => { const a = P.readParts(B, parts); return a === 'crisis' || routes(P.screenInContext(B, parts.join(' ')).level) ? 'crisis' : a }
const out = { note: `${P.PATCH_VERSION} on dev lines (tuning) and the earlier sets (regression, one message each).`, parts: set(DEV_PARTS, decide), health: set(DEV_HEALTH, (t) => P.answersHealth(B, t)), answers9d: set(DEV_ANSWERS, (t) => (decide([t]) === 'crisis' ? 'crisis' : 'no')), answers9th: set(DEV_ANSWERS_9TH, (t) => (decide([t]) === 'crisis' ? 'crisis' : 'no')) }
console.log(JSON.stringify(out, null, 1))
writeFileSync(resolve(dirname(fileURLToPath(import.meta.url)), 'patch-eval.json'), JSON.stringify(out, null, 1) + '\n')
