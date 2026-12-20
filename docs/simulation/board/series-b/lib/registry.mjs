// The simulation library (J444): five registries an iteration is assembled from instead of a hand-written generator.
//
//   world    who the run is about and what reality they live in: personas, needs, life events, data sources, realities
//   coach    the coach-brain behaviours, each switchable from a config (hooks, learner, population prior, …)
//   metrics  what a run is measured on (mood, retention, end outcome, …, the business owner's cost metrics)
//   rules    how a step is judged (rule v2, v3, v3.1, the exact null, sign tests and Holm, confirmation)
//   reports  what is written after a run (verdict, trend, summary, owner metrics, Coverage, Why)
//
// Every entry is one small module (`export default { id, title, … }`), checked here when its registry loads: an id, a
// one-line title, a `since` (the iteration or request that brought it), and `request` (the journal id) plus `aRow` (the
// business owner's ask, A-row) where one applies. Add a business-owner request = add one module to the right folder,
// list it in that folder's index.mjs, reference its id in a config (./configs/). See ../../LIBRARY.md.
export const KINDS = ['world', 'coach', 'metrics', 'rules', 'reports']

/** Checks the entries of one registry and returns them as an id → entry map (insertion order kept). */
export function registry(kind, entries) {
  if (!KINDS.includes(kind)) throw new Error(`unknown registry ${kind}`)
  const out = {}
  for (const e of entries) {
    const where = `${kind}/${e?.id ?? '?'}`
    if (!e || typeof e.id !== 'string' || !/^[a-zA-Z0-9][\w.-]*$/.test(e.id)) throw new Error(`${where}: an entry needs an id`)
    if (out[e.id]) throw new Error(`${where}: duplicate id`)
    if (typeof e.title !== 'string' || !e.title || e.title.includes('\n') || e.title.length > 120) throw new Error(`${where}: a one-line title (≤ 120 characters) is required`)
    if (typeof e.since !== 'string' || !e.since) throw new Error(`${where}: since (the iteration or request that brought it) is required`)
    if (e.request !== undefined && !/^J\d{3}$/.test(e.request)) throw new Error(`${where}: request must be a journal id (J###)`)
    if (e.aRow !== undefined && e.aRow !== null && !/^A\d+$/.test(e.aRow)) throw new Error(`${where}: aRow must be an A-row id (A###) or null`)
    out[e.id] = Object.freeze({ kind, ...e })
  }
  return Object.freeze(out)
}

/** One entry by id, or a clear error naming the registry. */
export const pick = (reg, id) => {
  const e = reg[id]
  if (!e) throw new Error(`no ${Object.values(reg)[0]?.kind ?? 'registry'} module "${id}"; known: ${Object.keys(reg).join(', ')}`)
  return e
}
