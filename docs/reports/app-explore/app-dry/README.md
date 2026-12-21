# App exploration · dry run, not the 9th (J457 / U350)

The 8th's product (`EIGHTH_1`, unchanged) and its chat thread, plus the app layer (`series-b/lib/app/`), end to end
through `run.mjs app-dry` on development seeds. **Not an iteration, no verdict, no pre-registration.** Proves the 9th
can run with the app layer on. Simulated people, not real users.

Config: `docs/simulation/board/series-b/lib/configs/app-dry.mjs`. Chat side: the 8th's board seed
(`seriesB-iteration8a1.json`, read only, hash unchanged). App seeds: `devapp1`…`devapp4`, 10 people × 14 days each.
Board view: `/admin/simulation?tab=simulation&app=app-dry` (the phone switches between the real app and the chat).

## Metrics (mean of 4 app seeds; per seed in `metrics.json`; formulas in `manifest.json`)

Policy: J448 traits plus J456's natural-use parameters (`docs/simulation/app-explore/natural-use/<id>.json`, A-use:
reading share and speed, decide time, scroll first, back taps, mis-taps on small targets at night and one-handed,
abandon per step, wait budget, notification opens, return later the same day, the routine's usual window), adopted
after J456 landed mid-task (J457's own derived values remain only as the fallback).

| Metric | Value | Per seed (devapp1 · 2 · 3 · 4) |
| --- | --- | --- |
| Time to first play (median, minutes from the first open) | 1,369 | 1,393 · 1,323 · 1,319 · 1,443 |
| Screens per session | 4.71 | 4.72 · 5.08 · 4.20 · 4.85 |
| Dead taps per 100 taps | 7.29 | 5.09 · 5.37 · 12.61 · 6.10 |
| Rage taps per person | 0.35 | 0.2 · 0.1 · 0.9 · 0.2 |
| Drop-off screen (last session's last screen) | `/chat` (50–70% of people) | 60% · 60% · 70% · 50% |
| Feature discovery (share of 10 features opened) | 0.605 | 0.60 · 0.59 · 0.57 · 0.66 |
| Return days (share of days 2–14 with a session) | 0.477 | 0.462 · 0.454 · 0.492 · 0.500 |
| Chapter reached in the app on the chat's played days | 1.00 | 1 · 1 · 1 · 1 |
| Retention, last 3 days: chat only → merged (effect) | 0.80 → 0.80 (+0.00) | the same on every seed |

How to read them:

- **Time to first play** is about a day because the chat simulation itself has five of the ten people miss their first
  evening (the play roll); the app layer never plays a chapter the chat did not. Of the four who played on day 1, three
  reached the player 2 to 3 minutes after the first open; Hana took 87 minutes (she left half-way and came back).
- **Chapter reach 1.00**: when an app session does not reach the chapter on a day the chat says it was played, the
  person comes back later the same day (30 of 318 sessions are such returns), so the two surfaces never disagree.
- **Merged retention +0.00**: nobody who had stopped in the chat came back to the app in the last three days. The
  measure is ready; the 9th will say more.
- **Dead taps** are the policy's mis-taps (J456's small-target rate × night × one-handed); they show where small
  targets crowd (`/home` 17, `/chat` 13 over 4 seeds), not broken elements.
- Sessions over 4 seeds: 318 (211 habit opens, 40 first opens, 33 from a reminder, 30 came back later, 4 the day after a
  referral); 271 left normally, 43 abandoned half-way or after a dead tap, 4 gave up (no way to the goal on the map).

## Gates and checks

| Check | Result |
| --- | --- |
| `map.mjs --check` (step `mapcheck`) | matches (`screens 50, routes 27, elements 654, edges 351`) on the second read; the first read caught signed-out `/help-now` and `/home` before their chunks settled (the page renders fine when loaded alone), so the step now reads twice before stopping |
| words (phrasebook PRE-check) | 1,623 templates on 5 seeds; 0 unreviewed on the board's seed, 0 banned |
| run (the 8th's product on `dev9dry`) | built, 117 s on 2 workers (4 workers ran out of memory on this 16 GB machine) |
| app layer | 0.18 s on 2 workers, 0.07 s in-process; identical with 0, 1 and 4 workers |
| app-log gate A1–A7, every seed | 0 findings |
| J456's natural-use gate U1–U8, every seed (`use-gate.mjs`, adopted) | **7 findings, all U5** (a perfect path in more than 80% of a person's sessions: Arjun, Grace · Tomás, Hana · Tomás, Sofia · Lina); U1–U4 and U6–U8 are 0. **Open: the 9th must not run until U5 is 0** (see below) |
| naturalness gate, every seed (9 runs) | 0 findings, `seeds.json` identical, 309 s |
| report, audit, oracle, trend | identical (1st to 8th untouched) |
| page probe | 597 / 597 page numbers match, including the app run's label and Maya's app sessions, and no merged replay without `?app=` |
| replay probe (`app-explore/replay/probe.mjs`) | all passed (the board without `?app=` has no app frame) |
| real-app panel (3 people × 3 days, rerun on the J456 policy) | route agreement 1.00 (target ≥ 0.90, met); taps found by name 0.49 (≥ 0.80, **not met**); screens per person-day Δ −1.33 (±1, **not met**) |

**U5, honestly:** most sessions of a careful person are one or two taps (a reminder opens the chat, Play); J456's U5
counts back, dead and mis-taps as detours, so those sessions read as perfect. The model has no hesitation on a short
session yet. Fixing it is model work (or a product-owner decision on how U5 treats a one-tap session), never a loosened
threshold; it is the first item before the 9th.

**The panel's misses, honestly:** the model taps "Play Dolphins frequency" on `/chat` (an edge `map.mjs` recorded on the
map's demo state) and onboarding/home links whose names carry live counts (`#h ago`). The real app shows the chat with
the person's own thread and different names, so the driver falls back to the route. A map coverage finding
(READINESS item 8), held as a note; the target is not loosened.

## Step timings (s)

part 1 (`run-mjs.part1.log`, stopped at `power` by a config bug fixed since): `mapcheck` two reads, each about 443 s (one `map.mjs` read measured 7 min 23 s); `words` passed (not timed separately). Part 2 (`run-mjs.part2.log`): run 117.4 ·
app 0.3 · trend 6.9 · oracle 69 · report 6.5 · gate 308.9 · audit 20.6 · probe 158.7 · panel 150.2 (+ shots 11.1 run
alone) · total 838.5 s for part 2. After adopting J456: the app step 0.07–0.16 s (identical with 0 and 4 workers), the panel 163 s, the replay probe all passed.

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
