import { EIGHTH_1, WORLD_3 } from './products.mjs'
// READY candidates for the 9th (J452, the product owner: "fix the list before running the 9th so nothing is missed").
// NOT RUN: no pre-registration committed as a run's, no power check, no seeds. Each candidate is one switch, so the 9th's
// pre-registration chooses one (or an ablation set) and says what may move: every one of them changes outcomes, which is
// why none was folded into the words-only fixes. The draft is prereg/J452-9th-ready-draft.md. All read the knowledge graph
// (graph/graph.json; its version goes into the run's manifest with usedByRun: true).
export const CANDIDATES = {
  // M6/M7 (item 3): low mood picks from practices that serve low mood. The catalogue tags SF-EMO-01 by matching words, so it
  // offers "Low-key lighting" and one script; the reviewed edges (graph/reviewed-edges.json) give 14 named practices.
  lowMoodPool: {
    what: 'Low mood’s candidate pool comes from the graph’s reviewed need → practice edges (14 named practices), never from the word-matched catalogue tags.',
    module: 'catalogue-pool', option: { source: 'graph.poolForNeed', need: 'low-mood' },
    mayMove: ['mood (low-mood people)', 'retention'], byteIdenticalWhen: 'the pool is the plan’s own leads (the 8th)',
  },
  // Item 5: every stage offers at least three named practices (13 chapters a run had a choice between two).
  stagePools: {
    what: 'A stage’s pool is all of its named leads, padded to three from the need’s reviewed named practices (graph.stageLeads + poolForNeed).',
    module: 'catalogue-pool', option: { minPool: 3 },
    pools: {
      'anxiety|moderate|*#mood': ['WS-F11', 'WS-H1', '+WS-M2'], 'stress|moderate|body-tension#mood': ['WS-F11', 'WS-H5', '+WS-M2'],
      'sleep|moderate|*#mood (ch 1–2 offered 2 of 3)': ['WS-LU-01', 'WS-LU-02', '+WS-BL-02'], 'low-mood|*#mood (ch 1–2 offered 2 of 3)': ['WS-TQ016', 'WS-C3-03', '+WS-F26'],
    },
    mayMove: ['which practice leads chapters 1–2', 'mood under A-resp'], byteIdenticalWhen: 'minPool 2',
  },
  // M9 (item 2): pace by routine never lifts a retry day. Diagnosis: the only clash term in the world is Siti's (a reminder
  // in the kids' bedtime), and the data-signals brain already moves her reminder to 21:45, outside it, before A-pace looks
  // (seriesB-iteration8a1.json siti: "the brain moved the reminder to 21:45 … so no clash"); the module's 6 moves are other
  // people's reminders, which no rule reads. Two honest fixes, pick one in the pre-registration:
  paceDrop: { what: 'Drop pace-by-routine from the product as inert under our rules (display only); the board keeps its moved reminders as words.', module: 'pace-by-routine', option: { off: true }, mayMove: [], byteIdenticalWhen: 'always (it never acted)' },
  paceWorld: {
    what: 'A-pace-2 (new world assumption, pre-registered with its sensitivity at zero): a reminder inside anyone’s busy window is half-seen, −0.05 on that retry day, for every person with a busy window; pace then lifts it back by moving the reminder.',
    module: 'pace-by-routine', assumption: { id: 'A-pace-2', values: { BUSY_MISS: -0.05, LIFT: 0.05 }, sensitivity: 'BUSY_MISS 0 (byte-identical to the 8th)' },
    code: 'iteration5b/attempt2.mjs hooks.attempt(): today it lifts only when `clash` (Siti’s trait); A-pace-2 passes the reminder time and routine.busy so the term applies to every busy window. Engine change: new roll keys none (the play roll is the same draw; only p moves).',
    mayMove: ['retention (Lina, Sofia, Budi, Hana)'],
  },
  // L-v1 (item 2): it did act. It ran in the learned-weights variant arm (72 choices in the 1st, 92 in the 3rd), never in
  // the shown as-is arm the audit read; in the 2nd it is listed but no variant was run. Fixed read-side (learner-v1.mjs
  // firedOn: 'variant', audit/mapping.mjs); the 9th does not use L-v1 (L-v3 + population prior are the current best).
  learnerV1: { what: 'Read-side fix only (done in J452): the audit reads L-v1 where it ran. Nothing for the 9th.', mayMove: [] },
  // M11 (item 4): the fifth need, foggy head, as ready pieces (lib/world/ready/fog.mjs, gated by fog-check.mjs).
  fogPerson: {
    what: 'An eleventh person, Noor (foggy head, moderate, afternoons): a world change, so both arms carry her; the comparison stays the product’s change.',
    world: 'lib/world/ready/fog.mjs', gate: 'lib/world/ready/fog-check.mjs', mayMove: ['every cohort number (11 people, not 10)'],
    before: 'add NEW_PLAIN_NAMES to PLAIN_NAME through the phrasebook words step; give her the engine persona record (v4/personas.mjs) and her routine (timeline.ts ROUTINES).',
  },
}

export default {
  id: 'series-b-iteration-9ready', key: '9ready', n: 9, attempt: 0, label: 'Iteration 9th (ready candidates, not run)', folder: 'iteration9',
  template: 'attempt-vs-best', request: 'J452', rule: 'v3.1', notRun: true, dry: true,
  seeds: { discovery: 'dev9rdy', confirmation: 'dev9rdyc', n: 4 },
  baseline: '8a1', product: EIGHTH_1, world: [...WORLD_3, 'A-cohort'], changed: [], graph: 'docs/simulation/board/series-b/graph/graph.json',
  candidates: Object.keys(CANDIDATES),
  reality: { judged: 'A-resp', null: 'asIs' },
  change: 'Not chosen yet: the 9th’s pre-registration picks from CANDIDATES (lowMoodPool, stagePools, paceDrop or paceWorld, fogPerson).',
  text: { against: 'the 8th’s attempt 1', judgedNote: 'Not run.', assumptions: [], asIsNote: 'Not run.', assumedNote: 'Not run.' },
}
