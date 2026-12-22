# J464 · AI gap audit: what is still missing for real users (no code)

| | |
| --- | --- |
| **Date** | 2026-12-22 |
| **Requested by** | The product owner |
| **Kind** | Research |
| **Journal** | J464 in `docs/WORK-JOURNAL.md` |
| **Update** | none |

## Original request

The product owner (translated): "Work as a senior AI engineer and head of AI product; check what is still missing from
what we have now. Do it in parallel."

## Interpretation and assumptions

Read as a read-only gap audit of the whole product against a real-user launch with a real AI coach, not a code change.
Split into four parallel audits: the AI system, safety and compliance, simulation validity, and engineering and
operations. Effort figures are rough one-engineer estimates.

## What was done

Four read-only audits ran in parallel; their synthesis was written to `docs/reports/ai-gap-audit-2026-12-22.md` with
evidence paths checked on `web_app` (`936f946`). Headline: the product has no LLM at all (the coach is deterministic
TypeScript; no model client, key or `api/coach.ts`), and the simulation is internally rigorous but externally
unvalidated (a relative ranking under stated assumptions, never a forecast). Twelve P0 gaps (inference layer, crisis
detection on every turn in EN/ID, eval and red-team harness, medical-claims guardrail, backend and accounts, admin and
`/api/config` auth, consent and retention under UU PDP 27/2022 and GDPR, media moderation and licences, simulation
calibration, pseudo-replication, circularity, a real-user pilot), sixteen P1 and ten P2 items, a critical path and six
quick wins.

## Files and pages touched

`docs/reports/ai-gap-audit-2026-12-22.md` (new) and the records. No code.

## Staging location

Not applicable (a document).

## Goal, baseline and "done when"

Done when the product owner has one concise, evidenced list of what blocks real users, ranked P0/P1/P2, with a
critical path.

## Results and numbers

See the report. Measured here: `.git` 524 MB, `docs/archive` 133 MB, 141 agent branches, 129 worktrees, 733 of 761
commits by the AI agent, catalogue 4,058 AKPs with 278 in the review queue.

## Verification

Each evidence path in the report was opened or searched on `web_app`; lines without a path restate an audit finding
not re-measured. `npx vitest run --maxWorkers=2 src/guides` for the records.

## Commits

The commit that adds this file (records only).

## Open questions and follow-ups

O86: the audit awaits the product owner's prioritisation (which P0s first, and whether to start the quick wins).

## Related research, reports and patches

`docs/reports/ai-gap-audit-2026-12-22.md`, `docs/requests/J442-iterations-1-to-8-against-the-metrics.md`,
`docs/simulation/board/series-b/assumptions/ASSUMPTIONS.json`, `docs/simulation/board/series-b/graph/QUALITY.md`.
