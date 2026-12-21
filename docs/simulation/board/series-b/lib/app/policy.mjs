// J457 / U350 (READINESS item 2): the tap policy per person, from the J448 persona psychology (Big Five, AI-interaction
// profile; lib/world/persona-psychology.json) and the natural-use parameters (J456). Every weight is a formula of the
// traits written here and copied into the app manifest (FORMULAS), never tuned toward an outcome.
//
// Natural-use parameters: J456 owns them (docs/simulation/app-explore/natural-use.json, per persona). Until that file
// exists, `naturalUseOf` derives the same fields from the traits (DERIVED below, labelled `source: 'derived (J457)'`);
// when it exists its values win, field by field, and the source says so. The runner reads only this interface.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
export const PSYCH_FILE = resolve(here, '../world/persona-psychology.json')
export const NATURAL_USE_FILE = resolve(here, '../../../../app-explore/natural-use.json')

const z = (score) => (score - 50) / 50
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
const r2 = (x) => Math.round(x * 1000) / 1000

/** The formulas, as written in the manifest. z_k = (score − 50) / 50. */
export const FORMULAS = {
  openness: 'explore = clamp(0.5 + 0.35·z_O, 0.1, 0.9): weight of a screen not seen yet, and the chance of a detour after the goal',
  conscientiousness: 'finish = clamp(0.5 + 0.35·z_C, 0.1, 0.9): goes straight to the goal; lowers mis-taps and skipped check-ins',
  neuroticism: 'fragile = clamp(0.5 + 0.35·z_N, 0.1, 0.9): leaves after a dead tap; rage taps when patience is low',
  extraversion: 'social = clamp(0.5 + 0.35·z_E, 0.1, 0.9): community, share and invite taps',
  agreeableness: 'accept = clamp(0.5 + 0.35·z_A, 0.1, 0.9): takes the coach’s suggestion (Play from the coach moment)',
  patience: 'patience = clamp(0.55 − 0.2·z_N + 0.15·z_C, 0.15, 0.9); wait budget = patience × 60 s',
  misTap: 'misTap = clamp(0.06 − 0.04·z_C + 0.02·z_N, 0.01, 0.12) per tap',
  typesFirst: 'typesFirst = ai.writesFirst × (0.6 + 0.8·ai.trust): types in the ask dock or chat instead of tapping a chip',
  readsWhy: 'readsWhy = clamp(ai.trust + 0.2·z_O, 0, 1): opens a Why? or a detail before acting',
  openFromReminder: 'openFromReminder = clamp(0.35 + 0.3·accept + 0.2·finish − 0.15·fragile, 0.1, 0.9)',
  habitOpen: 'habitOpen = clamp(0.08 + 0.12·explore + 0.08·finish, 0.02, 0.35): opens on a day with no chapter',
  wpm: 'reading speed 230 wpm × (1 + 0.1·z_O)',
}

/** What J456's natural-use file is expected to carry per persona (the interface). */
export const NATURAL_USE_FIELDS = ['openFromReminder', 'habitOpen', 'misTap', 'patience', 'typesFirst', 'readsWhy', 'wpm', 'sessionsCap']

let PSYCH = null
export function psych() {
  if (!PSYCH) PSYCH = JSON.parse(readFileSync(PSYCH_FILE, 'utf8'))
  return PSYCH
}
let NU = undefined
export function naturalUseFile() {
  if (NU === undefined) NU = existsSync(NATURAL_USE_FILE) ? JSON.parse(readFileSync(NATURAL_USE_FILE, 'utf8')) : null
  return NU
}

/** The policy of one board persona (id as in persona-psychology.json: maya, tomas, …). */
export function policyOf(pid) {
  const P = psych().people[pid]
  if (!P) throw new Error(`no persona psychology for ${pid}`)
  const b = P.bigFive, ai = P.ai
  const zO = z(b.O), zC = z(b.C), zE = z(b.E), zA = z(b.A), zN = z(b.N)
  const explore = clamp(0.5 + 0.35 * zO, 0.1, 0.9), finish = clamp(0.5 + 0.35 * zC, 0.1, 0.9)
  const fragile = clamp(0.5 + 0.35 * zN, 0.1, 0.9), social = clamp(0.5 + 0.35 * zE, 0.1, 0.9), accept = clamp(0.5 + 0.35 * zA, 0.1, 0.9)
  const derived = {
    patience: clamp(0.55 - 0.2 * zN + 0.15 * zC, 0.15, 0.9),
    misTap: clamp(0.06 - 0.04 * zC + 0.02 * zN, 0.01, 0.12),
    typesFirst: clamp(ai.writesFirst * (0.6 + 0.8 * ai.trust), 0, 1),
    readsWhy: clamp(ai.trust + 0.2 * zO, 0, 1),
    openFromReminder: clamp(0.35 + 0.3 * accept + 0.2 * finish - 0.15 * fragile, 0.1, 0.9),
    habitOpen: clamp(0.08 + 0.12 * explore + 0.08 * finish, 0.02, 0.35),
    wpm: Math.round(230 * (1 + 0.1 * zO)),
    sessionsCap: 3,
  }
  const file = naturalUseFile()?.personas?.[pid] ?? null
  const use = {}
  for (const k of NATURAL_USE_FIELDS) use[k] = file && typeof file[k] === 'number' ? file[k] : derived[k]
  return {
    pid, mbti: P.mbti,
    traits: Object.fromEntries(Object.entries({ explore, finish, fragile, social, accept }).map(([k, v]) => [k, r2(v)])),
    use: Object.fromEntries(Object.entries(use).map(([k, v]) => [k, r2(v)])),
    source: file ? 'natural-use.json (J456)' : 'derived (J457) until J456 lands',
  }
}
