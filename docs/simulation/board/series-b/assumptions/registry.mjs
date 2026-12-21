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
const A2 = await import('../iteration5b/attempt2.mjs')
const A8 = await import('../iteration8/attempts.mjs')
const voices3 = await import('../iteration3/voices3.mjs')
const PSY = await import('../lib/world/persona-psychology.mjs')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const LL = await server.ssrLoadModule('/src/admin/data/simulation/learningLoop.ts')
const AW = await server.ssrLoadModule('/src/brain/akpWeights.ts')
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
const PL3 = await server.ssrLoadModule('/src/admin/data/simulation/personLearner3.ts')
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
      {
        id: 'A-pace', since: 'J438 (20 Dec 2026), 5th attempt 2', where: 'docs/simulation/board/series-b/iteration5b/attempt2.mjs',
        what: 'Pace by routine: a reminder or way back never lands in the person’s busy window; it is sent AFTER_BUSY minutes after it. Our rules read a reminder in the busy window only for a person whose trait says so (Siti: the persona rule’s −0.10 on a day after a miss); moved out of it, that existing term no longer applies (CLASH_LIFT, the term undone, no new number). Sensitivity: the arm zeroPace moves the reminder and keeps the term (the effect at zero).',
        values: { CLASH_LIFT: A2.CLASH_LIFT, AFTER_BUSY: A2.AFTER_BUSY, sensitivityArm: 'zeroPace' },
      },
      {
        id: 'A-day', since: 'J438 (20 Dec 2026), 5th attempt 2', where: 'docs/simulation/board/series-b/iteration5b/attempt2.mjs',
        what: 'One chapter a day: a chapter the plan puts on the day the last one was played (or earlier) is offered NEXT_DAY later. No new probability: no term of the play rule reads the calendar; days move which life events (A-life) and night-shift weeks a chapter meets. Sensitivity: the arm paceOnly (the way back and pace without it).',
        values: { NEXT_DAY: A2.NEXT_DAY, sensitivityArm: 'paceOnly' },
      },
      {
        id: 'L-v3', since: 'J439 (20 Dec 2026), 7th attempt 1 (pre-registered with prereg/J439-iteration7-attempt1.json and pushed before any run)', where: 'src/admin/data/simulation/personLearner3.ts',
        what: 'Not an assumption about people: the product change of the 7th’s attempt 1, the learner the coach chooses practices with. L-v2’s estimate (the same reward, model and priors), but it picks the highest posterior mean + OPTIMISM × sd, with no stay rule; ties by the caller’s Thompson uniforms (no new roll). No new modelled effect, so no sensitivity arm: it acts only through A-resp (unchanged), and as our rules are the arms end identically (checked on every seed).',
        values: { OPTIMISM: PL3.OPTIMISM, stay: 'none' },
      },
      {
        id: 'A-cohort', since: 'J440 (20 Dec 2026), 8th attempt 1 (registered in its own commit before prereg/J440-iteration8-attempt1.json)', where: 'docs/simulation/board/series-b/iteration8/attempts.mjs',
        what: 'The earlier people a population prior learns from (COHORTS cohorts of ten) are like the measured ten: the same needs and profiles, their own days, answers, play, life events and own part of A-resp re-rolled under their own seed (<seed>~w<k>), and they live in the same world: each practice’s shared part of A-resp is the measured seed’s. Sensitivity: transfer false (the shared part re-rolled too, so nothing they taught carries), reported, never judged.',
        values: { COHORTS: A8.COHORTS, earlierPeople: A8.COHORTS * 10, seeds: '<seed>~w1 … ~w<COHORTS>', ids: '<id>~w<k>', sensitivityArm: 'transfer: false' },
      },
      {
        id: 'A-psych', since: 'J448 (21 Dec 2026): registered; OFF in every run (1st to 8th); a future iteration turns it on (lib/configs/9-psych.mjs, ready, not run)', where: 'docs/simulation/board/series-b/lib/world/persona-psychology.json (traits, profiles, coefficients) and persona-psychology.mjs (the formula)',
        what: 'Each persona’s Big Five traits (0–100; z = (score − 50) / 50) shift how often they answer a typed question (talk) and a tap (tap) and how long a chapter can be before it feels long (maxMin), by fixed linear coefficients, clamped; trust in AI adds to talk. Derived for the composer and timing, not read by the engine yet: reply length, reply latency, disclosure and the chance the person opens a chapter (asks first). MBTI is a label only and drives nothing. The coefficients follow the direction of published trait–language findings (docs/simulation/research/persona-psychology.md); their size is our assumption. Sensitivity: every coefficient at 0 with the module ON (lib/configs/psych-bridge.mjs) regenerates the 8th’s attempt 1 byte for byte; reported, never judged.',
        values: { beta: PSY.PSYCH.beta, betaAi: PSY.PSYCH.betaAi, clamp: PSY.PSYCH.formula.clamp, opensShare: PSY.PSYCH.formula.opensShare, sensitivityArm: 'beta: zero' },
      },
    ],
    // J434: decisions that set how an iteration is judged, read from the code the same way (not assumptions about people).
    decisions: [
      {
        id: 'D-rule-v3', by: 'the product owner', since: 'J434 (20 Dec 2026)', where: 'src/admin/data/simulation/verdict.ts (RULE3, judge3); pre-registered in docs/simulation/board/series-b/prereg/J434-rule-v3.json',
        what: 'Asked what a retention change like Iteration 5th is judged on from the next iteration, the product owner answered “Mood dan retensi” (mood and retention). Verdict rule version 3 from Iteration 7th: mood per person and retention (chapters played per person) are co-primaries under Holm; Better when one is clearly better and the other held; guards end outcome and safety pauses. Iterations 1st to 6th keep their rule v2 verdicts.',
        values: { version: V.RULE3.version, from: V.RULE3.from, alpha: V.RULE3.p, coPrimaries: V.RULE3.coPrimaries, guards: V.RULE3.guards, moodMargin: V.RULE3.moodMargin },
      },
      {
        id: 'D-rule-v3.1', by: 'the lead, as head of product (the product owner delegated it: “the best, and in line with the business owner’s goal”)', since: 'J438 (20 Dec 2026), open item O81', where: 'src/admin/data/simulation/verdict.ts (RULE3_1, judge31); pre-registered in docs/simulation/board/series-b/prereg/J438-5th-attempt-2.json',
        what: 'Rule version 3, amended: the safety-pause guard reads safety pauses per chapter played (a rate, per arm and seed), the count shown beside it. A count penalises a retention gain (more chapters played, more pauses, though no chapter is riskier), which blocks the business owner’s goal of more people coming back; a rate still guards that each chapter is not riskier. Power-checked again (power/power3.mjs, rate). Still to be confirmed by the clinical lead (a note under O79, not a blocker). 1st to 6th keep their verdicts; 5th and 6th show a post-hoc rule v3.1 line, labelled.',
        values: { amendment: V.RULE3_1.amendment, careGuard: V.RULE3_1.careGuard, version: V.RULE3_1.version, alpha: V.RULE3_1.p, coPrimaries: V.RULE3_1.coPrimaries, guards: V.RULE3_1.guards, moodMargin: V.RULE3_1.moodMargin },
      },
      {
        id: 'D-7-good', by: 'the lead, as head of product, told to the product owner (“repeat with different parameters until the result is good”)', since: 'J439 (20 Dec 2026)', where: 'docs/simulation/board/series-b/prereg/J439-iteration7-attempt1.{md,json}; iteration7/simulate.mjs',
        what: 'How the 7th to 10th are run: good = Better under rule v3.1 against the current best product on fresh discovery seeds AND on fresh confirmation seeds of the same size; each attempt a new pre-registered hypothesis, three at most per iteration; never the same comparison on other seeds, a changed analysis or assumed effect, or dropped seeds. A change acting only through which practice leads is judged under A-resp (as J430), our rules reported as the null check.',
        values: { attemptsMax: 3, confirmation: 'same size, fresh', rule: '3.1' },
      },
      {
        id: 'D-O84', by: 'the lead, as head of product (the product owner: nothing needs asking)', since: 'J440 (20 Dec 2026), open item O84 closed', where: 'docs/simulation/board/series-b/prereg/J440-iteration8-attempt1.{md,json}; WORK-JOURNAL O84',
        what: 'From the 8th each iteration is judged primarily under A-resp (each person responds differently to each practice): as our rules are no product change can move mood by construction, and per-person difference between practices is the premise of the personalisation. Every verdict also reports our rules as the null check; the board labels A-resp as an assumption the real pilot must verify (the pilot logs which practice each check-in follows).',
        values: { primary: 'assumed (A-resp)', nullCheck: 'asIs (our rules)', from: 8 },
      },
      {
        id: 'D-null-exact', by: 'the lead, as head of product', since: 'J440 (20 Dec 2026), step 0', where: 'docs/simulation/board/series-b/power/aa-null.mjs (aa-null.json); iteration8/power.mjs',
        what: 'A power check’s A/A null is read with the test’s exact null (N seeds drawn without replacement, each pair’s arms swapped with probability 1/2), not by resampling one finite pool with replacement, which carries that pool’s chance A/A difference into every resample (the 7th’s 24% at N = 100; five fresh pools 0.2% to 10.8%; the exact null 1.9%, and the 7th re-read with it would have adopted 50, not 100). The bootstrap null is reported beside it. The attempt’s own power is still estimated by resampling.',
        values: { null: 'exact (swap, without replacement)', reported: 'bootstrap', from: 8 },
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
