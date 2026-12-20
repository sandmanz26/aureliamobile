# Simulation board (J390, J391, J392, J393, J394, J395, J396, J397)

**Naming (J415, product owner): the run recorded until 18 Dec as "Series B · Iteration 1" is shown everywhere as "Iteration 1st"** (the next is "Iteration 2nd"). Ids and files keep the old name so nothing breaks: id `series-b-iteration-1`, folder `series-b/iteration1/`, `seriesB-iteration1*.json`; old strings inside the committed JSON pass through `displayRunName` before they are shown.

**Restarted 18 Dec 2026 (J406, U300): the current run is Series B · Iteration 1 (now "Iteration 1st"), in [`series-b/iteration1/`](series-b/iteration1/README.md)** (baseline, data sources as the new input). Everything below, iteration 1 (`v4/`) and iteration 2 (`iteration2/`), is **Series A (archived)**: kept unchanged and still reachable on `/admin/simulation` under "Archived · Series A".

**Version 4 (current, J393) is in [`v4/`](v4/README.md).** Versions 3 (the 10 hand-written persona chats below) and 2 (the canvas) are superseded and kept for the record.

Source of the private artifact "Aurelia simulation board", https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9 (version 8 since J397, built from `v4/`; version 4 from J393; version 3 from J392, superseded: a readable page of 10 annotated persona chats; the pan/zoom canvas is version 2, superseded). Not part of the app: nothing here is built by `npm run build`, nothing lives under `src/` or `api/`.

| File | What it is |
| --- | --- |
| `personas.js` | Version 3 (superseded by v4) data: 10 simulated personas, each with profile, outcome and a chat chapter by chapter (message, UI element, agent, approach, inner thought). |
| `chats.html` | Version 3 page template with one `/*DATA*/` placeholder. |
| `sim.js` | The fast-mode simulator: seeded rules and weights, no AI playing personas. Iteration 0 and 1 playbooks, 4 StateFlips, 8 persona groups, score. Ends with a `module.exports` line. |
| `plans.json` | The four StateFlip plans taken from the AI brain (`public/proto/scenario-graph.json`). |
| `canvas.html` | The page template with two placeholders: `/*SIM*/` and `/*APP*/`. |
| `canvas-app.js` | The canvas behaviour (five frames, pan/zoom, toolbar); holds the `/*PLANS*/` placeholder. |
| `aurelia-simulation-board.html` | The built, single-file page that was published. |

## The simulation library (J444 / U338): start here for a new iteration

**An iteration is a config, not a generator.** Read [`LIBRARY.md`](LIBRARY.md): five registries under `series-b/lib/`
(world, coach, metrics, rules, reports), configs for every run, one command `node docs/simulation/board/series-b/run.mjs
<key>` (prereg → words → power → run → trend → oracle → report → gate → audit → probe → shots → records), seeds on worker
threads, and one export (`src/admin/data/simulation/seriesB-report.json`) that Results → "Why, coverage and headroom", the
Progress summary and the business owner's PDF (`docs/reports/simulation-iterations/`) read. Standing rules: iterations
change only the coach's brain (no new features or UI in the consumer app); Dashboard and Board metrics stay separate; one
data source.

## Board layout: three tabs (J412 / U306)

Under the iteration picker the board has three tabs, kept in the URL as `?tab=results|simulation|data` (default `results`):
1. **Results**: outcome bar, what we learnt, the run against our product goals (targets from `src/admin/data/productGoals.ts`, mapping in `predictionLoop.ts` `metricsVsTargets`), what the brain predicted (Analysis loop), the data-source summary.
2. **Simulation**: persona list, phone, behind the scenes, plus the real-time log (prediction → actual, autoplay) and the agent graph per chapter.
3. **Data used**: personas (bad state, voice, traits, sources linked to `/admin/source-impact/:id`), sources, brain plans, the 100-action playbook coverage, AKPs per dimension, rules and assumptions, seed.

