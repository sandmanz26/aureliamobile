# Validity audit of the Simulation Board iterations (J422 / U315, 19 Dec 2026)

The product owner asked to "make sure once more that our iterations are truly valid". This audit was **adversarial**:
each check tried to break a claim the board makes, not to confirm it. It covers Iterations 1st to 4th and the new
feature-needs analysis (J421 / U314). Everything here is about **simulated** people (10 made-up personas, seeded rolls).

- **Automated part:** `docs/simulation/board/series-b/audit/audit.mjs`. It recomputes the numbers from the committed
  JSON using code written for this audit, not the board's functions, and compares them with what the board's functions
  return. Run it with `--check` to confirm `audit.json` is unchanged and nothing fails. Result: **109 of 109 checks
  pass** after the fixes below. The same script run against the code before the fixes fails 5 of them (D2 twice, D4,
  D6 twice), so the checks can fail.
- **The page against the data:** `docs/simulation/board/series-b/audit/page-probe.mjs <dev-server-url> <lock>`. It
  opens the real page with Playwright and compares every Results value tile, the verdict word, each verdict chip, the
  feature-need cards (order and priority) on all four iterations, and the power table on Loop & math. Result: **61 of
  61 page numbers match the data.** Before the power-table fix, 3 of those cells were rounded to 0% or 100% when they
  were not.
- **By hand:**
  - git history;
  - the pre-registration text against `verdict.ts`;
  - a reading of 60 persona messages and 60 AI messages across the four iterations.

## Summary

| # | Check | Result |
| --- | --- | --- |
| 1 | Reproducibility | **Pass.** Each generator's `--check` is byte-identical from a clean clone at `45dc9db`. The seeds are listed. The page matches the data (61 of 61). |
| 2 | Pairing and fairness | **Pass.** The same people, life events and seeds are used throughout. Iteration 4th's control equals Iteration 3rd on every seed. As our rules are, only the declared change differs. |
| 3 | Independence | **Pass, with one limit.** No path runs from the brain's forecasts, scores or weights into persona reality. That the assumptions were fixed before their results can only be shown for A-resp and the improvement test; for A-card and A-life, git cannot prove it. |
| 4 | Metric correctness | **Pass, after 2 fixes.** All of these match independent code: goal score, mood and felt uplift, Brier, typed, cost per chapter and per StateFlip, distinct AKPs and insights. No chapters are skipped. Nothing is counted twice. All 100 business-owner actions are present. |
| 5 | Verdict rule | **Pass.** The power check reruns byte-identical. The pre-registered rule equals `verdict.ts` for "improved". The thresholds have not changed since that commit. The two later additions were disclosed in J420. |
| 6 | Persona and AI text | **Pass, with 3 copy issues left open.** There are no diagnosis words in 3,553 AI texts. Referrals pause the plan. Example readings are labelled. Persona lines read as natural, varied and neutral. |
| 7 | Feature needs | **Pass, after 1 fix.** Each status holds in the code (18 references). The quotes are verbatim. The formula is applied. The analysis had missed 36 check-in notes, and now reads them. |
| 8 | Records | **Pass, after 2 fixes.** The numbers in HANDOFF §4.8 and in the Changes blocks match the data. “What we learnt” on 3rd and 4th still carried Iteration 2nd’s wording. The CHANGE-LOG had every entry since October inside a code block. |

**No iteration number changed. No verdict changed.** The fixes change what is shown (four labels and values) and the
feature-needs evidence. They are listed below with before → after.

Six defects were fixed and four items are left open.

## 1 · Reproducibility

- **Method:**
  - Clone the repository at `45dc9db` into a fresh folder (only `node_modules` linked).
  - Run `node docs/simulation/board/series-b/iteration{1,2,3,4}/simulate.mjs --check` and `power/power.mjs --check`.
  - Run `git status` afterwards.
- **Result:** all five exit 0 ("identical to …" for every file they own), and the working tree stays clean.
- **Seeds:**
  - Iterations 2nd to 4th: `iter1, seed-02 … seed-20`, the same 20 in the same order. This was checked in `audit.json`.
  - Iteration 1st's committed run: seed `iter1`; its learned-weights variant uses the same 20.
  - The power check: `power-001 … power-400`.
