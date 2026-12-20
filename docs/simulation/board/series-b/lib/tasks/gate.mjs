// The naturalness gate on one seed (J444), for ./../gate.mjs on worker threads: the arm an iteration's file shows, rebuilt
// at this seed exactly as ../../audit/seeds.mjs builds it (../../audit/seedArms.mjs), linted by the same gate. Returns the
// findings, the rate readings and the people (the cohort's rate checks pool every seed's people in the main thread).
import { readFileSync } from 'node:fs'
import * as MA from '../arms.mjs'
import * as PR from '../products.mjs'
import * as PB from '../../audit/phrasebook.mjs'
import * as CO from '../../iteration1/coach.mjs'

let S = null
const committed = new Map()
export async function prepare() {
  S = await import('../../audit/seedArms.mjs')
}
export function gateSeed(_L, { n, seed }, { verify = true, verbose = false, keepPeople = true }) {
  const { E, G, ARMS, fileOf, h, hn } = S
  E.setSeed(seed)
  const ps = JSON.parse(JSON.stringify(ARMS[n]()))
  if (seed === 'iter1' && verify) {
    if (!committed.has(n)) committed.set(n, JSON.stringify(JSON.parse(readFileSync(fileOf(n), 'utf8')).personas))
    if (JSON.stringify(ps) !== committed.get(n)) throw new Error(`Iteration ${n}: the arm rebuilt at seed iter1 differs from the committed file: this gate would lint something else`)
  }
  const d = { personas: ps }
  const r1 = G.lintRun(d, h, { examplesPerCheck: verbose ? 6 : 2 })
  const r2 = G.lintNatural(d, hn, { examplesPerCheck: verbose ? 6 : 2 })
  E.setSeed('iter1')
  return {
    counts: r1.counts, examples1: r1.examples,
    checks: Object.fromEntries(Object.entries(r2.checks).map(([k, v]) => [k, { value: v.value, pass: v.pass }])), examples2: r2.examples,
    ...(keepPeople ? { ps } : {}),
  }
}

/** The phrasebook PRE-check of one seed (J444): every template the attempt's phone would show (as our rules are, the
 *  board's convention) on a planned seed, before any verdict run. Returned as [side, key, count, people]. */
let wordsArms = null
export function wordsSeed(L, { seed }, args) {
  const key = JSON.stringify(args.products)
  if (wordsArms?.key !== key) wordsArms = { key, M: MA.makeArms(L, { base: PR.resolveProduct(...args.products.base), attempt: PR.resolveProduct(...args.products.attempt) }) }
  L.E.setSeed(seed)
  const ps = JSON.parse(JSON.stringify(wordsArms.M.attempt(false)))
  L.E.setSeed('iter1')
  const found = new Map()
  PB.extract({ personas: ps }, { ...S.h, eventGist: CO.EVENT_GIST }, found)
  return [...found.values()].map((e) => [e.side, e.key, e.n, [...e.people]])
}