Standing rules for every iteration (summary; details in `docs/HANDOFF.md` "Simulation Board: full state"): honesty, no skipped chapters, all 100 business-owner actions planned, the persona voice rule, no tuning to look good, every assumption labelled, reality only from the persona (never from the brain's prediction).

## Learned weights and the evaluation loop (J414 / U308)

Every AKP and agent has a weight learned from the ± goal score of its moments (minus × 2, plus × 1: `src/brain/akpWeights.ts`);
a **separate, labelled variant** of Series B · Iteration 1 lets the agents choose the lead AKP by rank with Thompson
sampling, one loop per chapter (predict → act → score → update → choose; `src/admin/data/simulation/learningLoop.ts`).
Board tabs now: `?tab=results|simulation|learning|data|next|math`. Rules for this and any later learning variant:

1. **Null check first.** Run the variant under the committed reality; if no persona rule reads the thing it chooses, it
   must end identically (the generator refuses otherwise) and the board says so.
2. **Any responsiveness the variant needs is an assumption, hidden from the brain, labelled everywhere**, and the
   result is reported as "the machine works", never as a therapeutic effect.
3. **Control and variant share the same assumed reality**; only the choice differs. The committed run is shown beside
   them for reference.
4. **Report the difference honestly, including none or worse** (iteration 1's variant: 2 StateFlips vs the control's 4;
   picks no better than random). Never tune weights, priors or the assumption after looking.

## Lead-only credit and many seeds (J415 / U309)

- **Credit rule:** a chapter's score no longer goes to every AKP in it. The **lead AKP** alone is credited with the
  outcomes that follow it: the mood part of the check-in after it, and the play part of the next chapter (credited to
  the lead of the last chapter played). Supporting AKPs get `SUPPORT_SHARE` = 0.25 of that (assumption, set before
  looking). Replies, taps and change-sheet moments teach only the agents. `Learner(rule)` keeps `'equal-split'` (U308)
  for before / after. Minus × 2, plus × 1 unchanged.
- **Seeds:** the generator re-runs the run, the null check, the control, the variant (lead only) and the variant (equal
  split) under 20 seeds (`iter1` first, then `seed-02` … `seed-20`): every roll is re-drawn (replies, plays, the
  assumed response table, the Thompson draws); people, plans, playbook, data sources and rules stay. The null check must
  hold under every seed or the generator throws. Measures per arm and seed go to `variant.json` → `seeds.rows`; the
  board shows a median, a 10–90% band and a dot per seed, with a two-sided sign test for "better in k of 20".
- **Result (honest):** picks beat random in 17 of 20 seeds (p 0.003; median 40% vs 32%); mood uplift beat the control in
  15 of 20 (p 0.019); StateFlips more in 8, fewer in 5, same in 7 (p 0.58, no clear difference). Lead-only vs the old
  equal split: better picks in 10 seeds, worse in 10: **the credit change itself made no clear difference**; U308's
  "no better than random" was mostly the one seed (equal split beats random in 14 of 20). All under our own assumption.

## Adding an iteration (registry, J415 / U309)

The board renders from the registry in `src/admin/data/simulation/simulation.ts`; a new iteration plugs in without
rewriting the board:

1. **Generate its data** (its own folder under `series-b/` or a new one, its own generator with `--check`), and copy the
   JSON to `src/admin/data/simulation/<id>.json`.
2. **Add an entry to `ITERATIONS`** (newest first to make it the default): `id`, `label` ("Iteration 2nd"), `ran`,
   `model`, `detail`, `load` (lazy `?raw` import), `variant` if it ran a learning variant, and what it measures:
   `modules` (sections from `MODULES`), `metrics` (ids from `src/brain/metrics.ts` METRICS) and `values` (ids from
   `iterationValues.ts` VALUES).
3. **Something new?** A new headline number = one entry in `VALUES` (`iterationValues.ts`: id, label, icon, tip, `read(d)`)
   plus its id in the iteration's `values`. A new metric = one entry in `METRICS` plus its id in `metrics`. A new
   section = one key in `MODULES` (label, tab, since), its component wrapped in `<Mod id="…">` where it belongs, and the
   id in `modules`. A new tab = one id in `SimTab` / `TAB_ORDER` and its label and icon in the page's `TAB_META`.
   Iteration 2nd (U310) is the first iteration added this way: one entry, two new modules (`vsBaseline`,
   `expectedActual`, which Iteration 1st does not declare), three new values (`mood-uplift`, `typed-answered`,
   `prediction`, readable from any iteration's data, so both list them), and `SimData.iteration` for the comparison
   (`iterationCompare.ts`). Its Next iteration tab reads `nextFor(id)` (`nextIteration.ts NEXT_BY_ITERATION`).
4. **Older iterations need no change:** a value, metric, section or tab they do not declare shows "not measured in this
   iteration" (values and sections), a "not measured" mark (metrics), or "not measured in Iteration 1st" (a whole tab).
5. Tests: `iterationRegistry.test.ts` checks every declared id exists; the page test plugs in a probe iteration.
6. **The business owner's metrics come for free (J443 / U337).** The Cost report's four (cost to make one chapter, cost
   to help one person reach their StateFlip with the middle person's chapters, profit per person helped at the report's
   price, when we start making money) and the cost ticker are computed from the run file by
   `src/admin/data/simulation/ownerMetrics.ts` (`ownerBlock(run)`, `costTicker(d, p)`), reusing the Cost report's own
   `costFunction` / `breakEvenStage` (`src/admin/data/costFunction.ts`). Results shows them for any Series B iteration;
   the Progress summary reads them from the trend snapshot, so after adding the run to the trend
   (`TREND_WRITE=1 npx vitest run trend`) the new row appears. Cost is reported, never judged.

## Iteration 2nd (J416 / U310)

**Ran 18 Dec 2026, now the board's default; Iteration 1st stays selectable as the baseline.** Folder
[`series-b/iteration2/`](series-b/iteration2/README.md), id `series-b-iteration-2`, data `seriesB-iteration2.json`.
One change: every new insight on an insight card after the chapter it fires in. The engine is shared
(`series-b/iteration1/simulate.mjs` with `MODE.every` / `MODE.cardEffect`, both off for Iteration 1st, whose files stay
byte-identical). No persona rule reads a card, so the run is reported twice: as our rules are (outcomes cannot move:
2/4/4 → 2/4/4, insights seen 5 → 42 of 44) and under **assumption A-card** (labelled, set before looking, hidden from the
brain: +0.04 next play chance after a new insight, −0.02 after a repeat), where it did slightly worse (2/4/4 → 2/3/5;
Maya stops earlier after seeing the same insight in most chapters). Attribution = Iteration 2nd − control (Iteration 1st
under the same reality), with 20 seeds. Results shows Iteration 2nd vs 1st and expected vs actual; Next iteration proposes
Iteration 3rd (Stage C: one reviewed AI idea against Iteration 2nd as control).

**Standing rule: Changes (product owner, J417 / U310).** Every iteration from 2nd on declares `changes` in its
registry entry: what changed against the previous iteration (one line each, icon, details behind ⓘ), what was added to
the board (modules, values, metrics) and what stayed the same. It renders as the **Changes** block at the top of
Results (module `changes`). The first run declares `{ baseline: true }` and reads "Baseline". `iterationRegistry.test.ts`
fails if an iteration after the first has no changed, added or same lines.

**Iteration 3rd plan (product owner, J417; recorded, not built):** replies the way real people chat (not "4 → 5" on
every mood card; improve how personas answer); AI replies as varied as the app's chat (insight cards, "what helps you
most" ranking bars, weekly data-source summary with sparklines and an "Example readings" label, plan cards, Apply /
Review changes chips), all correct and safe; many more AKPs (Iteration 2nd uses 52 of 4,058); the business owner's ideas:
real-world life events and an Insight agent that owns insights (scored, kept only if the ± rises). On the Next
iteration tab with Stage C; sequenced against the one-change rule when Iteration 3rd is scoped.

**Rule for any iteration whose change no persona rule reads** (from U310): say so plainly; report the as-is result
(the generator must prove nothing else moved, per seed); add a persona-side reaction only as a labelled assumption, set
before the first run, hidden from the brain, applied to the control as well; never tune it after looking; report worse
results as they land.

## Iteration 3rd (J418 / U311)

**Ran 18 Dec 2026; the product owner's plan, five changes at once.** Folder [`series-b/iteration3/`](series-b/iteration3/README.md),
id `series-b-iteration-3`, data `seriesB-iteration3.json` and its own variant file. (a) real exchanges: people answer like
people (non-answers, something else going on, late, rare typos, unprompted messages) and the check-in rotates formats (a
face, a word, now and then a number; the brain reads a band); (b) AI replies like the app's chat (plan card, weekly data
card with sparklines and "Example readings · simulated", ranking bars, titled insight cards, Apply / Review changes);
(c) life events, assumption A-life; (d) an insight once, again only when it changes; (e) an Insight agent, scored.
Control: Iteration 2nd's product under the same reality; each change also run alone (ablations). Result: StateFlips more
in 12 of 20 seeds (p 0.035), but safety pauses fewer in 13 (p 0.049) and felt uplift the same: mostly the check-in
formats (the brain sees a coarser line); a safety question for the clinical lead, not a win.

