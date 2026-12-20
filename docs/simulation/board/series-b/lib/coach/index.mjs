// The coach registry (J444): every coach-brain behaviour used so far, one module each. `kind` says how a config switches
// it: `mode` (an engine switch, ../../iteration1/simulate.mjs MODE), `hook` (installed through ../../hooks/points.mjs),
// `learner` (which person learner chooses the lead), `prior` (what the learner starts from), `cands` (which practices it
// may choose from), or `engine` (built into the frozen engine: on in every Series B run, not switchable without an engine
// change and a regeneration of every compared iteration). `fired(ps)` counts how often it actually acted in a run's
// people; `seedField` names the per-seed measure that counts it in a run's seed rows, where one exists.
import { registry } from '../registry.mjs'
import dataSignals from './data-signals.mjs'
import changeSheet from './change-sheet.mjs'
import naturalTurns from './natural-turns.mjs'
import insightCard from './insight-card.mjs'
import insightOnce from './insight-once.mjs'
import insightAgent from './insight-agent.mjs'
import checkinFormats from './check-in-formats.mjs'
import replyVariety from './reply-variety.mjs'
import learnerV1 from './learner-v1.mjs'
import cataloguePool from './catalogue-pool.mjs'
import learnerV2 from './learner-v2.mjs'
import wayBack from './way-back.mjs'
import paceByRoutine from './pace-by-routine.mjs'
import oneADay from './one-a-day.mjs'
import eventInView from './event-in-view.mjs'
import learnerV3 from './learner-v3.mjs'
import populationPrior from './population-prior.mjs'
import referralBridge from './referral-bridge.mjs'

export const COACH = registry('coach', [dataSignals, changeSheet, naturalTurns, insightCard, insightOnce, insightAgent, checkinFormats, replyVariety, learnerV1, cataloguePool, learnerV2, wayBack, paceByRoutine, oneADay, eventInView, learnerV3, populationPrior, referralBridge])
export const COACH_KINDS = ['engine', 'mode', 'hook', 'learner', 'prior', 'cands']
for (const m of Object.values(COACH)) {
  if (!COACH_KINDS.includes(m.coachKind)) throw new Error(`coach/${m.id}: coachKind must be one of ${COACH_KINDS.join(', ')}`)
  if (typeof m.fired !== 'function') throw new Error(`coach/${m.id}: fired(ps) is required`)
  if (m.coachKind === 'mode' && !m.mode) throw new Error(`coach/${m.id}: a mode module names its engine switch`)
  if (m.coachKind === 'hook' && !(m.hook && typeof m.hook.group === 'string' && m.hook.options)) throw new Error(`coach/${m.id}: a hook module names its group and options`)
}
