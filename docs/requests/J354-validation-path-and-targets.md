# J354 · Simulation quality and readiness to 100%, and the path to market validation

| | |
| --- | --- |
| **Date** | 2026-12-11 (answered in chat on 10-11 Dec 2026, exact day not recorded; logged on 2026-12-11) |
| **Requested by** | Business owner (via the product owner) |
| **Kind** | Question + proposal (answered in chat on 10-11 Dec, logged afterwards) |
| **Journal** | J354 in `docs/WORK-JOURNAL.md` |
| **Update** | none |

## Original request

How to reach simulation quality 100% and readiness 100%, and how the business owner reaches market validation.

## Interpretation and assumptions

Answered in chat without a journal entry; this file records the answer afterwards. Nothing here is newer than what was said in chat, plus the links to later entries.

## What was done

100% is neither realistic nor the goal. A healthy simulation quality is 80-85 (77 on v10 today, simulated). Production readiness only rises with a real backend, suppliers, clinical review and users; about 20-30 is enough for validation (2 today). Market validation is defined as: very disappointed >= 40%, D7 >= 15%, feels better >= 60%, pays >= 15%, 0 safety misses. Proposed fastest path: a 6-8 week concierge pilot (pre-made content for one StateFlip, a minimal backend, 30-50 users, 4 weeks, about $15-40k, an estimate). Needed from the business owner: approval, 1 backend developer for about 3 weeks, a content supplier and a clinical reviewer, a recruiting channel, and confirmed targets. This is pending.

## Files and pages touched

None (docs only: the journal, HANDOFF §17.1 and §4, AI-KNOWLEDGE and this file).

## Staging location

Not applicable (no code changed).

## Goal, baseline and "done when"

Not applicable.

## Results and numbers

Any figure above is simulated or an estimate, as labelled; none was measured.

## Verification

Docs only. Checked by `src/guides/records.test.ts`, typecheck and lint.

## Commits

The logging commit on `web_app` (see the final report of the session); no code commit.

## Open questions and follow-ups

J351, J352, J355; `docs/research/simulated-market-validation.md`

## Related research, reports and patches

['O61']. Related requests: J352, J351.
