# App exploration · dry run, not the 9th (J457 / U350; re-run J458 / U351)

The 8th's product (`EIGHTH_1`, unchanged) and its chat thread, plus the app layer (`series-b/lib/app/`), end to end
through `run.mjs app-dry` on development seeds. **Not an iteration, no verdict, no pre-registration.** Proves the 9th
can run with the app layer on. Simulated people, not real users.

Config: `docs/simulation/board/series-b/lib/configs/app-dry.mjs`. Chat side: the 8th's board seed
(`seriesB-iteration8a1.json`, read only, hash unchanged). App seeds: `devapp1`…`devapp4`, 10 people × 14 days each.
Board view: `/admin/simulation?tab=simulation&app=app-dry` (the phone switches between the real app and the chat).

**J458 re-run** (the product owner: "close the remaining readiness"): the map now reads the real state (`map.mjs` pass
2b: `/home#new`, /start's two questions as `/start#time` and `/start#plan`, Begin, the next evening's coach card and
the person's own chat), people answer /start from their own need and length and reach the chapter by "Begin chapter #"
or "Play tonight", J456's back rate is rolled on every screen, and the panel replays each person's days on one page.
J457's numbers are kept in git history (`git show c5354bd:docs/reports/app-explore/app-dry/README.md`).

## J461 re-run: the gaps closed and a second reading pass (dry run, not the 9th)

The product owner: "the U5 decision can wait; first perfect the behaviour." The model now also follows
`.claude/skills/natural-app-use/` §3.7–3.12: banner blindness from the map's look, going back for something seen on an
earlier day (a forgetting curve), slow network (lognormal latency, an assumption; re-tap, give up), text size (the map
now keeps every element's position and size; 1.3× text stretches the page), thumb zones and slips from the measured
size, and the reading pass's fixes (no scroll-and-tap on one millisecond, no fixed gaps, an opening load, idle glances,
accidental touches, a pause before a commit, a peek at Progress, weekend and habit-time rhythm, fatigue, reading what
is on the glass). New rolls come from a third seeded stream. `app-map.json` regenerated with geometry (keys, edges and
counts unchanged: 53 screens, 30 routes, 768 elements, 455 edges); `map.mjs --check` matched on the first read. Logs:
`run-mjs.j461.log` (part 1, with the map check; stops at `app` on U5 as it must), `run-mjs.j461.part2.log`.

| Metric (mean of 4 seeds) | J459 | J461 |
| --- | --- | --- |
| Screens per session | 4.27 | 3.97 |
| Dead taps per 100 taps | 4.65 | 9.97 (impatient re-taps during a load and slips onto nothing are taps that change nothing) |
| Rage taps per person | 0.20 | 0.23 |
| Feature discovery | 0.573 | 0.595 |
| Return days | 0.477 | 0.523 (peeks at Progress, returns after a slow load) |
| Time to first play (median min) | 1,125 | 1,089 |
| Chapter reach, retention (chat → merged) | 1.00, 0.80 → 0.80 | unchanged |
| Expectation met | 0.916 | 0.867 |
| Findability, taps ÷ shortest way | 0.890, 1.081 | 0.872, 1.085 |
| Learning: day-5+ reading ÷ first visit | 0.253 | 0.321 (first visits are shorter now: the glass, not the whole page) |
| Frustrated leaves per 100 sessions | 2.15 | 4.76 |
| Banner skip rate (new) | — | 0.262 |
| Re-find time, median s; recalled (new) | — | 11.7; 0.50 |
| Network abandon per 100 sessions; impatient re-taps per 100 loads (new) | — | 3.93; 2.49 |
| Reach difficulty (one-handed taps outside the natural zone) (new) | — | 0.656 |
| Slips per 100 taps (new) | — | 2.55 |
| Scrolls to a target, 55+ ÷ under 55 (new) | — | 2.10 |
| Progress peek the day after a played chapter (new) | — | 0.236 |
| Pacing spread (CV of reading times) | 1.24 (computed on J459's events) | 0.62 (the 50–75 s whole-page reads are gone) |
| Most common gap over 1 s | 20,000 ms, 224 of 1,761 (12.7%; U19 would fail) | a recording's length, 68 of 2,478 (2.7%) |
| A scroll and a tap on the same millisecond | 447 | 0 |

Gates: A1–A7 0; U1–U4, U6–U20 0 on every seed; **U5 3** (was 2): Arjun devapp1 10 of 12, Sofia devapp1 10 of 11, Tomás
devapp2 10 of 12. Perfect sessions 60.1% → 57.1% of all sessions. Not decided here; see the skill §9 and the request
file J461 for why it moved and what each reading of U5 would give.

## J459 re-run: the human model (dry run, not the 9th)

The product owner: personas must test the app like a human. The model now follows `.claude/skills/natural-app-use/`:
every tap records intent, expectation, result, match and feel; familiarity over days and remembered ways; confusion from
labels the map makes ambiguous; interruptions (notification, app switch, call) with a resumption re-read; frustration
that builds into leaving; night-time stress. New rolls come from their own seeded stream. Logs: `run-mjs.j459.log`
(part 1, `--no-mapcheck`: no UI changed, `app-map.json` untouched; stops at `app` on U5 as it must),
`run-mjs.j459.part2.log`, `run-mjs.j459.panel.log`.

| Metric (mean of 4 seeds) | J458 | J459 |
| --- | --- | --- |
| Screens per session | 4.49 | 4.27 |
| Dead taps per 100 taps | 4.94 | 4.65 |
| Rage taps per person | 0.23 | 0.20 |
| Feature discovery | 0.590 | 0.573 |
| Time to first play (median min) | 1,127 | 1,125 |
| Return days, chapter reach, retention | 0.477, 1.00, 0.80 | unchanged |
| Expectation met (new) | — | 0.916 |
| Confusion per 100 taps (new) | — | 0.12 (one seed; the walked path's labels are clear) |
| Findability (new) | — | 0.890 |
| Taps ÷ shortest way (new) | — | 1.081 |
| Learning: day-5+ reading ÷ first visit (new) | — | 0.253 |
| Interruptions per session (new) | — | 0.063 |
| Frustrated leaves per 100 sessions (new) | — | 2.15 |

Gates: A1–A7 0; U1–U4, U6–U13 0 on every seed; **U5 2** (Sofia devapp1 9 of 9, Tomás devapp2 10 of 11; was 7 of 8 and
10 of 11): the open product-owner decision, not changed. Naturalness gate 9 runs 0, `seeds.json`, report and audit
identical (1st to 8th untouched); page probe 597/597; panel route agreement 0.972 (≥ 0.90), taps by name 0.986
(≥ 0.80), screens Δ 0.00; identical on 0 and 2 workers.

## Metrics (mean of 4 app seeds; per seed in `metrics.json`; formulas in `manifest.json`)

| Metric | J458 | J457 | Per seed J458 (devapp1 · 2 · 3 · 4) |
| --- | --- | --- | --- |
| Time to first play (median, minutes from the first open) | 1,127 | 1,369 | 1,431 · 312 · 1,321 · 1,443 |
| Screens per session | 4.49 | 4.71 | 4.44 · 4.49 · 4.75 · 4.26 |
| Dead taps per 100 taps | 4.94 | 7.29 | 5.19 · 4.02 · 6.64 · 3.90 |
| Rage taps per person | 0.23 | 0.35 | 0.2 · 0.2 · 0.4 · 0.1 |
| Drop-off screen (last session's last screen) | `/chat` (40–70%) | `/chat` (50–70%) | 60% · 40% · 70% · 60% |
| Feature discovery (share of 10 features opened) | 0.590 | 0.605 | 0.61 · 0.53 · 0.64 · 0.58 |
| Return days (share of days 2–14 with a session) | 0.477 | 0.477 | 0.462 · 0.454 · 0.492 · 0.500 |
| Chapter reached in the app on the chat's played days | 1.00 | 1.00 | 1 · 1 · 1 · 1 |
| Retention, last 3 days: chat only → merged (effect) | 0.80 → 0.80 (+0.00) | the same | the same on every seed |

How to read them:

- **Time to first play** is still about a day on three seeds because the chat simulation has half the people miss their
  first evening; devapp2's median is 312 minutes because more of its people played on day 1. Day 1 now goes through
  /start's two questions to the plan before Begin.
- **Dead taps fell** (7.29 → 4.94) because the real-state screens are less crowded than the demo state's (the demo
  chat had a dozen chips and three session cards).
- Sessions over 4 seeds: 317 (211 habit opens, 40 first opens, 33 from a reminder, 29 came back later, 4 after a
  referral); 277 left normally, 38 abandoned half-way or after a dead tap, 2 gave up. Taps and backs by reason: 734 on
  the way, 46 a look back, 23 a look at one thing and back, 43 wrong turns (and 41 backs from them), 24 mis-taps, 18
  rage taps.
- Chapter reach stays 1.00: a played day whose session did not reach the chapter comes back later the same day; the cap
  of three sessions a day may go two past for that return only (the onboarding steps give `abandonPerFlowStep` more
  chances on day 1).

## Gates and checks

| Check | Result |
| --- | --- |
| `map.mjs --check` (step `mapcheck`) | matches (`screens 53, routes 30, elements 768, edges 455`) on the second read; the first read caught a chat chip's sheet before it opened (`I only have # minutes`) |
| words (phrasebook PRE-check) | 1,636 templates on 5 seeds; 0 unreviewed on the board's seed, 0 banned |
| run (the 8th's product on `dev9dry`) | built, 8 seeds in 59 s on 2 workers |
| app layer | 0.05 s in-process, 0.09 s on 2 workers; identical with 0 and 2 workers |
| app-log gate A1–A7, every seed | 0 findings |
| J456's natural-use gate U1–U8, every seed | **2 findings, both U5** (Sofia on devapp1, 7 of 8 sessions; Tomás on devapp2, 10 of 11); was 7. U1–U4 and U6–U8 0. The `app` step stops on them (zero tolerance), so part 2 ran the remaining steps with `--only` |
| naturalness gate, every seed (9 runs) | 0 findings, `seeds.json` identical, 241 s |
| report, audit (279/279), oracle, trend | identical (1st to 8th untouched) |
| page probe | 597 / 597 page numbers match |
| replay probe (`app-explore/replay/probe.mjs`) | all passed |
| real-app panel (maya, tomas, siti × 3 days) | route agreement **1.00** (≥ 0.90, met); taps found by name **0.83** (≥ 0.80, met; was 0.49); screens per person-day Δ **0.00** (±1, met; was −1.33). Two measurement fixes, said in CALIBRATION.md before the numbers: one page per person with the page clock per day, and view steps only (the screens measure is 0 by construction while routes agree) |
| held notes on the board | `/admin/simulation?tab=simulation&app=app-dry`, under the run's label; `../board-held-notes-{1440,375}.png`, no horizontal scroll at either |

**U5, honestly:** J457's model rolled J456's back rate only on a screen that was neither the first nor the goal, so a
one- or two-screen session could never have a detour. J458 rolls the same rate on every screen a person arrives on (a
look back, or on the first screen a look at one thing and back); no new parameter. Perfect sessions fell from 64.8% to
58.0% of all sessions and U5 from 7 to 2 findings. The two left are the two people with the lowest back rates (0.039
and 0.036 a screen) and few mis-taps, whose sessions are the plan's habit (Home, "Play tonight", listen, the check-in):
by their own parameters a three-screen session has no detour about 9 times in 10. **That is how such a person uses an
app, so it is left as an open decision for the product owner** (how U5 should judge a person like this), not
redefined here and not loosened. Read strictly (a "Back" button on the way to the goal not counted as a detour), 5
person-seeds are above 80% (was 9).

**The panel's misses left** (`panel.json`): a mis-tap the replay can only play as a real tap (Siti, day 2, which then
leaves the model's path), a chat that offers "Play tonight" in the model's state but not in the sandbox's (Siti, day 6),
and names specific to one flip ("Next: First calm night" is the sleep plan's): the map reads the sleep flip's state.

## Step timings (s)

Part 1 (`run-mjs.j458.log`, stopped at `app` by U5 as it must): `mapcheck` two reads (a `map.mjs` read is about 10
min now, each real-state tap from a restored state and a fresh sign-in; 9 min 57 s measured alone), words, power and
run (8 seeds in 59 s): 21 min 33 s in all. Part 2 (`run-mjs.j458.part2.log`): manifest 0 · trend 2.9 · oracle 32.3 ·
report 2.8 · gate 240.8 · audit 20.2 · probe 121 · shots 0 · panel 119.6 · total 539.6 s. The app step alone 0.05 s.

## The 9th, estimated (2 workers, as measured here)

| | 10 people | 100 people |
| --- | --- | --- |
| mapcheck | 10 min (20 with a re-read) | 10 min (20) |
| words | ≈ 5–10 min | longer (more lines) |
| power + run (60 seeds, the 8th's shape) | 2.5 + 2.2 min (2 workers) | ≈ 30 + 30 min (bench: 17 min a run at 100 people on 4 cores) |
| app layer | < 1 s | ≈ 10 s |
| gate, every seed | 4 min | ≈ 10 min |
| oracle, report, audit, trend, probe | 3 min | 5 min |
| panel (fixed 5 people × 3 days) | 3.5 min | 3.5 min |
| **Total** | **≈ 32 min** (≈ 42 with a map re-read) | **≈ 1.7 h** (≈ 1 h on 4 workers with more memory) |

The 9th cannot run until the product owner decides U5 (above): the `app` step stops on its findings.

## Files

`run.json`, `events.json`, `metrics.json`, `manifest.json`, `gate.json`, `held-notes.json`, `panel.json`,
`shots/` (the panel's first frame, Results at 1440 and 375), `../board-{1440,375}-{app,chat}.png`, `../board-held-notes-{1440,375}.png`, the run logs (`run-mjs.part{1,2}.log` J457, `run-mjs.j458{,.part2}.log` J458).
