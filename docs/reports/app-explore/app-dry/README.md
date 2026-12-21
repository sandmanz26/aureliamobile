# App exploration · dry run, not the 9th (J457 / U350)

The 8th's product (`EIGHTH_1`, unchanged) and its chat thread, plus the app layer (`series-b/lib/app/`), end to end
through `run.mjs app-dry` on development seeds. **Not an iteration, no verdict, no pre-registration.** Proves the 9th
can run with the app layer on. Simulated people, not real users.

Config: `docs/simulation/board/series-b/lib/configs/app-dry.mjs`. Chat side: the 8th's board seed
(`seriesB-iteration8a1.json`, read only, hash unchanged). App seeds: `devapp1`…`devapp4`, 10 people × 14 days each.
Board view: `/admin/simulation?tab=simulation&app=app-dry` (the phone switches between the real app and the chat).

## Metrics (mean of 4 app seeds; per seed in `metrics.json`; formulas in `manifest.json`)

| Metric | Value | Per seed (devapp1 · 2 · 3 · 4) |
| --- | --- | --- |
| Time to first play (median, minutes from the first open) | 1,451 | 1,460 · 1,444 · 1,459 · 1,443 |
| Screens per session | 4.63 | 4.82 · 4.78 · 4.37 · 4.55 |
| Dead taps per 100 taps | 6.58 | 6.49 · 7.21 · 6.91 · 5.70 |
| Rage taps per person | 0.23 | 0.1 · 0.3 · 0.2 · 0.3 |
| Drop-off screen (last session's last screen) | `/chat` (50–70% of people) | 60% · 60% · 70% · 50% |
| Feature discovery (share of 10 features opened) | 0.668 | 0.72 · 0.64 · 0.65 · 0.66 |
| Return days (share of days 2–14 with a session) | 0.485 | 0.469 · 0.454 · 0.508 · 0.508 |
| Chapter reached in the app on the chat's played days | 0.978 | 0.982 · 0.982 · 0.964 · 0.982 |
| Retention, last 3 days: chat only → merged (effect) | 0.80 → 0.80 (+0.00) | the same on every seed |

How to read them:

- **Time to first play** is about a day because the chat simulation itself has five of the ten people miss their first
  evening (the play roll); the app layer never plays a chapter the chat did not. The four who played on day 1 reached
  the player **2 minutes** after the first open (onboarding skipped, then the coach's chat, then Play).
- **Merged retention +0.00**: everyone active in the chat's last three days was also the only one opening the app then;
  no one who had stopped in the chat came back to the app in that window. The measure is ready; the 9th will say more.
- **Dead taps** are the policy's mis-taps (a finger beside its target), weighted by conscientiousness and neuroticism;
  they show where small targets crowd (`/chat` 18, `/home` 14 over 4 seeds), not broken elements.
- Sessions over 4 seeds: 292 (198 habit opens, 50 from a reminder, 40 first opens, 4 the day after a referral); 285
  left normally, 7 abandoned after a dead tap.

## Gates and checks

| Check | Result |
| --- | --- |
| `map.mjs --check` (step `mapcheck`) | matches (`screens 50, routes 27, elements 654, edges 351`) on the second read; the first read caught signed-out `/help-now` and `/home` before their chunks settled (the page renders fine when loaded alone), so the step now reads twice before stopping |
| words (phrasebook PRE-check) | 1,623 templates on 5 seeds; 0 unreviewed on the board's seed, 0 banned |
| run (the 8th's product on `dev9dry`) | built, 117 s on 2 workers (4 workers ran out of memory on this 16 GB machine) |
| app layer | 0.18 s on 2 workers, 0.07 s in-process; identical with 0, 1 and 4 workers |
| app-log gate A1–A7, every seed | 0 findings (J456's checks are added when they land) |
| naturalness gate, every seed (9 runs) | 0 findings, `seeds.json` identical, 309 s |
| report, audit, oracle, trend | identical (1st to 8th untouched) |
| page probe | 597 / 597 page numbers match, including the app run's label and Maya's app sessions, and no merged replay without `?app=` |
| replay probe (`app-explore/replay/probe.mjs`) | all passed (the board without `?app=` has no app frame) |
| real-app panel (3 people × 3 days) | route agreement 1.00 (target ≥ 0.90, met); taps found by name 0.45 (≥ 0.80, **not met**); screens per person-day Δ −1.0 (±1, met) |

**The panel's miss, honestly:** the model taps "Play Dolphins frequency" on `/chat` (an edge `map.mjs` recorded on the
map's demo state) and onboarding/home links whose names carry live counts (`#h ago`). The real app shows the chat with
the person's own thread and different names, so the driver falls back to the route. A map coverage finding
(READINESS item 8), held as a note; the target is not loosened.

## Step timings (s)

part 1 (`run-mjs.part1.log`, stopped at `power` by a config bug fixed since): `mapcheck` two reads, each about 443 s (one `map.mjs` read measured 7 min 23 s); `words` passed (not timed separately). Part 2 (`run-mjs.part2.log`): run 117.4 ·
app 0.3 · trend 6.9 · oracle 69 · report 6.5 · gate 308.9 · audit 20.6 · probe 158.7 · panel 150.2 (+ shots 11.1 run
alone) · total 838.5 s for part 2.

## The 9th, estimated (2 workers, as measured here)

| | 10 people | 100 people |
| --- | --- | --- |
| mapcheck | 7.5 min (15 with a re-read) | 7.5 min |
| words | ≈ 5–10 min (not timed separately here) | longer (more lines) |
| power + run (60 seeds, the 8th's shape) | 2.5 + 2.2 min (2 workers; 115 s on 4) | ≈ 30 + 30 min (bench: 17 min a run at 100 people on 4 cores) |
| app layer | < 1 s | ≈ 10 s |
| gate, every seed | 5 min | ≈ 10 min |
| oracle, report, audit, trend, probe | 4.5 min | 6 min |
| panel (fixed 5 people × 3 days) | 4 min | 4 min |
| **Total** | **≈ 31 min** | **≈ 1.6 h** (≈ 1 h on 4 workers with more memory) |

## Files

`run.json`, `events.json`, `metrics.json`, `manifest.json`, `gate.json`, `held-notes.json`, `panel.json`,
`shots/` (the panel's first frame, Results at 1440 and 375), `../board-{1440,375}-{app,chat}.png`, the two run logs.
