# J440 · Step 0 before Iteration 8th: the 7th's A/A null, and the notes its read left (2026-12-20)

**Why.** The product owner asked for iterations up to the 10th (repeat until good; nothing needs asking). Before the 8th, the
lead asked for a step 0: find out why the 7th's power check called its A/A null Better 24% of the time at 100 seeds (bar 5%),
fix it if it is a real fault and re-check the 7th honestly; and fix, outcome-identically, the notes the 7th's read left.

## The A/A null (`power/aa-null.mjs`, `aa-null.json`; full write-up in `docs/simulation/board/README.md`)

| Explanation | Check (1,000 fresh seeds, five pools of 200; the 7th's baseline under A-resp) | Result |
| --- | --- | --- |
| (a) finite-pool artifact: resampling with replacement from one pool of 200 inherits that pool's chance A/A difference | the 7th's bootstrap on five fresh pools | 0.2%, 1.4%, 1.4%, 0.7%, 10.8% (the 7th's pool: 23.1%; its A/A arm played more, 110 / 80, sign p 0.035): **confirmed** |
| (b) a real asymmetry between the "identical" arms | the A/A difference over all 1,000 seeds; unsalted vs salted against salted vs salted | played 464 / 489 (p 0.44), mood 496 / 500 (p 0.92); salted vs salted 474 / 479, 498 / 500: **ruled out** |
| (c) an anti-conservative test | the exact null: N seeds without replacement, each pair's arms swapped with probability 1/2; ten disjoint sets of 100 | 1.9% at N = 100 (2.6% salted vs salted); disjoint sets: 0 Better, 1 Worse: **ruled out** |

**The 7th's verdict stands.** Its discovery and confirmation verdicts are exact sign tests on fresh seeds; the artifact only
touched how N was chosen. Re-read with the exact null, its power check would have adopted 50 seeds (attempt 82%, null 1.7%);
it ran 100. From the 8th the A/A bar is read with the exact null (registry decision `D-null-exact`), the bootstrap reported
beside it.

## The notes the 7th's read left (words and display only; every outcome identical)

| Note (J439 read) | Fix | Where |
| --- | --- | --- |
| The filler bridge before a referral, “Idk, then.” (Maya ch 16, it7a1c-093) | a message that is filler only (“idk”, “meh”, “same”) is no words to say back: the referral alone, as NN1 says for no words. N11's measurement note beside the check: filler only (with the laughter or emoji the phone adds, “meh lol”) has nothing to reflect | `iteration1/simulate.mjs` (the bridge's `fallback`), `audit/naturalness.mjs` (N11, `FILLER_ONLY`, the engine's own `EMPTY_TOLD`) |
| “Dinner done by him. Something.” (Siti ch 8) | “Good, one less thing with dinner sorted.”; the old line recorded as a rewrite (N31: never again) | `iteration1/natural.mjs` (TALK), `audit/phrasebook-review.mjs` |
| The referral the next morning after a low evening check-in (Ken ch 17, Sofia ch 11, Siti ch 6) | **wording only** (the timing is O79, the clinical lead's, unchanged): the one bridge line, shown on a later day than the person's message, says which message it is about, “About last night.” (their message in the evening or night) or “About yesterday.”; the referral text and its chip byte-identical | `src/admin/data/simulation/toThread.ts` (`laterDayBridge`, tested in `toThread.test.ts`) |

Ken ch 17 on the 7th's board seed now reads, at 06:02: “About last night. The house going quiet after six. That’s a long
stretch of evening.” then the referral, unchanged. “About last night.” was read in context and accepted in the phrasebook
(8 on the board seeds).

**Proof.** `strip-compare.mjs` against the files before: 19 of 20 identical; 5th attempt 2's display measure only
(`coachBubbles` −1 or −2 on some of its multi-seed rows: the filler bridges gone). Every generator regenerated and its
`--check` identical; `engine.mjs` re-frozen (`ENGINE.json`); the gate on every seed of 1st to 6th, 5th·2 and the 7th at 0
(`seeds.mjs --write`); phrasebook 0 unreviewed.