- **The page shows the JSON** (`page-probe.mjs`, 1440 px):
  - Results value tiles, all iterations: 36 of 36.
  - Verdict word and three chips on 2nd to 4th: 12 of 12.
  - Feature-need order and priority on 4th: 1 of 1.
  - Power table: 12 of 12, after fix D3.
- **Coverage limit:** the Learning tab's many-seed bands, the causal network and the per-person charts were not probed
  cell by cell. They read the same functions this audit checked against the data.

## 2 · Pairing and fairness

| Claim | Method | Result |
| --- | --- | --- |
| Same people in every iteration | Identity, traits, sources, consent, bad state, plan, length limit and voice line are compared per persona, 2nd vs 1st, 3rd vs 2nd and 4th vs 3rd | Identical |
| Same life events (A-life) | `iteration.life`, 4th vs 3rd | Identical |
| 4th's control is 3rd's product | Per seed: 4th `asIs.first` vs 3rd `asIs.second` on 14 measures | 20 × 14 equal |
| Only the declared change differs | 4th, as our rules are: control vs change on every seed | Equal (nothing reads the lead: the null check holds) |
| No change leaked into the control | 2nd, as our rules are: control vs change on 10 measures (only insights seen may move) | 20 seeds equal |

Generators 2 to 4 also assert pairing themselves (`assertPaired`). The power check asserts the life and response
tables and the first mood before.

## 3 · Independence

