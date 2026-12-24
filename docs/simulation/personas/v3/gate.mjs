// The gate of persona set v3 (J501): every check of v2's gate (frozen, run on all twenty-six), then P1 to P6 for the
// behaviour. The bands are ours and were set while the formulas were tuned: they keep the set where it is and prove nothing
// about real people. The pilot's own numbers replace them.
import { PERSONAS_V2 } from '../v2/lib.mjs'
import { runGate } from '../v2/gate.mjs'
import { OFF_DAYS, PERSONAS_V3, TEMPER } from './behaviour.mjs'
import { PEOPLE_V3 } from './people.mjs'
import { measure } from './measure.mjs'
import { playerPromptV3 } from './player.mjs'
import { FORBIDDEN_IN_PROMPT } from '../v2/player.mjs'
export const BANDS = {
  came: [0.5, 0.75, 'P1 opens the app on half to three quarters of the first eight days, as a group'], cameSpread: [0.12, 1, 'P1 and people differ in it'],
  answered: [0.6, 0.85, 'P2 answers some questions, not all'], played: [0.4, 0.65, 'P3 plays about half of what is offered'], missed: [0.08, 0.25, 'P4 leaves some check-ins open'],
  betterRange: [0.3, 1, 'P5 what helps one does not help another'], stillWeek8: [0.3, 0.6, 'P6 between app-store use and a paid trial by week eight'],
}
export const SIZE = [22, 30]
export function gateV3() {
  const findings = []
  const n = PERSONAS_V2.length
  try { PERSONAS_V2.push(...PEOPLE_V3); const F = runGate(); for (const x of (Array.isArray(F) ? F : F.findings)) if (!(x.q === 'Q5' && /personas \(target/.test(x.msg))) findings.push(`${x.q} ${x.id}: ${x.msg}`) } finally { PERSONAS_V2.length = n }
  if (PERSONAS_V3.length < SIZE[0] || PERSONAS_V3.length > SIZE[1]) findings.push(`Q5 set: ${PERSONAS_V3.length} people`)
  for (const p of PERSONAS_V3) {
    const T = TEMPER[p.id]
    if (!T || !OFF_DAYS[p.id]) findings.push(`P0 ${p.id}: no temper or rhythm`)
    else if (T.likes.some((x) => T.avoids.includes(x))) findings.push(`P0 ${p.id}: likes what they avoid`)
    const t = playerPromptV3(p.id)
    for (const w of FORBIDDEN_IN_PROMPT) if (new RegExp(`\\b${w}\\b`, 'i').test(t)) findings.push(`Q9 ${p.id}: “${w}”`)
    if (/undefined|\$\{/.test(t)) findings.push(`Q9 ${p.id}: unfilled`)
  }
  const m = measure().v3all, v = { came: m.came.mean, cameSpread: m.came.spread, answered: m.answered.mean, played: m.played.mean, missed: m.missed.mean, betterRange: m.better.hi - m.better.lo, stillWeek8: m.stillWeek8.mean }
  for (const [k, [lo, hi, why]] of Object.entries(BANDS)) if (v[k] < lo || v[k] > hi) findings.push(`${why}: ${v[k]} outside ${lo}–${hi}`)
  return { checks: 'v2’s Q1–Q9 on all twenty-six people, then P0–P6', findings, values: v }
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) { const g = gateV3(); console.log(g); process.exit(g.findings.length ? 1 : 0) }
