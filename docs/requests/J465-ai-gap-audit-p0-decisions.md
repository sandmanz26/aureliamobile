# J465 · AI gap audit: the product owner's P0 decisions, effort in agent time (no code)

| | |
| --- | --- |
| **Date** | 2026-12-22 |
| **Requested by** | The product owner |
| **Kind** | Decision |
| **Journal** | J465 in `docs/WORK-JOURNAL.md` |
| **Update** | none |

## Original request

The product owner (translated), answering the twelve P0 rows of the J464 audit: "1. There is indeed no AI; we use
simulation knowledge, is that OK? 2. We only support English. 3. OK, noted, leave it for now. 4. Interesting, we keep
it as backlog. 5. Ignore this; there is no backend yet, we keep it in files for now. 6. Same, ignore for now. 7. Yes,
ignore for now, no problem. 8. OK, noted, ignore for now. 9–12. Noted. That is P0; P1 next." Earlier in the same
conversation: the business owner wants a judge / virtual AI brain to help reach the MVP. The product owner also asked
that estimates be in agent time (an AI agent finishes a work package in about 1–3 hours), not human weeks.

## Interpretation and assumptions

A decision record, no code. Each P0 row is classified as decided, deferred, backlog or noted, from the product owner's
words: 1 decided (no real LLM; the virtual brain is the coach; no gateway now), 2 decided as scope (English only;
Indonesian out of scope), 3 and 4 backlog ("leave it for now" for 3 is read as backlog together with 4, as the product
owner listed the eval harness for the backlog), 5 to 8 deferred, 9 to 12 noted. Effort figures become agent time; what
depends on people or the calendar (clinician sign-off, legal review, business decisions, API keys and accounts, the
pilot's ~4 calendar weeks) is shown separately. P0 agent times are the product owner's; P1 and P2 agent times are
estimates and marked so.

## What was done

`docs/reports/ai-gap-audit-2026-12-22.md` updated: a "Decisions (2026-12-22)" section and a Decision column on the P0
table; the effort column replaced by "Agent time" plus "Depends on people or calendar" (P0: gateway 3–5 h, brain↔LLM
plug + same judge 2–4 h, crisis detection 3–4 h, eval + red-team + CI 3–5 h, medical-claims guard 1–2 h, backend and
accounts 1–2 days, admin / api-config lock 1–2 h, sim fixes 3–5 h, quick wins 3–4 h; consent, media gate and pilot
build estimated); Indonesian items marked "out of scope: English only" (P0 #2, the P1 i18n row, ~1 day, not planned);
P1 and P2 given agent-time estimates; a Backlog list (medical-claims guardrail, eval and red-team harness, and the
deferred items); the critical path and status revised. `docs/AI-KNOWLEDGE.md` gets the standing positions: no real
LLM, the virtual brain is the coach; English only; no backend, data in local files (JSON); estimates in agent time, not
human weeks. O86 updated: P0 decided, P1 awaits discussion.

## Files and pages touched

`docs/reports/ai-gap-audit-2026-12-22.md` and the records (`WORK-JOURNAL.md`, `HANDOFF.md`, `AI-KNOWLEDGE.md`,
`CHANGE-LOG.md`, `requests/INDEX.md`, this file). No code.

## Staging location

Not applicable (a document).

## Goal, baseline and "done when"

Baseline: the J464 audit with twelve undecided P0 rows and effort in one-engineer weeks. Done when every P0 row carries
the product owner's decision, every effort is in agent time with the people and calendar dependencies apart, and the
standing positions are in AI-KNOWLEDGE.

## Results and numbers

P0: 1 decided, 1 scope decision, 2 backlog, 4 deferred, 4 noted. P1: 16 rows, agent-time estimates from none to about
a day (i18n, out of scope). P2: 10 rows.

## Verification

`npx vitest run --maxWorkers=2 src/guides` for the records.

## Commits

The commit that adds this file (records only).

## Open questions and follow-ups

O86: P0 decided; P1 awaits discussion with the product owner.

## Related research, reports and patches

`docs/reports/ai-gap-audit-2026-12-22.md`, `docs/requests/J464-ai-gap-audit.md`.