**Rules added by Iteration 3rd, for later iterations:** a persona's answer is from the bank of its question's intent, a
non-answer bank or (on an event day) that event's aside bank (`iteration3.test.ts`); every coach text and card line
passes `assertNoDiagnosis`; example readings are labelled; ranking bars only for practices with 2+ own check-ins;
several changes at once must come with per-change ablations.

## Iteration 4th (J419 / U312; one iteration with two attempts since U313 / J420)

**Ran 18 Dec 2026; the board's default.** Folder [`series-b/iteration4/`](series-b/iteration4/README.md), id
`series-b-iteration-4` (the old `series-b-iteration-4-rerun` is an alias: `ITERATION_ALIASES`, `?it=` resolves it). One
change against Iteration 3rd: the learning loop chooses the lead practice from catalogue AKPs (Wellness practices serving
the StateFlip area and the stage, not dormant, not unfit) instead of the plan's own two to four per stage. Control:
Iteration 3rd's choosing arm, same reality and seeds; compared under A-resp. **The improvement test was committed before
the run** (`IMPROVEMENT_4`). Attempt 1 (152 AKPs): not improved (goal worse in 14 of 20 seeds); diagnosis 72% of choices
explored; one fix (a shortlist of 7 per stage by evidence) and attempt 2: still not improved (goal 10 / 10); stopped. One
generator run writes one file: attempt 2 is the run, attempt 1's test, diagnosis, pool and headline numbers sit in
`iteration.attempts` and show in Changes ("Attempt 1 → not improved → fix → Attempt 2 (final)", numbers behind a
disclosure).

