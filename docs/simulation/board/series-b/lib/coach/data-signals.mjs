import { countBy } from '../read.mjs'
// Iteration 1st (J406): the brain reads each person's connected sources every chapter (decideFromSignals).
export default {
  id: 'data-signals', title: 'Reads the person’s connected data every chapter (insight, shorter chapter, reminder time, ask)', since: '1st', request: 'J406',
  coachKind: 'engine', what: 'src/admin/data/signalRules.ts decideFromSignals, run each chapter on the recent example readings',
  fired: (ps) => countBy(ps, (c) => c.data?.decisions?.length ?? 0), firedLabel: 'decisions from data',
}
