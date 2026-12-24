# J496 · Coach chat artifact: the health answer read more strictly

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | Found by the agent while reporting the 11th |
| **Kind** | Code (prototype) |
| **Journal** | J496 in `docs/WORK-JOURNAL.md` |
| **Update** | U379 (`bf17e76`) in `docs/UPDATE-LOG.md` |

## Original request

None. Iteration 11th's finding R20 raised the question whether the live artifact had the same fault. It had part of it.

## Interpretation and assumptions

The product owner uses this page, and the fault opens practices that are not safe for everyone, so it was fixed at once.
The frozen 11th was not touched.

## What was done

**The coach chat artifact reads the health answer more strictly.** Iteration 11th offered slow breathing to someone with asthma because “going back over it” was read as a health answer (R20). The same word list was in the live artifact. The exact sentence was already caught there, but “back home late” or “a busy period” was not: “back” and “period” now count only when they mean the body. Artifact updated at the same link. Also recorded here, from the same conversation (answers, no code): the mini backend can share staging’s Vercel project but still needs routes, a database and keys, and must stay off in production; suggested suppliers are Claude for the coach, a voice service with recordings made once and shared, licensed music (nothing decided); Higgsfield is connected to the agent’s session only, not to the app or the backend; the brand film on Vimeo could not be downloaded (a human check, not worked around) and its file is awaited; the retreat has no date yet; the crisis safety net from J494 waits for the product owner’s go-ahead.

## Files and pages

`docs/prototypes/coach-chat-artifact/coach-v6.mjs`, `coach-v6.test.mjs`, `index.html` (generated).

## Where to see it on staging

Not on staging. The private artifact: https://claude.ai/artifact/DQBRtcSD3EjSDqk3ohn4UE.

## Goal, baseline, done when

- **Goal:** only a real answer counts as an answer to the health question.
- **Baseline:** any sentence with “back” or “period” right after the question counted.
- **Done when:** everyday sentences do not count and body sentences do, in a test, and the live page has the change.

## Results

Done.

## Verification

29 tests pass, with seven new sentences in one of them; `build.mjs --check` is identical; the live page was read back and
its coach and prompt match the repository. Other ambiguous words (“breath”, “eyes”, “doctor”) are unchanged.

## Commits

`bf17e76`, and the commit that adds this file.

## Open questions

A word list cannot understand a sentence. The clinical safety lead should review how this question is asked and read.

## Related documents

`docs/reports/11th/REPORT.md` (R20), `docs/requests/J491-coach-chat-artifact-v6.md`.
