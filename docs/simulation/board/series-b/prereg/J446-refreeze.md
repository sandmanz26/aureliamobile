# J446 · The naturalness recap of iterations 1st to 8th: one words fix, re-frozen (2026-12-20)

**Why.** The product owner asked for the communication of the simulation to be re-read like a human (“is it really natural,
does it fit the conditions we have”). The read (`docs/requests/J446-mapping-and-naturalness-recap.md`) found one class the
gate let through and that is safe to fix as words only: a short answer said back twice in one bubble (“Tea” → “Tea, then.
Tea it is.”, Maya and Tomás ch 3 on the board's seed; Ken ch 3 reads “Okay, tea. Tea it is.” on other seeds).

**Root cause.** `iteration1/simulate.mjs`, step 3 (what the coach says back): a short answer followed by a statement gets a
word back (J439, N36) unless the next sentence already carries the person's words; that test only counted words of four
letters or more, so “Tea” was not seen in “Tea it is.” and got its own “Tea, then.” in front.

**Fix.** The echo test also counts a short answer (three words or fewer) said back whole. Words only: no roll key, rate or
threshold changed.

**Gate.** N55 added to `audit/naturalness.mjs` (`lintNatural`, zero tolerance): two echo-shaped sentences (“Tea.”, “Tea,
then.”, “Okay, tea.”, “Tea it is.”) of the person's short answer in the coach's next bubble. Before: fails on every committed
iteration file (3 a file on the board's seed: Maya, Tomás). After: 0 on every file and on every seed (406 seeds,
`lib/gate.mjs --write`).

**Proof.** `strip-compare.mjs` against the files before: 23 of 23 identical (every run, variant, power, learner, trend,
summary and report file). Every run regenerated through `lib/build.mjs <key>` (1 … 6, 5b, 7a1, 8a1; the 7th and 8th still
“good on discovery and confirmation”); `snapshot.mjs --check` identical; `ENGINE.json` re-frozen with this note.
