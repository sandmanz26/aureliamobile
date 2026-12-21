// J448: the ten personas' psychology (MBTI as a label, Big Five as the operative variables, an AI-interaction profile)
// and the formula that maps traits to communication parameters (assumption A-psych, ../../assumptions/ASSUMPTIONS.json).
// OFF in iterations 1st to 8th (not in their `world`). A config that lists 'persona-psychology' in its world turns it on;
// `psych: { beta: 'zero' }` keeps it on with every mapping at zero (the bridge check: byte-identical to the 8th).
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const PSYCH = JSON.parse(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), 'persona-psychology.json'), 'utf8'))
const KEYS = ['O', 'C', 'E', 'A', 'N']
const clamp = (x, [lo, hi]) => Math.min(hi, Math.max(lo, x))
const r2 = (x) => Math.round(x * 100) / 100
const r3 = (x) => Math.round(x * 1000) / 1000
export const zOf = (b5) => Object.fromEntries(KEYS.map((k) => [k, (b5[k] - 50) / 50]))
const dot = (w, z) => KEYS.reduce((t, k) => t + (w?.[k] ?? 0) * z[k], 0)

/** The mapping with every coefficient at zero (the bridge check and the sensitivity reading's zero point). */
export function zeroBeta(src = PSYCH) {
  return { beta: Object.fromEntries(Object.entries(src.beta).map(([p, w]) => [p, Object.fromEntries(Object.keys(w).map((k) => [k, 0]))])), betaAi: Object.fromEntries(Object.keys(src.betaAi).map((k) => [k, 0])) }
}
export const mappingOf = (opts) => (opts?.beta === 'zero' ? zeroBeta() : { beta: PSYCH.beta, betaAi: PSYCH.betaAi })

/** Deltas and derived parameters for one persona (`base`: its engine numbers talk, tap, maxMin). Pure. */
export function paramsOf(id, base, M = mappingOf()) {
  const p = PSYCH.people[id]
  if (!p) throw new Error(`persona-psychology: no profile for ${id}`)
  const z = zOf(p.bigFive), t = (p.ai.trust - 0.5) * 2
  const d = { talk: dot(M.beta.talk, z) + M.betaAi.talk * t, tap: dot(M.beta.tap, z), maxMin: dot(M.beta.maxMin, z) }
  const C = PSYCH.formula.clamp
  return {
    delta: { talk: r3(d.talk), tap: r3(d.tap), maxMin: r3(d.maxMin) },
    applied: {
      talk: d.talk === 0 ? base.talk : r2(clamp(base.talk + d.talk, C.talk)),
      tap: d.tap === 0 ? base.tap : r2(clamp(base.tap + d.tap, C.tap)),
      maxMin: d.maxMin === 0 ? base.maxMin : clamp(Math.round(base.maxMin + d.maxMin), C.maxMin),
    },
    derived: {
      replyLenMul: r3(Math.exp(dot(M.beta.lenLog, z))),
      latencyMul: r3(Math.exp(dot(M.beta.latLog, z))),
      disclosure: r3(clamp(p.ai.disclosure + dot(M.beta.disclosure, z), [0, 1])),
      opensChapter: r3(clamp(PSYCH.formula.opensShare * p.ai.writesFirst * Math.exp(dot(M.beta.opensLog, z) + M.betaAi.opensLog * t), [0, 0.25])),
    },
  }
}

/** Set the engine personas' talk / tap / maxMin from the mapping; returns the function that restores them. A parameter
 *  whose delta is exactly 0 is never written, so a zero mapping leaves every object untouched. */
export function applyPsych(personas, opts) {
  const M = mappingOf(opts)
  const saved = []
  for (const P of personas) {
    const { applied } = paramsOf(P.id, P, M)
    for (const k of ['talk', 'tap', 'maxMin']) if (applied[k] !== P[k]) { saved.push([P, k, P[k]]); P[k] = applied[k] }
  }
  return () => { for (const [P, k, v] of saved.reverse()) P[k] = v }
}

/** Coverage of the persona set: MBTI types of 16, and each trait's range. */
export function psychCoverage() {
  const ps = Object.values(PSYCH.people)
  const types = [...new Set(ps.map((p) => p.mbti))].sort()
  const ALL = ['E', 'I'].flatMap((a) => ['S', 'N'].flatMap((b) => ['T', 'F'].flatMap((c) => ['J', 'P'].map((d) => a + b + c + d))))
  const spread = Object.fromEntries(KEYS.map((k) => { const v = ps.map((p) => p.bigFive[k]); return [k, { min: Math.min(...v), max: Math.max(...v) }] }))
  return { types, of: 16, missing: ALL.filter((t) => !types.includes(t)), spread }
}

export default {
  id: 'persona-psychology', title: 'Persona psychology: MBTI label, Big Five traits, AI-interaction profile (A-psych)', since: '9th', request: 'J448', worldKind: 'people', assumption: 'A-psych',
  psych: true,
  zero: { beta: 'zero', label: 'A-psych at zero: every trait mapping is 0, the personas as written' },
}
