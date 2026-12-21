# J452 · The before-9th list, words only, re-frozen (2026-12-21)

**Why.** The product owner: "fix the list before running the 9th so nothing is missed" (do not run the 9th). J446 listed
four naturalness classes (N-a to N-d) and four single lines; all are words and can be fixed outcome-identically.

**What changed (words only; no roll key, rate or threshold).**

| Id | Before | After | Where |
| --- | --- | --- | --- |
| N-a | "Is it more the clock or tomorrow's worries that keep you up?" asked to every need | each need its own wording, same chips (Clock · Tomorrow · Both · Neither): stress `021s` ("When the day winds you up, is it more the clock or tomorrow's worries?"), anxiety `021a`, low mood `021m` ("On the heavy days, is it more the clock dragging or tomorrow on your mind?"); sleep keeps `021` / `021d` | `iteration1/coach.mjs` CHIP_Q, the key in `simulate.mjs` natTxt |
| N-b | check-in notes shaped as yes/no ("Yes, a bit.", "No, not today.", "Not really.", "nope") under "how are you feeling?" | each bank line at the same index with the same sentiment, answering how they feel ("A touch lighter.", "Heavy today.", "Still heavy.", "still tense") | `iteration1/voices.mjs` `note` (9 personas) |
| N-c | "Now it's about making it a habit. Which cue would you use?" the evening a trip starts | after a told trip, illness or bad news: "Once things settle, what cue would you use?" (`036e`) | `coach.mjs`, `simulate.mjs` |
| N-d | Ken "A little low. Sunday evenings are hard." typed on a Monday; Arjun "Slept through till the alarm again." with no earlier night | "The evenings are the hard part."; "Slept right through till the alarm." | `iteration1/natural.mjs` |
| — | "It's about giving yourself a quiet place to land." (close to therapy-speak) | "It's a few minutes that ask nothing of you." | `coach.mjs` 002, `compose.mjs` 002 |
| — | Sofia: "Loud. Which cue would you use?" (abrupt) | "What cue would tell you it's time to switch off?" | `coach.mjs` 036 short |
| — | Lina (night shift): "Late workouts on 5 nights this week, and slower nights after them." · "Late workouts, slower nights" | "Workouts late in your day on 5 days this week, and slower to fall asleep after them." · "Late workouts, slower to fall asleep" (same rule, same number; `isFresh` reads the number) | `simulate.mjs` brainDecide, `titleFor` |

**Gate.** N56–N59 added to `audit/naturalness.mjs` (zero tolerance), each written to fail on the files before and pass
after: N56 sleep-onset question to a need that is not sleep (before: Grace ch 5, Hana ch 2 on each iteration's file),
N57 yes/no note (before: 5 on the 1st's file), N58 habit cue after a told disruption (Maya, Lina ch 3), N59 a weekday
that is not today (Ken ch 4). After: 0 on 1st to 8th and on every seed (`lib/gate.mjs --write`).

**Proof.** `strip-compare.mjs` against the files before: 23 of 23 identical (every run, variant, power, learner, trend,
summary and report); after `snapshot.mjs` rewrites the export, it differs only in each run's engine hash and run-file
sha-256 (provenance). Every run regenerated through `lib/build.mjs <key>` (1 … 6, 5b, 7a1, 8a1; the 7th and 8th still
good on discovery and confirmation). `ENGINE.json` re-frozen with this note.