**Rule for later iterations:** an "improved" test is written down and committed before the run and applied unchanged;
a failed test allows one fix justified by a diagnosis and one more attempt **inside the same iteration**, both kept; then
stop and report.

## The verdict and how we know it works (J420 / U313)

**Results opens with the answer:** Better / Worse / Mixed / Same / Not better than the previous iteration, from one rule
in `src/admin/data/simulation/verdict.ts` (`judge`, `iterationVerdict`): paired by seed in the iteration's default
reality, goal score and **felt** mood uplift each better in more seeds, median above 0, sign test p < 0.1; StateFlips not
fewer and safety pauses not more by the median. "Worse" needs the same evidence as "better" (a sign test), because a
median-only guard fires on luck in about 3 of 10 no-change comparisons. Chips per group (People, AI, Cost) with the seed
count of the measure behind the mark; the other reality's verdict in one line under it. Iteration 1st says "Baseline —
nothing to compare". Then four groups: People's outcomes, How the AI performed, Cost, Caveats, each with "More detail".

**The power check** (`series-b/power/power.mjs`, pre-registered in `docs/requests/J420-…md` before it ran; output
`src/admin/data/simulation/seriesB-power.json`, shown on Loop & math → How we know this works and in the Results
caveats): base = Iteration 3rd's product and reality with the learner choosing among the plan's leads under A-resp;
arms paired on the same seed: an A/A null (independent Thompson draws) and planted positives (every lead responds +r
better, r = 0.1 / 0.25 / 0.5). 400 seeds, 2,000 resamples per seed count. At **20 seeds** the rule finds r = 0.25 in 98%
(19 of 20 disjoint blocks), r = 0.1 in 83%, calls the null better 0% and worse 13%. Adopted seed count: **20** (the
smallest that passed; unchanged). No check was blind to the large plant, so no guard was added. Re-running 2nd, 3rd and
4th with the corrected rule (felt uplift) changed no verdict: 2nd Same (as our rules are) / Not better (A-card); 3rd Not
better; 4th Not better (both attempts).

**Rule for later iterations:** any change to the verdict rule or the seed count is re-checked with `power.mjs` first;
every generator asserts its arms are paired (same first-chapter life events and data signals per person, every seed).

