# J432 · Simulator: Iteration 6th, a known life event stays in view

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | product owner |
| **Kind** | Code |
| **Journal** | J432 in `docs/WORK-JOURNAL.md` |
| **Update** | U325 in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U325-8ee10f2.patch` (code only, data JSON left out) |

## Original request

The product owner (Indonesian): "cek yang ke 5 dan lanjutkan ke 6" (check the 5th, then go on to the 6th). Iteration 6th,
built on 5th: "a known life event stays in view": when the person has told the coach about a life event (`life.mjs`), the
coach remembers it through to its end: the plan and chapter adapt while it lasts, the coach checks in once it is due to
end, and it is never forgotten or re-asked. Compare 6th with 5th.

## Interpretation and assumptions

- **Started only after 5th was checked and committed** (J431, `a4a1b5b`).
- **"Told"** = the person wrote about it (the engine's `said`); an event only seen in a connected calendar keeps today's
  behaviour (the told day only).
- **"Adapt while it lasts"** = the adaptation the engine already makes on the day an event is told (the Insight agent:
  a harder event halves the chapter, at least 3 minutes, and except a deadline moves the reminder after a miss to the
  morning; a good day changes nothing), now on every later chapter offered while the event is on, with one line and no
  question.
- **"Checks in once it is due to end"** = the first chapter offered after its last day asks how it went, once, as its
  first question. Under our rules it is a typed question like any other (answered at the person's talk rate; unanswered,
  −0.10 on that chapter): a cost the change carries, stated before the run.
- **"Never forgotten or re-asked"** = the natural layer's own memory callback no longer brings a told event up (it did,
  sometimes while the event was still on), and a chapter with one of the new lines has no other callback.
- **No new assumption.** The people's answers to the end question are a new bank of each person's own words (content
  only, under five words).
- **Control = Iteration 5th as committed.** Judged as our rules are; A-resp reported.

## What was done

1. **Pre-registration, committed alone before any run** (`1d08f40`): `prereg/J432-iteration6.md`, `J432.json`.
2. **Power check for the mechanism, before the run** (`c92e540`): `iteration6/power.mjs` on 400 fresh seeds `pw6-…`
   (`seriesB-power6.json`); the hooks and words `iteration6/lifeview.mjs` (while-on lines, the end question, each person's
   answers, `combine` to run 5th's and 6th's hooks together through the same hook points).
3. **The run, the board and the check** (`8ee10f2`): `iteration6/simulate.mjs`, `seriesB-iteration6.json`; the board:
   Iteration 6th in the picker (the default), its Changes, an **A known life event in view** section on Results, expected
   vs actual from the pre-registration, the Next tab (after 6th), the mechanism power table on Loop & math; audit extended
   to 6th (218 checks), naturalness gate and page probe on 6th, tests (`iteration6.test.ts`; persona voice reads the new
   answers from their bank).

## Files and pages touched

- New: `prereg/J432-iteration6.md`, `J432.json`; `series-b/iteration6/` (`lifeview.mjs`, `power.mjs`, `simulate.mjs`,
  `power.json`, `sim.json`); `src/admin/data/simulation/seriesB-iteration6.json`, `seriesB-power6.json`,
  `iteration6.test.ts`.
- Changed: `audit/audit.mjs` (+ `audit.json`), `audit/page-probe.mjs`; `simulation.ts` (entry, module `lifeView`),
  `iterationCompare.ts`, `nextIteration.ts`, `mechanismPower.ts`, `validity.ts`; `SimulationChain.tsx`
  (`LifeViewCard`), `SimulationBoardPage.tsx`, `SimulationCompare.tsx` (expected vs actual names the pre-registration);
  tests.
- Pages: Admin → Simulation Board (`/admin/simulation?it=series-b-iteration-6`, the default).

## Staging location

`/admin/simulation` (opens on Iteration 6th) on staging (`web_app` = `admin_cms`). Admin only; not on `web_prod`,
`mobile_app` or `storybook`.

## Goal, baseline and "done when"

- **Goal:** test the product owner's 6th on top of 5th, judged as pre-registered, reported as it lands.
- **Baseline:** Iteration 5th as committed.
- **Done when:** pre-registration and power check before the run; every check passes; a 30-turn read with the
  life-event chapters. Met.

## Results and numbers

**Power check (400 fresh seeds `pw6-…`):** 11.8 chapters a seed are offered on a later day of a told event. Planted
+0.1 / +0.2 / +0.3 on those chapters move chapters played the right way in 1% of resamples at 20 seeds, 17% at 100 and
35% at 200, the end outcome almost never: no count meets the bar, so **20 seeds, labelled underpowered** (as
pre-registered). Those chapters are mostly played anyway (a chapter has three days). The change's own size from the base
arm: +0.022 on their chance on average (18% of them lifted).

**Verdict (20 fresh seeds `it6-001 … 020`, as our rules are, rule v2): Not better.**

| Check | Better | Worse | Same | Median Δ | p | Holm |
| --- | --- | --- | --- | --- | --- | --- |
| Mood per person (primary) | 1 | 2 | 17 | 0 | 1 | |
| End outcome (guard) | 1 | 0 | 19 | 0 | 1 | 1 |
| Chapters played (guard) | 2 | 1 | 17 | 0 | 1 | 1 |

Under + A-resp: **Same** (no seed moved on any check). Over the 20 seeds: 176 told events, 105 chapters kept in view (all
played), 146 end-of-event questions asked, 78 answered (53%); chapters played 2,370 → 2,378, stopped 52 → 53, goal 71 →
71, safety pauses 77 → 76; cost $881.69 → $869.69 (shorter chapters while an event is on). Seed iter1: 8 told events,
8 chapters kept in view, 7 asked, 4 answered; outcomes 2/5/3 both arms.

**Expected (written before) vs actual:** told events 10–15 a run: 8 at seed iter1, 8.8 a run over 20 seeds (partly: the
guess counted events, not the share people mention); asked once each, a third to a half answered: 53% (met); mood,
played, end about the same (met); Not better and event-span lower (met).

**Feature needs (20 seeds, 5th → 6th):** event-span (keep a known life event in view) 17.7 (20 / 20 seeds) → 0.6 (3 / 20:
calendar-only events); untold-event 9.7 → 11.9; band-hides-drop 20.1 → 25.0; the rest within about a point. UI needs:
typed-first 15.8 → 16.0, reminder-same 1.2 → 0.6.

## Verification

- `npm run typecheck`, `npm run lint`: pass. `npx vitest run --maxWorkers=2`: 220 files, 1,547 passed, 1 skipped.
  `npm run build`: passes.
- `--check` byte-identical: iterations 1st to 6th, `power.mjs`, `learner.mjs`, `iteration5/power.mjs`,
  `iteration6/power.mjs`; `prereg/engine.mjs --check`; `assumptions/registry.mjs --check`.
- `audit/audit.mjs --check`: 218 of 218 (adds 6th: fresh seeds, metrics, rule v2 recomputed, its power adoption, the same
  life events as 5th, the way back in both arms, only the change keeps events in view, each told event asked about once
  and only after its last day, one question, the while-on lines ask nothing). `naturalness.mjs --check`: 0 on 6
  iterations (6th: N20, N21 not met as before). Page probe: 135 of 135.
- Playwright at 1440 and 375 (Results of 6th, no horizontal overflow) and the phone at a life-event chapter (Arjun ch 7
  while the conference is on, ch 8 asked how it went): screenshots in the session's scratchpad (`it56/`).

**Defects found in the check and fixed (20 Dec 2026, words only, every seed row and measure unchanged):**
1. N5 (one memory a chapter) failed: a while-on line named the event in a chapter whose playbook line already named the
   person's cue (Maya ch 4 "tea", Lina ch 4 "wash up"). The line now drops the event's name in such a chapter ("A shorter
   one again today.").
2. C5: end-of-event answers were picked by the event's kind, so a person with two busy events could answer the wrong one
   (a conference with an on-call line). Banks are now by event type for those people.
3. C8: the natural layer's short echo said "Good talks, bad sleep. Good."; after an answer that is not good news the echo
   is "Good talks, bad sleep, then."

**30-turn read (seed iter1, about 45 turns: every told event's chapters while it was on and the chapter after, Tomás ch
10–13 and 17, Ken ch 8–10, Arjun ch 6–8, Maya ch 4–5, Lina ch 4 and 7).** The while-on lines read as remembering, not
nagging ("With the quarter-end close still going…", "Enjoy your daughter's visit. This one is here if you want it."); the
end questions fit their answers ("How did your daughter's visit turn out?" → "It was lovely having her here."). Notes, not
fixed (engine or by design): Maya ch 5 opens with a calendar-only event (launch week) and asks about the told trip in the
same bubble, which reads busy; Tomás ch 17 and Ken ch 10 put the end question after the brain's "Glad you feel ok…"
statement; unanswered end questions (Tomás ch 13) end the chapter's questions, as the rules say. Referrals unchanged.

## Commits

`1d08f40` pre-registration · `c92e540` power check and hooks · `8ee10f2` run, board, check · records.

## Open questions

- The product owner: what a retention change is judged on (see J431); two in a row could not be called better by rule v2.
- Calendar-only events still adapt only on the first day (out of scope by the request's wording).

## Related

- `docs/simulation/board/series-b/prereg/J432-iteration6.md`, `J432.json`; J431 (Iteration 5th, the control); J430.
