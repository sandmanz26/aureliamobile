# J325 · Cold-start handoff snapshot of 9 Dec

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Docs |
| **Journal** | J325 in `docs/WORK-JOURNAL.md` |
| **Update** | U236 (`87b3c37`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner: a complete, detailed handoff another AI can read cold and continue from.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Cold-start handoff snapshot (J325), product owner. New `docs/HANDOFF-AI-2026-12-09.md`; HANDOFF §4 rewritten (state, flags incl. brainDashboard / roadmap / stateFlipDepth / nextPrep / simulator, inventory, open work, production status: `web_prod` `1a2d424`, 75 behind, `aureliaprod` deploy of it rate limited and never retried); AI-KNOWLEDGE gets a pointer, a one-place rule list and the current release model. Docs only. Revert: `git revert --no-commit 87b3c37` then `git checkout HEAD -- docs/`.

Journal record:

Done as U236: `docs/HANDOFF-AI-2026-12-09.md` (orientation, branches and deploy check, standing rules, workflow, RELEASES flags, design versions v1–v8 and the production mapping, the admin today, consumer v8, the A-row ledger, open work including the three paused local WIP branches, traps, verification, file paths); HANDOFF §4 rewritten current through U235; AI-KNOWLEDGE current. No app code changed.

## Files and pages touched

`docs/HANDOFF-AI-2026-12-09.md`

## Staging location

- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (docs only).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `87b3c37` 2026-12-09 code / content commit recorded in the update log (U236)
- `a300369` 2026-12-09 Logs U236 / J325: handoff snapshot

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Cold-start handoff snapshot (U236, J325)"
- `docs/HANDOFF-AI-2026-12-09.md`
- `docs/update-log/patches/U236-87b3c37.patch`