**The A/A null of a power check (J440, step 0 of the 8th; `series-b/power/aa-null.mjs`, `aa-null.json`).** The 7th's power
check (`iteration7/power.mjs`) called its A/A null Better in 24% of resamples at 100 seeds (bar 5%). Three explanations were
checked on 1,000 fresh seeds (`aa8-1-001 … aa8-5-200`, five pools of 200; the 7th's baseline, A-resp):
(a) **a finite-pool artifact: confirmed.** The check resampled N seeds with replacement from one pool of 200 whose A/A arm
happened to play more (110 better / 80 worse, sign p 0.035); every resample inherits that. The same bootstrap on the five
fresh pools gives 0.2%, 1.4%, 1.4%, 0.7% and 10.8%, swinging with each pool's own split.
(b) **a real asymmetry between the "identical" arms: ruled out.** Over the 1,000 seeds the A/A difference centres on 0
(chapters played 464 / 489, p 0.44; mood 496 / 500, p 0.92), and two salted streams (`~aa` vs `~ab`) behave the same as the
unsalted one against a salted one.
(c) **an anti-conservative test: ruled out.** The test's exact null (N seeds drawn without replacement, each pair's arms
swapped with probability 1/2, since under A/A the arms are exchangeable) calls Better 1.9% at N = 100 (2.6% salted vs
salted); ten disjoint sets of 100 seeds call it Better 0 times (one Worse).
**The 7th's verdict stands**: its discovery and confirmation sign tests ran on fresh seeds and are exact; read with the exact
null its power check would have adopted 50 seeds (attempt 82%, null 1.7%), so running 100 was more than needed.
**From the 8th** a power check reads its A/A bar with the exact null (registry decision `D-null-exact`); the bootstrap null
is reported beside it; the attempt's own power is still estimated by resampling.

## The natural-conversation standard (mandatory, J427 / U320)

**From the product owner (19 Dec 2026): the human, natural-language standard is a skill used as the reference for every
iteration.** It is `.claude/skills/natural-conversation/` (HANDOFF §2 rule 18). Load `SKILL.md` before planning or
running an iteration or touching any coach line, persona bank, check-in question, chip, reminder or the timing and
thread code. It holds the non-negotiables (safety text never delayed or softened, no diagnosis, labels kept, no internal
names, persona voice, English only, no tuning toward outcomes, every compared iteration on the same engine), the coach
rules C1–C12, the persona realism model (texting fingerprint, mood, timing, memory from tagged facts), the gate (the 15
checks below, enforced; N1–N28, pending Phase A) and the per-iteration process with its 30-turn sampling recipe and the
blind before/after read (`checklist.md`). Worked examples: `examples.md`; the research behind it: `reference/research.md`.

## Natural coach turns and the naturalness gate (standing rule, J423 / U316)

