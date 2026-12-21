// A product = the coach modules a config switches on (J444). This turns a list of coach ids (../coach) plus the world's
// reality switches (../world) into what the frozen engine runs: the engine mode, the hooks, the learner, the prior and
// the practices it may choose from. Nothing here rolls a number: the same list always builds the same arm.
import { COACH } from './coach/index.mjs'
import { pick } from './registry.mjs'
import { WORLD } from './world/index.mjs'

/** The engine switches no module sets (../../chain.mjs OFF). */
export const MODE_KEYS = ['every', 'cardEffect', 'life', 'real', 'formats', 'variety', 'once', 'agent']
/** Hook groups in the order they are combined (the way back first, as 5th attempt 2). */
export const HOOK_ORDER = ['wayback', 'lifeview', 'chat-engine']

export function resolveProduct(ids, worldIds = [], opts = {}) {
  const mods = ids.map((id) => pick(COACH, id))
  const learners = mods.filter((m) => m.coachKind === 'learner')
  if (learners.length !== 1) throw new Error(`a product needs exactly one learner module (has ${learners.map((m) => m.id).join(', ') || 'none'})`)
  const priors = mods.filter((m) => m.coachKind === 'prior')
  if (priors.length > 1) throw new Error('at most one prior')
  const mode = Object.fromEntries(MODE_KEYS.map((k) => [k, false]))
  for (const m of mods) if (m.coachKind === 'mode') mode[m.mode] = true
  let psych = null
  for (const id of worldIds) { const w = pick(WORLD, id); if (w.mode) mode[w.mode] = true; if (w.psych) psych = { ...(opts.psych ?? {}) } }
  const groups = {}
  for (const m of mods.filter((x) => x.coachKind === 'hook')) groups[m.hook.group] = { ...(groups[m.hook.group] ?? {}), ...m.hook.options }
  for (const g of Object.keys(groups)) if (!HOOK_ORDER.includes(g)) throw new Error(`unknown hook group ${g}`)
  return {
    ids: [...ids], mods, mode, groups,
    learner: learners[0].learner, cohorts: priors[0]?.options.cohorts ?? 0, prior: priors[0] ?? null,
    cands: mods.some((m) => m.coachKind === 'cands') ? 'pool' : 'own',
    has: (id) => ids.includes(id),
    // J448: the persona psychology world module (OFF unless the config's world lists it; null keeps 1st–8th as they were).
    psych,
  }
}

/**
 * The hooks factory of a product on a loaded engine (L: ./engine.mjs). One group alone is installed as it is; the way
 * back with the chat engine is combined exactly as 5th attempt 2 (`A2.combine`), the way back with the life view as the
 * 6th (`LV.combine`); a new mix needs its own combiner and a bridge check (LIBRARY.md), so it throws until it has one.
 */
export function hooksOf(product, L) {
  const make = { wayback: (o) => L.W.hooks(o), lifeview: (o) => L.LV.hooks(o), 'chat-engine': (o) => L.A2.hooks(o) }
  const gs = HOOK_ORDER.filter((g) => product.groups[g])
  if (!gs.length) return () => null
  if (gs.length === 1) return () => make[gs[0]](product.groups[gs[0]])
  const key = gs.join('+')
  const combine = { 'wayback+chat-engine': L.A2.combine, 'wayback+lifeview': L.LV.combine }[key]
  if (!combine) throw new Error(`no combiner for hook groups ${key}: add one and prove it with a bridge check`)
  return () => combine(...gs.map((g) => make[g](product.groups[g])))
}

/** The learner class a product chooses with. */
export const learnerOf = (product, L) => ({ 'L-v2': L.PL.PersonLearner, 'L-v3': L.PL3.PersonLearnerV3 })[product.learner] ?? (() => { throw new Error(`learner ${product.learner} is not runnable on the attempt template`) })()
