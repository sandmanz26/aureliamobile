# Iteration 3rd: five changes at once (J418, U311)

Simulated, not real users. Every number below is in `sim.json` (copied to
`src/admin/data/simulation/seriesB-iteration3.json`, which the board reads); none is typed in.

## The changes (the product owner's plan, approved to run all at once)

| | Change | How it is built |
| --- | --- | --- |
| a | **Real exchanges** | Person side (reality, both arms): non-answers ("idk", "pass"), answering a different thing on life-event days, rare typos, late replies (15 min to 4 h), an unprompted message when an event starts (`voices3.mjs`, own roll keys). Product side: the check-in asked in rotating formats (a face, a word, now and then a number) instead of "Mood 0–10, before and after" every chapter; a merged chapter asks once; the brain reads a face or a word as a band (0–2 reads 2, 3–4 reads 4, …). |
| b | **AI replies as varied as the app's chat** | A plan card (first chapter and each new stage), a weekly data card from the person's connected sources (the app's own MetricChip with sparklines, "Example readings · simulated"), "What helps you most" ranking bars (only practices with 2+ of the person's own check-ins), titled insight cards ("Open tasks, busy nights"), and the app's ChapterCard (Review changes / Apply changes) under the change message. |
| c | **Life events** | 2 or 3 per person from their story (`life.mjs`), placed by the seed between day 3 and 37: deadline week, travel, a sick child, a cold, a rota change, bad news, a good day. Effects are **assumption A-life** (set before the first run, never tuned): play chance, mood before and typed-answer chance move on event days. |
| d | **An insight once, again only when it changes** | Iteration 2nd's lesson. A card shows an insight rule's text once, and again only when its number moved by 2 or more (`CHANGED_BY`). |
| e | **Insight agent** | Owns insights and known life events: card or hold; on a hard day it knows of (told, or in a connected calendar) a shorter chapter (half, at least 3 min) and, after a miss, a morning reminder. Scored like the other agents: each action gets the engagement points of the play moment that follows it (minus × 2, plus × 1). |

All built as switches in the shared engine (`../iteration1/simulate.mjs`, `MODE.life / real / formats / variety / once /
agent`), all off for Iterations 1st and 2nd, whose files stay byte-identical (both `--check`s pass).

## Control and realities

- **Control:** Iteration 2nd's product (every new insight on a card) under **Iteration 3rd's reality**: the same people,
  life events, ways of answering, sources, plans, rules, scoring, cost model, learning loop and 20 seeds. Attribution =
  Iteration 3rd − control. Iteration 2nd as committed (no life events: 2/4/4, goal −24.53) is shown for reference only.
- **Realities:** "our rules + life events" (A-life), and the same plus A-card (Iteration 2nd's assumption, unchanged).
- **Null check:** how people answer is content and timing only: the control with and without it ends the same for every
  person, every play the same, under all 20 seeds (the generator throws otherwise).
- **Ablations:** each product change alone on top of the control, same reality and seeds, because five changes at once
  make attribution unclear.

## Results (seed iter1, our rules + life events)

| Measure | Control (2nd) | Iteration 3rd |
| --- | --- | --- |
| Goal / safety / stopped | 2/4/4 | 2/4/4 (Maya paused at ch 27, not 29) |
| Chapters played | 107 | 105 |
| Insights seen | 41 of 43 | 10 of 41 (29 held as unchanged repeats) |
| Goal score | −9.30 | −3.85 |
| Mood uplift (as recorded) · felt | 60 · 60 | 60 · 61 |
| AI cost · uplift per $ | $42.17 · 1.42 | $39.99 · 1.50 |
| Prediction error | 0.200 | 0.198 |

Check-ins: 14 number, 37 face, 32 word. Cards: 20 plan, 19 weekly, 11 ranking, 15 insight; 27 Apply / Review taps.
Replies: 67 late, 1 non-answer, 2 typos, 8 unprompted messages (9 events known). Insight agent: 47 actions (29 hold,
8 shorter chapter, 5 card, 5 reminder), −11.5 points in all (hold +4.35; shorter chapter −6.23; card −7.40; reminder
−2.22). Safety: 1,727 coach texts and card lines passed the brain's diagnosis guard; every referral still pauses.

## 20 seeds (Iteration 3rd − control)

| | Our rules + life events | + A-card |
| --- | --- | --- |
| Reached the StateFlip | more in 12, fewer in 3 (p 0.035) | more in 12, fewer in 3 (p 0.035) |
| Paused for safety (not judged) | fewer in 13, more in 4 (p 0.049) | fewer in 12, more in 5 |
| Chapters played | more in 14, fewer in 5 (p 0.064) | more in 15, fewer in 3 (p 0.008) |
| Goal score | better in 8, worse in 12 (p 0.50) | better in 11, worse in 9 (p 0.82) |
| Mood uplift (recorded) | better in 10, worse in 8 | better in 12, worse in 7 |
| Felt uplift | 10 / 10 (p 1) | 11 / 9 |
| AI cost | lower in 9, higher in 11 | lower in 7, higher in 13 |

**Each change alone (our rules + life events):** check-in formats carry the outcome move (StateFlips more in 12, fewer
in 4; safety pauses fewer in 13; goal score worse in 13, better in 7); AI reply variety and insight-once change nothing
(no persona rule reads a card); the Insight agent alone lowers cost in 19 of 20 seeds and the goal score is better in 5,
worse in 0. Under A-card, insight-once alone is better in 8 seeds, worse in 3.

**Honest read.** More people reach the StateFlip, but mostly because the brain now reads a face or a word as a band, so
"falling three check-ins running" fires less on small dips and fewer people are paused for safety; what people felt did
not change (felt uplift 10 better / 10 worse). That is a safety question for the clinical lead, not a win. The new
replies make the chat read like the app's, and the Insight agent makes hard days cheaper, but in this simulation a card
changes nothing unless we assume a reaction. Five changes at once: the ablations are the attribution.

## Expected (written on Iteration 2nd's Next tab, for Stage C) vs actual

Typed answered "up": 16 → 16, missed (Stage C was not in the plan that ran). Outcomes "small move": 1 person moved, as
expected. Goal "± small": −9.30 → −3.85, partly (the ±5 line was drawn when checking). Control "2nd": as expected.

## Files and rebuild

| File | What it is |
| --- | --- |
| `life.mjs` | The life events per person and A-life's effects. |
| `voices3.mjs` | How people really answer, the check-in formats, faces, words and the band reading. |
| `simulate.mjs` | Runs control, Iteration 3rd and each change alone, in both realities, under 20 seeds; the null check; the safety guard; the Insight agent's score; the learned-weights variant re-run (`variant.json`). |

```bash
node docs/simulation/board/series-b/iteration3/simulate.mjs           # writes sim.json, variant.json and the src copies
node docs/simulation/board/series-b/iteration3/simulate.mjs --check   # reruns and compares byte for byte
node docs/simulation/board/series-b/iteration2/simulate.mjs --check   # Iteration 2nd unchanged
node docs/simulation/board/series-b/iteration1/simulate.mjs --check   # Iteration 1st unchanged
```

**Caveats.** Life events do not write into the simulated signals (a launch week does not add calendar events), so a
weekly card can show a quiet calendar on a deadline week. Late replies move the phone's clock only. The Insight agent
records card and hold but does not yet drop an action type when its points fall (that needs real people).
