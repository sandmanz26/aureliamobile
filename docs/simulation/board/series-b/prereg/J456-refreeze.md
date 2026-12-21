# J456 · Texting norms, words only, re-frozen (2026-12-21)

**Why.** The product owner: "double-check the naturalness of the language again, how a person really communicates."
A texting-norms read of every chapter of every persona in the 1st and 8th (661 persona turns,
`docs/simulation/research/texting-norms.md`) found two classes the gate let through.

**What changed (words and rendering only; no roll key, rate or threshold).**

| Class | Before | After | Where |
| --- | --- | --- | --- |
| N60 | the “…, then.” acknowledgement up to 15 times to one person (Maya 15, Tomás 14 on the 8th) | at most three a person; then their short words without it (“Still not great. Sorry.”, “The cue.”, “The same, okay.”); never a stock “Okay,” opener (N4); told-news reflections and “… again, then.” keep it; never the bridge before a referral (NN1) | `iteration1/simulate.mjs` step 9c (after step 12), `thenFree` |
| N61 | a careful typist's case flip made a lowercase start with a full stop (“yes, now.”, “sure.”, “start.”) | phones autocapitalise: their slip is a missing full stop (same quota, no roll) | `iteration1/natural.mjs` `styleLine` |

**Gate.** N60 and N61 in `audit/naturalness.mjs` (zero tolerance). Before: N60 24–33 and N61 5–7 on every file 1st–8th.
After: 0 on every file and every seed (`lib/gate.mjs --write`). Phrasebook: every new template read and kept; three forms from a first attempt
(“Okay, still low.”, “Okay, still heavy.”, “Okay, still hard.”) marked rewrite (flat after a low check-in) and gone from the phone. A first attempt also failed N4 (“Okay, easier.”) and N31 (“A few nights in a hotel.”) on other seeds: both fixed before the final run.

**Proof.** `strip-compare.mjs` against the files before: every run, variant, power, learner, trend, summary and report
file identical. Every run regenerated through `lib/build.mjs` (1 … 6, 5b, 7a1, 8a1; the 7th and 8th still good on
discovery and confirmation). `ENGINE.json` re-frozen with this note.
