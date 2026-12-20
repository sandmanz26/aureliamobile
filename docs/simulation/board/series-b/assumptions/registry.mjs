// Simulation board: the assumption registry (J430, roast fix 5). Every labelled assumption the Series B iterations
// live under, with the exact values the engine uses today, committed in its OWN commit before any run that relies on it
// (standing rule from J430: an assumption, or a ground-truth definition, is committed alone before the run; an engine
// change is a different commit). The audit (../audit/audit.mjs) re-reads the values from the code and fails when they
// drift from ASSUMPTIONS.json, so an assumption cannot change quietly inside an engine or data commit.
//
//   node docs/simulation/board/series-b/assumptions/registry.mjs           writes ASSUMPTIONS.json from the code
//   node docs/simulation/board/series-b/assumptions/registry.mjs --check   exits 1 if the code no longer matches it
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const target = resolve(here, 'ASSUMPTIONS.json')

const life = await import('../iteration3/life.mjs')
const voices3 = await import('../iteration3/voices3.mjs')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const LL = await server.ssrLoadModule('/src/admin/data/simulation/learningLoop.ts')
const AW = await server.ssrLoadModule('/src/brain/akpWeights.ts')
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
await server.close()
// A-card lives in the engine file; read its two constants as text so this script does not run the engine.
const engine = readFileSync(resolve(here, '../iteration1/simulate.mjs'), 'utf8')
const num = (name) => { const m = new RegExp(`export const ${name} = (-?[0-9.]+)`).exec(engine); if (!m) throw new Error(`${name} not found`); return Number(m[1]) }

export function registry() {
  return {
    note: 'Assumptions are ours, set before looking and hidden from the brain. Values are read from the code; the audit fails if the code drifts from this file. Change one only in its own commit, before the run that uses it.',
    assumptions: [
      {
        id: 'A-resp', since: 'U308 (d4f6336, 18 Dec 2026)', where: 'src/admin/data/simulation/learningLoop.ts',
        what: 'Each person reacts to each lead AKP with a fixed r in −1…+1: RESP_SHARED of it shared by everyone (the AKP), the rest the person’s own; seeded by `resp|akp|<id>` and `resp|<person>|<id>`. Adds RESP_MOOD × r to the mood lift of a chapter that AKP leads and RESP_PLAY × r to the chance of playing the next chapter.',
        values: { RESP_MOOD: LL.RESP_MOOD, RESP_PLAY: LL.RESP_PLAY, RESP_SHARED: LL.RESP_SHARED, rollKeys: ['resp|akp|<akpId>', 'resp|<personId>|<akpId>'] },
      },
      {
        id: 'A-card', since: 'U310 (93468c7, 18 Dec 2026)', where: 'docs/simulation/board/series-b/iteration1/simulate.mjs',
        what: 'After a played chapter whose cards showed an insight the person had not seen, the next play chance moves by CARD_NEW; if every insight shown was a repeat, by CARD_REPEAT.',
        values: { CARD_NEW: num('CARD_NEW'), CARD_REPEAT: num('CARD_REPEAT') },
      },
      {
        id: 'A-life', since: 'U311 (52c3bf0, 18 Dec 2026)', where: 'docs/simulation/board/series-b/iteration3/life.mjs',
        what: '2 or 3 life events per person from their story, placed by the seed from day START_FROM over START_SPAN days; on an event day the play chance, the mood before and the typed-answer chance move by the event’s fixed effect; the person tells the coach with a chance raised by TELL_EXTRA up to TELL_MAX.',
        values: { EFFECT: life.EFFECT, EVENTS: life.EVENTS, START_FROM: life.START_FROM, START_SPAN: life.START_SPAN, TELL_EXTRA: life.TELL_EXTRA, TELL_MAX: life.TELL_MAX },
      },
      {
        id: 'A-voice', since: 'U311 (52c3bf0, 18 Dec 2026)', where: 'docs/simulation/board/series-b/iteration3/voices3.mjs',
        what: 'How people answer (content and timing only, own roll keys): non-answers, answering something else on event days, rare typos, late replies, an unprompted message when an event starts. Proven content only by a null check under every seed.',
        values: { STYLE: voices3.STYLE, FORMATS: voices3.FORMATS, READING: voices3.READING },
      },
      {
        id: 'L-v1', since: 'U308 / U309 (18 Dec 2026)', where: 'src/brain/akpWeights.ts, src/admin/data/simulation/learningLoop.ts',
        what: 'The learner Iterations 1st to 4th (attempts 1 and 2) choose with: a Beta weight per AKP shared by everyone, lead-only credit against the brain’s adaptive forecast, minus counted NEG_WEIGHT times in the evidence, Thompson sampling. Kept unchanged for every file that already used it.',
        values: { NEG_WEIGHT: AW.NEG_WEIGHT, POS_WEIGHT: AW.POS_WEIGHT, POINTS_PER_OBS: AW.POINTS_PER_OBS, PRIOR_A: AW.PRIOR_A, PRIOR_B: AW.PRIOR_B, SUPPORT_SHARE: LL.SUPPORT_SHARE },
      },
    ],
    // J434: decisions that set how an iteration is judged, read from the code the same way (not assumptions about people).
    decisions: [
      {
        id: 'D-rule-v3', by: 'the product owner', since: 'J434 (20 Dec 2026)', where: 'src/admin/data/simulation/verdict.ts (RULE3, judge3); pre-registered in docs/simulation/board/series-b/prereg/J434-rule-v3.json',
        what: 'Asked what a retention change like Iteration 5th is judged on from the next iteration, the product owner answered “Mood dan retensi” (mood and retention). Verdict rule version 3 from Iteration 7th: mood per person and retention (chapters played per person) are co-primaries under Holm; Better when one is clearly better and the other held; guards end outcome and safety pauses. Iterations 1st to 6th keep their rule v2 verdicts.',
        values: { version: V.RULE3.version, from: V.RULE3.from, alpha: V.RULE3.p, coPrimaries: V.RULE3.coPrimaries, guards: V.RULE3.guards, moodMargin: V.RULE3.moodMargin },
      },
    ],
  }
}

const json = `${JSON.stringify(registry(), null, 1)}\n`
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? 'check: the code matches ASSUMPTIONS.json' : 'check: the code DIFFERS from ASSUMPTIONS.json')
  process.exit(same ? 0 : 1)
}
writeFileSync(target, json)
console.log('wrote', target, json.length, 'bytes')