- **Grep of every generator** (`series-b/*/*.mjs`) for a path from brain output into reality:
  - The only brain modules imported are `checkInSteer` (the product's referral, which pauses a plan) and `signalRules`
    (the product's data decisions).
  - `learningLoop` and `akpWeights` are imported for the learner, which is product-side: it chooses the lead.
  - `analysis` and `goalScore` appear only in Iteration 3rd's `agentScore`, a measurement made after the run.
- **Reality is drawn separately.** Persona play and answer rolls are seeded per person and chapter
  (`roll(key)`). The hidden response A-resp is `respOf(P, akp)`, drawn from seeded rolls `resp|akp|…`. Neither reads a
  forecast, a score or a weight. The learner updates after the chapter, so it cannot change that chapter's reality.
- **Assumptions fixed before results** (git):

  | Assumption | First commit | What git shows |
  | --- | --- | --- |
  | A-resp: `RESP_MOOD 1.5`, `RESP_PLAY 0.08`, `RESP_SHARED 0.5` | `d4f6336` | Never changed since. Every later iteration used it as written. |
  | The improvement test (`IMPROVEMENT_4`) | `52c3bf0` | Committed before Iteration 4th ran (`379e68b`). |
  | The J420 rule correction and power check | `e4ed21b` | Pre-registered before the power run and re-runs (`13ae573`). |
  | A-card (+0.04 / −0.02) | `93468c7` | Committed together with Iteration 2nd's results. Unchanged since. |
  | A-life (`life.mjs`) | `52c3bf0` | Committed together with Iteration 3rd's results. Unchanged since. |

  For A-card and A-life, **git cannot prove they were written before their first results**, only that they never moved
  afterwards. This is recorded as open item O1.

## 4 · Metric correctness

These were recomputed per iteration in `audit.mjs`, with a separate implementation from the written definitions:

- outcomes;
- chapters played;
- mood uplift (as read) and felt uplift;
- typed answered;
- distinct lead AKPs;
- insights fired, shown and held;
- the prediction loop: each forecast `P = (4 × prior + yes) ÷ (4 + asked)`, the Brier score and the share of right calls;
- the goal score: `w × (y − P)` plus mood clamped at ±3;
- cost per chapter and per StateFlip, using the cost model's chapter price.

Every value matches the board. Examples:

| Iteration | Brier, right calls, moments | Goal score | Cost |
| --- | --- | --- | --- |
| 1st | 0.197, 0.698, 391 | −24.53 | $38.48 for 101 chapters, $19.24 per StateFlip |
| 4th | 0.198, 0.704, 412 | −3.85 | $39.99 for 109 chapters, $20.00 per StateFlip |

Structure checks:

- chapters run 1…end for all 40 persona runs, with nothing after the end;
- one check-in counted per chapter (merged-chapter check-ins excluded, none double);
- all 100 business-owner actions are planned for every plan shape, in every iteration.

**The file's reality.** Iteration 4th's committed file is seed iter1 **as our rules are**, while its verdict reads A-resp.
The Results values, outcome bar and feature needs read the file, and the page did not say so. This is defect D1.

## 5 · Verdict rule

- **The power check reruns byte-identical** (`power.mjs --check`). At 20 seeds:
  - the +0.25 planted improvement is found 97.8% of the time (19 of 20 disjoint blocks);
  - the null is called better 0% of the time and worse 12.7% of the time.
- **Pre-registration vs code.** The pre-registered rule (J420 file at `e4ed21b`) is: goal better in more seeds, median Δ > 0
  and p < 0.1; felt uplift the same; StateFlips median ≥ 0; pauses median ≤ 0. This equals `judge()` in `verdict.ts`
  for "improved".
- `verdict.ts` has one commit (`13ae573`), after the pre-registration. `p = 0.1` and the four checks are unchanged.
- **Additions after the power run:**
  - "worse" now needs a sign test;
  - the five verdict words.

  Both are disclosed in J420 and do not touch "improved".
- **Independent recomputation.** The sign test was re-implemented with log-binomials. It equals the board on all 231
  splits of 0…20 seeds. Each iteration's four checks and every chip measure were recomputed from the seed rows:
  - 2nd vs 1st: **Same**.
  - 3rd vs 2nd: **Not better** (goal 8 / 12, p 0.503; felt 10 / 10).
  - 4th vs 3rd under A-resp: **Not better** (goal 10 / 10; felt 9 / 11, p 0.824).
- **Adversarial note (by design, not a defect).** StateFlips and safety pauses are guards: they can stop "better" but
  never make it. In 3rd vs 2nd, StateFlips rose in 12 of 20 seeds and pauses fell in 13, and the rule still says Not
  better. This was pre-registered. Changing it now would be tuning toward a result, so it stays. It is listed so a
  reader knows "Not better" does not mean "no person-side gain".

## 6 · Persona and AI text

- **Automated:**
  - None of the brain's medical labels (`MEDICAL_LABELS`) appear in any of 3,553 AI texts, card lines or titles, across
    four iterations.
  - Every weekly data card carries "Example readings".
  - Every safety referral is the person's last chapter, so the plan pauses.
- **Read by hand.** A sample of 60 of the 210 persona messages and 60 of the 3,111 AI messages, spread over all four
  iterations and every person (taken evenly through the list of every message, in iteration, person and chapter order).
- **Persona lines** are natural, neutral and varied:
  - short ones like "kinda", "same i guess", "Can’t say.";
  - with context, like "Kept the room colder, might be it.";
  - long ones, like Lina's 47-word night shift and Ken's afternoon with the radio;
  - questions back, like "is it weird that the quiet bit felt long" and "Is it normal to feel tired when I have done very
    little?".

  Iteration 4th has 60 messages: 45 of 8 words or fewer, 21 of two sentences or more, 5 of 40 words or more. None
  breaks §2 rule 16: no jargon, no AKP names, no numbers in add-ons (tested in `personaVoice.test.ts`).
- **AI lines** are calm and non-clinical, and the referral sentence reads as care, not diagnosis. Three copy issues
  remain (open items O2 to O4).

## 7 · Feature needs (J421)

- All 18 code references hold: each file exists and contains, or lacks, its token.
- All 5 quotes are verbatim persona lines of the run.
- `priority = round(100 × reach × severity ÷ 3 × confidence)` holds for every need. The test asserts it, and so does
  the audit, independently.
- **Defect D4:** the analysis read typed answers and unprompted messages but **not the words people add to a check-in**
  (36 notes in Iteration 4th). Fixed.

## Defects found and fixed

| # | Defect | Fix | Before → after |
| --- | --- | --- | --- |
| D1 | Iteration 4th's Results values, outcome bar and feature needs read seed iter1 as our rules are, while the verdict above them reads A-resp. Nothing said so. | `RealityNote` at the top of People's outcomes, shown when an iteration's default reality differs from its file. | No label → "Values below: seed iter1, Our rules (3rd’s reality). The verdict above: 20 seeds, + assumption A-resp." |
| D2 | "Insights seen" counted insights held on purpose (Iteration 3rd's "insight once") as unseen, so 3rd and 4th read as if 31 insights were lost. | The value leaves held repeats out of the count and names them. The comparison row's ⓘ explains the design. | 3rd and 4th: "10 of 41" → "10 of 12" (29 repeats held). 1st and 2nd unchanged (none held). |
| D3 | The power table rounded rates to 0% or 100% when they were not. | A rate shows "<1%" or ">99%" unless it is exact. | Null at 50 and 100 seeds: "0%" → "<1%". +0.1 at 50 seeds: "100%" → ">99%". |
| D4 | Feature needs missed the check-in notes. One tap-first quote came from a note, not from a typed answer. | `personaMessages` reads the notes and recognises a question typed without "?" ("is it weird that …"). Tap-first quotes come only from typed answers. | Messages read 24 → 60. "Answer a question the person asks back": 1 person, low, priority 2 → 2 people, medium, priority 8 (adds Maya ch 22). Chat-cost evidence 24 → 60 written replies (priority 33 unchanged). Top 5 and top need unchanged. |
| D6 | Iterations 3rd and 4th's “What we learnt” still carried Iteration 2nd's text. It read “outcomes changed by the cards … in Iteration 1st … Under assumption A-card” over 4th's A-resp numbers, said 31 insights “fired in a chapter the person never played” (really 29 held, 2 unplayed), and gave “Next: test one reviewed AI idea”. | The finding names the run's own baseline and reality labels and leaves held repeats out of the count. Next points to the Next iteration tab. Iteration 2nd reads as before. | 4th: “outcomes changed by the cards … A-card: 3/2/5 → …” → “outcomes changed vs Iteration 3rd … + assumption A-resp: …”. Insights “10 of 41 … 31 never played” → “10 of 12 … 2 never played; 29 repeats held”. |
| D5 | Records: in `docs/CHANGE-LOG.md` the entry-format template's opening fence sat above the entries, so every entry since October rendered as one code block. | The fence moves to the template, and the entries get their own heading. | One code block → readable entries. |

## Open items (found, not fixed, with the reason)

- **O1:** A-card and A-life were committed together with their first results, so git cannot prove they came first.
  They have not changed since. From now on, an assumption goes in its own commit before any run (proposed standing
  rule).
- **O2:** Iterations 3rd and 4th's ranking card shows an internal id and a plural hedge to the person: "Helped most:
  Calmness (WS-M2), average +1 over 2 check-in(s)". It is a copy fix in the shared engine. It would rewrite the text of
  two committed files (numbers unchanged), so it is left for the next iteration's run, not patched into results.
- **O3:** The playbook template gives "This evening isn’t about fixing feeling anxious or on edge." It is a slot-fill
  grammar issue for anxiety and needs a copy fix in `v4/templates.mjs`, with the same reason as O2.
- **O4:** "Name your own reset cue, in a word or two" is asked in several chapters for the same person (Maya ch 15, 19,
  22: "window", "tea", "no idea tbh"). The playbook repeats the action on purpose, but to a person it reads as the same
  question again. The fix is a design decision for the business owner's playbook.

## Re-run

```bash
node docs/simulation/board/series-b/audit/audit.mjs --check      # 231 of 231 since J434 (131 at J430), identical to audit.json
node docs/simulation/board/series-b/audit/page-probe.mjs http://localhost:5173 <site-lock value>   # 256 of 256 since J434 (200 at J433, 105 at J430)
```

## Addendum: J423 / U316 (19 Dec 2026), natural coach turns and the naturalness gate

The product owner's screenshot of the phone (Iteration 4th, Maya chapter 1) showed defects this audit had not checked:
the chat as a person reads it. A ninth area is now checked by `docs/simulation/board/series-b/audit/naturalness.mjs`
(15 checks, run in `npm run check` by `naturalness.test.ts`): before 1,168 / 1,173 / 1,645 / 1,604 findings in
Iterations 1st / 2nd / 3rd / 4th, after 0. Every iteration was regenerated with the coach's turn composer
(`series-b/iteration1/compose.mjs`), pre-registered first (`34d97d1`), and every number here recomputed.

- **O2 closed:** the ranking card reads, for example, “Helped most so far: Sleep Optimization, +1.5 on average over 4 check-ins (simulated).” (Iteration 3rd); no
  id anywhere a person reads (the gate's `ids` check: 8 / 8 / 17 / 35 → 0, including AKP ids from Iteration 4th's
  wider pool in card rows and the steer sentence).
- **O3 closed:** “This evening isn’t about fixing anything. It’s about giving yourself a quiet place to land.” (and the
  first question no longer says “When feeling anxious or on edge last showed up”).
- **O4 closed:** a question the person answered is not asked again (once more at most after silence); a check-in had
  twice gets other words.
- **O1 stays open.**
- **Numbers and verdicts moved** (all recomputed by the same code; the table is in `docs/requests/J423-simulator-natural-turns.md`):
  2nd vs 1st under A-card Not better → Worse; 4th vs 3rd under A-resp Not better → Worse (attempt 1 too); 3rd vs 2nd
  Not better (unchanged; felt 10 / 10 → 12 / 6). Power at 20 seeds: +0.25 97.8% → 98.2% (20 of 20 blocks). The record
  checks in `audit.mjs` were updated to the new numbers; `audit.mjs --check`: 109 of 109. Page probe: 61 of 61.
- **Text sample re-read after the fix:** 64 AI turns (16 per iteration) and 60 persona replies.

## Addendum: J430 (19 Dec 2026), Iteration 4th perfected: the review's nine fixes

An adversarial review of Iteration 4th (GO-WITH-FIXES) asked for nine fixes before 5th. They were applied in this
order, each in its own commit: the assumption registry (`series-b/assumptions/`), the pre-registration
(`series-b/prereg/J430-iteration4-rerun.md` and `J430.json`), then the code and the data.

- **New area 9, pre-registration:** the audit checks that the assumption registry was committed before the
  pre-registration and the pre-registration before the power check's and 4th's data; that every engine file still
  hashes as at the freeze (`prereg/engine.mjs --check`, 27 files, 37ddcf2); and that the code's assumption values equal
  the registry (`assumptions/registry.mjs --check`).
- **Area 5 rewritten for rule version 2:** mood per person (primary), end outcome and chapters played under Holm, all
  re-implemented here from the pre-registration; the other reality of each iteration too; the power adoption
  recomputed from its stored rates; the learner test's pass recomputed; L-v2's constants equal the pre-registration.
- **Area 2:** 4th's re-run runs on fresh seeds, so its control is no longer Iteration 3rd's file row by row; instead the
  null check (control = change on every seed as our rules are, 16 measures) and seed iter1's control equal to 3rd's file.
- **Area 7:** feature needs ranked over every seed (mean priority, seen in k of 20); the per-seed formula still holds at
  seed iter1.
- **O1 (A-card and A-life could not be proven to predate their results):** history cannot be fixed; the standing rule it
  proposed is now in force and checked: assumptions live in `ASSUMPTIONS.json`, committed alone, and the audit fails if
  the code drifts from it. O1 stays open for the past.
- **Verdicts moved by the rule, not the data:** 2nd vs 1st under A-card Worse → Not better; 3rd vs 2nd Not better
  (unchanged); 4th: the re-run under A-resp Not better (attempts 1 and 2 under rule version 2: Not better and Worse).
- `audit.mjs --check`: 131 of 131. Page probe: 105 of 105 (the power table grew to eight arms).

## Addendum: J434 (20 Dec 2026), verdict rule version 3

The product owner decided that from Iteration 7th a change is judged on mood and retention ("Mood dan retensi"). Rule
version 3 (`prereg/J434-rule-v3.{md,json}`, committed alone before any use) is re-implemented in `audit.mjs` from its
pre-registration (`myJudge3`) and checked against the board's `judge3`: the constants equal the pre-registration; 1st to
6th are still judged by rule v2 (`ruleVersionFor`, no committed verdict moves); the post-hoc line (for information, not
the verdict) exists for 5th and 6th only and equals the independent recomputation (5th Better: mood 7 / 6, retention
13 / 0; 6th Not better); six hand-made cases hit each branch of the definition; rule v3's power check
(`power/power3.mjs`, 400 fresh seeds `pwv3-…`, hooks inert on every seed) adopted its seeds by the pre-registered rule
(200, underpowered: the safety-pause guard counts pauses, which rise when more people keep playing); and the
pre-registration was committed before the power file. The assumption registry now also lists the decision (D-rule-v3).
The page probe checks the post-hoc line on every iteration and rule v3's power table.
