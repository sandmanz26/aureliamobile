// Simulation board: the frozen engine (J430, roast fix 1). Every compared iteration (both arms, every seed, the power
// check, the learner test) runs on the conversation engine of commit 37ddcf2 (J429's natural layer, Phase A + B). This
// script hashes the engine's files; ENGINE.json was written at the freeze and the audit fails if any file changes.
// A later engine change is a new freeze: new ENGINE.json in its own commit, and every compared iteration regenerated.
//
//   node docs/simulation/board/series-b/prereg/engine.mjs           writes ENGINE.json
//   node docs/simulation/board/series-b/prereg/engine.mjs --check   exits 1 if a frozen file changed
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const target = resolve(here, 'ENGINE.json')
const I1 = 'docs/simulation/board/series-b/iteration1'
export const ENGINE_FILES = [
  ...readdirSync(resolve(root, I1)).filter((f) => f.endsWith('.mjs')).sort().map((f) => `${I1}/${f}`),
  'docs/simulation/board/series-b/iteration3/life.mjs',
  'docs/simulation/board/series-b/iteration3/voices3.mjs',
  'docs/simulation/board/v4/templates.mjs',
  'docs/simulation/board/v4/personas.mjs',
  'docs/simulation/board/iteration2/badStates.mjs',
  'src/admin/data/akps.ts',
  'src/admin/data/badStatePlan.ts',
  'src/admin/data/chapterRepetition.ts',
  'src/admin/data/checkInSteer.ts',
  'src/admin/data/signalRules.ts',
  'src/admin/data/simulation/learning.ts',
  'src/admin/data/simulation/learningLoop.ts',
  'src/admin/data/simulation/personaSignals.ts',
  'src/admin/data/simulation/predictionLoop.ts',
  'src/admin/data/simulation/timeline.ts',
  'src/brain/akpWeights.ts',
  'src/brain/analysis.ts',
  'src/brain/goalScore.ts',
  'src/v14/proto/scenarioGraph.ts',
]
const sha = (f) => createHash('sha256').update(readFileSync(resolve(root, f))).digest('hex')
export const manifest = () => ({
  frozen: '37ddcf2',
  what: 'J429 natural conversation engine (Phase A + B): the engine every compared iteration runs on from J430. Iteration generators (iteration2–4/simulate.mjs), the verdict rule and the power check are not the engine.',
  // J435: re-frozen for words and rendering only (the product owner's third screenshot). Every outcome, verdict input and
  // power number is identical to the 37ddcf2 freeze (strip-compare); proof and the list of what moved in prereg/J435-refreeze.md.
  // J436: re-frozen again for words, turn-taking and timing only (the product owner, a fourth time: "no chat that is strange
  // or makes no sense"). Outcome-identical to 37ddcf2 and to J435 (strip-compare); proof in prereg/J436-refreeze.md.
  refrozen: [
    { on: '2026-12-20', ref: 'J435', kind: 'words only, outcome-identical to 37ddcf2', proof: 'docs/simulation/board/series-b/prereg/J435-refreeze.md' },
    { on: '2026-12-20', ref: 'J436', kind: 'words, turn-taking and display timing only, outcome-identical to 37ddcf2 and J435', proof: 'docs/simulation/board/series-b/prereg/J436-refreeze.md' },
    // J438: the naturalness gate on every seed (the lead's decision on O83). Words, rendering and display timing only;
    // outcome-identical to 37ddcf2, J435 and J436 (strip-compare); proof in prereg/J438-refreeze.md.
    { on: '2026-12-20', ref: 'J438', kind: 'words, rendering and display timing only (the gate on every seed), outcome-identical to 37ddcf2, J435 and J436', proof: 'docs/simulation/board/series-b/prereg/J438-refreeze.md' },
    // J439 (step 0 before Iteration 7th): the read of 5th attempt 2: a plan change told with the next offer, a word back before a
    // statement, time-of-day words that fit the hour, a no that takes a beat (N18). Outcome-identical (strip-compare); proof in
    // prereg/J439-refreeze.md.
    { on: '2026-12-20', ref: 'J439', kind: 'words, rendering and display timing only (the read of 5th attempt 2; N18), outcome-identical to 37ddcf2, J435, J436 and J438', proof: 'docs/simulation/board/series-b/prereg/J439-refreeze.md' },
    // J440 (step 0 and the gate on every seed of the 8th): no filler bridge before a referral, a reaction to an aside, a due
    // event before the cue preview, Siti's dinner line. Outcome-identical (strip-compare); proof in prereg/J440-refreeze.md.
    { on: '2026-12-20', ref: 'J440', kind: 'words only (the 7th\'s read; the gate on every seed of the 8th), outcome-identical to 37ddcf2, J435, J436, J438 and J439', proof: 'docs/simulation/board/series-b/prereg/J440-refreeze.md' },
    // J446 (the naturalness recap of 1st to 8th): a short answer is not said back twice (N55). Outcome-identical
    // (strip-compare); proof in prereg/J446-refreeze.md.
    { on: '2026-12-20', ref: 'J446', kind: 'words only (the naturalness recap of 1st to 8th: a short answer is not said back twice, N55), outcome-identical to 37ddcf2 and every re-freeze since', proof: 'docs/simulation/board/series-b/prereg/J446-refreeze.md' },
    // J452 (the before-9th list, N-a to N-d and four more words): outcome-identical (strip-compare); proof in prereg/J452-refreeze.md.
    { on: '2026-12-21', ref: 'J452', kind: 'words only (the before-9th list: the clock-or-tomorrow question by need, notes that answer how they feel, the cue after a told disruption, weekday and "again" words, two rewritten coach lines, the late-workout card in a night worker\'s terms), outcome-identical to 37ddcf2 and every re-freeze since', proof: 'docs/simulation/board/series-b/prereg/J452-refreeze.md' },
    // J456 (the texting-norms read): the “…, then.” tic capped (N60) and careful typists' lowercase starts removed (N61); outcome-identical (strip-compare); proof in prereg/J456-refreeze.md.
    { on: '2026-12-21', ref: 'J456', kind: 'words only (the “…, then.” acknowledgement at most three times a person, then their words without it; a careful typist\'s slip is a missing full stop, never a lowercase start), outcome-identical to 37ddcf2 and every re-freeze since', proof: 'docs/simulation/board/series-b/prereg/J456-refreeze.md' },
  ],
  files: Object.fromEntries(ENGINE_FILES.map((f) => [f, sha(f)])),
})
const json = `${JSON.stringify(manifest(), null, 1)}\n`
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? `check: engine unchanged since its last freeze (${manifest().frozen}${manifest().refrozen?.length ? `, words re-frozen ${manifest().refrozen.at(-1).ref}` : ''}; ${ENGINE_FILES.length} files)` : 'check: the engine CHANGED since its freeze')
  process.exit(same ? 0 : 1)
}
writeFileSync(target, json)
console.log('wrote', target, ENGINE_FILES.length, 'files')
