import { countBy } from '../read.mjs'
// Iteration 4th (J419): the learner chooses the lead from catalogue practices, not only the plan's own.
const own = (p) => new Set(Object.values(p.plan?.leadAkps ?? {}).filter(Boolean).map((a) => a.id))
export default {
  id: 'catalogue-pool', title: 'Chooses the lead practice from the catalogue, not only the plan’s own', since: '4th', request: 'J419',
  coachKind: 'cands', cands: 'pool', what: 'iteration4/arms.mjs makePools / poolCands',
  fired: (ps) => countBy(ps, (c, p) => ((c.choice?.pool ?? []).some((id) => !own(p).has(id)) ? 1 : 0)), firedLabel: 'choices with a catalogue practice in the pool', seedField: 'poolMean',
}
