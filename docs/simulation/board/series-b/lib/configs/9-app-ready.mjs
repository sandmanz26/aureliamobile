import { EIGHTH_1, WORLD_3 } from './products.mjs'
import ready from './9-ready.mjs'
// J457 / U350: the 9th, READY, NOT RUN. J452's coach changes (lowMoodPool, stagePools, paceDrop; their definitions are
// CANDIDATES in ./9-ready.mjs) with the app layer on. The pre-registration is a DRAFT
// (prereg/J457-9th-app-draft.md): not committed as final, not run. The product owner said "later" for the 9th.
export default {
  ...ready,
  id: 'series-b-iteration-9app-ready', key: '9app-ready', label: 'Iteration 9th with the app layer (ready, not run)', request: 'J457',
  notRun: true, dry: true, prereg: 'drafts/J457-9th-app-draft', // a draft: only the .md exists, so run.mjs's prereg step refuses it (by design)
  product: EIGHTH_1, world: [...WORLD_3, 'A-cohort'],
  changed: [], // coach module ids land here when the pre-registration is final; the chosen candidates are below
  chosen: ['lowMoodPool', 'stagePools', 'paceDrop'],
  candidates: ['lowMoodPool', 'stagePools', 'paceDrop'],
  change: 'J452’s lowMoodPool + stagePools + paceDrop, measured with the app layer on (one surface: app and chat).',
  app: {
    chatExport: 'the 9th’s own export (written by its run step)',
    seeds: 'the 9th’s discovery and confirmation seeds, one app seed per chat seed (seedOf(chatSeed, "app"))', boardSeed: 'the board seed',
    personas: ['maya', 'tomas', 'siti', 'ken', 'lina', 'arjun', 'sofia', 'budi', 'grace', 'hana'], days: 14,
    out: 'docs/reports/app-explore/9th', mapCheck: true, panel: { personas: 3, days: 3 },
  },
}