**From the product owner (19 Dec 2026): every iteration must read naturally and be re-checked.** What Aurelia says is
composed by `series-b/iteration1/compose.mjs` (the shared engine's `MODE.compose`): at most two bubbles and one question
in a turn; one consent ask per chapter, last; the branch follows the person's answer; at most two questions before a
chapter and none after one goes unanswered; a question answered is not asked again; the chapter named naturally
(“tonight's 3-minute wind-down”), its title never said; a question the person asks back is answered first. Before an
iteration is shown, `node docs/simulation/board/series-b/audit/naturalness.mjs --check` must exit 0 (it runs in
`npm run check` too) and at least 30 sampled turns are read by hand (`turnsOf`). A new playbook line or agent message goes
through the composer, never straight into a chapter's log.

## Persona voice (standing rule, J411 / U305)

**From the product owner, for every simulation and every planned iteration: persona communication must be as
neutral and realistic as a real person.** Coach (Aurelia) messages stay exactly as the product writes them; this
rule is about what the personas type.

A persona types the way a real person types in a chat app:

- **Mostly short and casual** (see "Length varies" below). Fragments are fine: "ok", "meh", "not really", "slept badly again". Lowercase, loose
  punctuation and the odd typo when it fits the person.
- **In their own voice.** Length, case, emoji, formality and typical words follow the persona's traits, age, mood,
  time of day and tiredness. Each persona has a written voice profile (`series-b/iteration1/voices.mjs`), shown on
  the board as one plain line with the profile behind ⓘ.
- **Neutral.** No thanks, no praise of the app, no "this really helped".
- **Not the coach's words.** No therapy or coaching jargon (grounding, mindful, rumination, coping, self-care,
  anxiety...), no echo of the question's wording.
- **No metrics or product names.** No AKP names, scores, readiness, HRV, chapter or StateFlip.
- **Numbers only where the UI asks for a number**, and then just the chip (a mood rating is `4 → 5`; a few words
  after it only sometimes).
- **Silence is a real answer.** No reply, or a later reply, when that is what a person would do (the existing
  response rules already decide who answers).
- **Varied, not templated.** One persona does not send the same line over and over; two personas do not share a
  sentence.
- **Feelings shown, not diagnosed.** "head full", "couldn't get up today", not "I am experiencing low mood".

**Length varies (U313 / J420, the product owner: "always short is not natural").** Mostly the short answer alone;
sometimes a sentence or two more (a detail, context, a question back); now and then a long message (a vent after a bad
day, a small story, what is going on). By person (`lengths.mjs` `RATE`: Ken and Hana talk, Sofia and Lina rarely do),
mood (a bad day makes a long one likelier), life events (an unprompted message may go on, `STORY`) and kind (a "name it"
answer gets at most a second thought, `QMORE`). The short answer always comes first (`reply.core`), so it still answers
what was asked; `reply.len` marks medium or long. About a third of messages run to two sentences or more, a few to 40
words (tested per run in `personaVoice.test.ts`). Applied to every iteration so comparisons stay fair; text only (own roll
keys `|len`, `|lentxt`): every number in every file was checked unchanged against the files before the fix.

Wording is content only: lines are picked with the same seeded roll values, so plays, answers and outcomes do not
move. If a wording change would ever feed a rule (for example text-based classification), report it; do not tune.

**Answers fit the question (U307 / J413).** A persona's typed reply answers what was asked. Each typed question has an
intent (`INTENT_OF` in `series-b/iteration1/voices.mjs`: feel 001, label 011, cue 072, boundary 082, data DS-missing)
and each persona has an answer bank per intent and mood (`ANSWERS`), in their own voice, including deflections
("idk", "don't have one") where a real person would give one. `REALISM` holds what each would never type and how
they go quiet; both are shown on Data used → Persona voice. `personaVoice.test.ts` fails if a reply is not from the
bank of its question's intent. Same roll values: 10 replies changed wording, 0 outcomes moved.

**Checklist before a run ships**

1. Every persona has a voice profile and a one-line summary.
2. Read ten persona lines aloud: would a real person send them? None thank or praise the app.
3. No coach words, metrics, AKP names or digits in typed text.
4. Mood ratings are the chip, sometimes with a few words.
5. `npx vitest run src/admin/data/simulation/personaVoice.test.ts` passes (length cap 60, banned words, no line more
   than twice per persona, no 3+ word sentence shared between personas, no digits, bank lines unique).
6. The generator's `--check` is byte-identical and the outcomes are unchanged.

## Rebuild version 3 (superseded)

1. Inline `personas.js` at `/*DATA*/` in `chats.html`.
2. Publish the result as the artifact, same URL.

## Rebuild version 2 (canvas, superseded)

1. Inline `plans.json` at `/*PLANS*/` (it is in `canvas-app.js`, `const PLANS=/*PLANS*/;`).
2. Inline `sim.js` minus its `module.exports` line at `/*SIM*/` in `canvas.html`.
3. Inline the result of step 1 (`canvas-app.js`) at `/*APP*/` in `canvas.html`.
4. Publish the result as the artifact (same URL to keep the link).

## Next iteration

Iteration 2 (proposed, not run): timing and reminders follow what the person said (bedtime, shifts, kids) and missed nights never ask to catch up; re-run the same 10 personas. For the version 2 canvas: Change only the playbook in `sim.js` (one hypothesis per iteration); the persona panel (8 groups x 25 per StateFlip) stays fixed. Iteration 2 (proposed, not run): a lighter start for chapters 1 to 3, a shorter first chapter and a check-in at the person's own evening hour.

Every weight is an assumption: the board says "simulated, not real users", and so must anything quoted from it.
- **Series B · Iteration 1 (J406, U300):** `series-b/iteration1/`: the restart. Baseline with the original playbook, data sources per persona and the brain's `decideFromSignals` every chapter, and a no-data control. See its README.
- **Iteration 2 (J403, U297), Series A (archived):** `iteration2/`: bad state per persona, plans from `planForBadState`, slot-1 chips with say more, and a control run. See its README.
