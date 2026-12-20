# Iteration 2nd: every new insight on a card (J416, U310)

Simulated, not real users. Every number below is in `sim.json` (copied to
`src/admin/data/simulation/seriesB-iteration2.json`, which the board reads); none is typed in.

## The one change

Iteration 1st's Next iteration tab proposed it: **when the brain has a new insight, the chapter's After window shows it on
an insight card, in every chapter it fires, instead of only in the playbook's few insight-card chapters.**

Built as one switch in the shared engine (`MODE.every` in `../iteration1/simulate.mjs`): when `decideFromSignals` gives
insights in a chapter, the chapter was played, and no playbook card already carries them, the After window opens with a
card (`DS-insight`, Flip Evaluator, "Something your data shows:") holding the brain's insight text, the bad-state trigger
it points at and its sources. In the phone it is the same coach card the playbook's insight cards use.

Everything else is Iteration 1st's: the 10 personas, voices and answer banks, sources and consent, signals, plans
(`planForBadState`), the playbook, every persona rule, scoring, the cost model, the prediction loop, the learning loop and
the learned-weights variant, and the seeds (`iter1` plus `seed-02` … `seed-20`). Nothing was tuned.

## No persona rule reads a card

Plays, replies and check-ins are rolled on each persona's traits; none reads what a card says. So, honestly:

- **As our rules are**, the change can only change what is seen. The generator checks that every person's end and every
  play is the same as Iteration 1st, under all 20 seeds, and refuses to write otherwise.
- **With a labelled assumption** (`A-card`, set on 18 Dec 2026 before this iteration was first run, hidden from the brain,
  never tuned): after a played chapter whose cards showed an insight the person had not seen before, the next chapter's
  play chance is **+0.04**; if every insight shown had been seen before, **−0.02** (repetition). No effect on mood: a card
  is not a practice. `CARD_NEW` / `CARD_REPEAT` in `../iteration1/simulate.mjs`.
- **Control:** Iteration 1st under the same reality. As our rules are, that is Iteration 1st itself; under A-card it is
  Iteration 1st with the same assumption switched on (it sees 5 cards, so the assumption touches it too). Attribution =
  Iteration 2nd − control.

## Results (seed iter1)

| Measure | 1st | 2nd as our rules are | 1st with A-card (control) | 2nd with A-card |
| --- | --- | --- | --- | --- |
| Goal / safety / stopped | 2/4/4 | 2/4/4 | 2/4/4 | **2/3/5** |
| Chapters played | 97 | 97 | 98 | 88 |
| Insights seen | 5 of 44 | **42 of 44** | 5 of 45 | 33 of 36 |
| Typed answered | 13 of 42 | 13 of 42 | 13 of 42 | 12 of 36 |
| Feels better | 59% | 59% | 58% | 61% |
| Goal score | −24.53 | −24.53 | −25.07 | −20.58 |
| Mood uplift (pts) | 57 | 57 | 57 | 55 |
| AI cost (estimate) | $38.48 | $38.48 | $39.04 | $35.27 |
| Uplift per $ | 1.48 | 1.48 | 1.46 | 1.56 |
| Prediction error (Brier) | 0.197 | 0.197 | 0.199 | 0.201 |

- **Insights seen 5 → 42 of 44.** The 2 not seen fired in the chapter the person never played (Budi ch 1, Hana ch 3:
  the chapter their journey stopped on), so there was no After window. 37 new cards: Maya 26, Siti 5, Lina 5, Hana 1.
- **As our rules are, nothing else moved** (0 of 10 outcomes, every play, reply and check-in identical; 20 of 20 seeds).
- **Under A-card, Iteration 2nd did worse, not better.** Maya saw the same "tasks still open at 23:00" insight in almost
  every chapter, so the repetition rule lowered her play chance and she stopped at chapter 21 instead of being paused for
  safety at 29; Hana stopped one chapter earlier (3 instead of 4). Goal score (+4.49) and uplift per $ (+0.10) look
  better at seed iter1, with fewer chapters played and built; across 20 seeds the goal score is worse in 10 and better
  in 4, so one seed is not the answer.

## 20 seeds (with A-card, Iteration 2nd − control)

Insights seen higher in 20 of 20. StateFlips 0 more / 1 fewer / 19 same; stopped more in 3; chapters played more in 1,
fewer in 4; goal score better in 4, worse in 10 (p 0.18); mood uplift better in 1, worse in 3; AI cost lower in 4, higher
in 1; prediction error worse in 11, better in 1 (p 0.006: the brain does not know about the nudge, so its forecasts drift).
As our rules are: every measure but insights seen is the same in 20 of 20.

**Honest read:** showing every insight works (the person sees it), but in this simulation it changes nothing unless we
assume a reaction, and under the reaction we assumed (a little more for something new, a little less for a repeat) it
does slightly worse, because the brain repeats the same insight. That is our assumption, not a finding about people.

## Expected (written before, on Iteration 1st's Next iteration tab) vs actual

| Expected | Actual | |
| --- | --- | --- |
| Insights seen: all | 42 of 44 | Partly: all in chapters played |
| Outcomes: same | 2/4/4 → 2/4/4 | As expected (under A-card 2/4/4 → 2/3/5) |
| Feels better: same | 59% → 59% | As expected |
| Goal score: ≈ same | −24.53 → −24.53 | As expected |

## Learning variant, cost, ideas

- The learned-weights variant re-run under Iteration 2nd (null check, control, variant, 20 seeds) is **identical** to
  Iteration 1st's (checked byte for byte), so the board shows that file for both.
- AI cost: a card adds no build, so $38.48 as our rules are.
- The AI's own ideas: "Insights never reach the person" is gone; mood falling after several chapters (wellness
  reviewer), referral on small dips (clinical lead) and typed questions unanswered remain.

## Next: Iteration 3rd (proposed, not run)

Stage C: a person reviews the AI's own ideas from this run and picks one; Iteration 3rd tests it against Iteration 2nd
as the control, same 20 seeds. First candidate with no clinical review: "typed questions go unanswered → chips with an
optional say more" for the people it fires for. A repeat-aware card (show an insight once, then only when it changes)
only makes sense if real people react the way A-card assumes; it waits for evidence.

## Files and rebuild

| File | What it is |
| --- | --- |
| `simulate.mjs` | Imports the shared engine from `../iteration1/simulate.mjs` (which, imported this way, writes nothing and re-checks Iteration 1st byte for byte), runs the four arms (1st, 2nd, 1st + A-card, 2nd + A-card) under 20 seeds, the null check per seed and the variant check. |
| `sim.json` | The run, with `iteration` (the change, the assumption, both arms, per-person ends, 20 seed rows, the variant check). |

```bash
node docs/simulation/board/series-b/iteration2/simulate.mjs           # writes sim.json and the src copy
node docs/simulation/board/series-b/iteration2/simulate.mjs --check   # reruns and compares byte for byte; writes nothing
node docs/simulation/board/series-b/iteration1/simulate.mjs --check   # Iteration 1st unchanged
```
