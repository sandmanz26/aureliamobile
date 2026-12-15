# J360 · Changelog in the Admin sidebar, and the missing records

| | |
| --- | --- |
| **Date** | 2026-12-15 (question asked 14 Dec) |
| **Requested by** | Product owner |
| **Kind** | Code (admin, staging only) and records |
| **Journal** | J360 in `docs/WORK-JOURNAL.md` |
| **Update** | U266 (`a760bbe`) in `docs/UPDATE-LOG.md` |

## Original request

1. Where is the v13 versioning menu? It is not visible in the Admin sidebar.
2. (15 Dec) Check the latest status.
3. Remove the stray audit test file, commit and push the sidebar change.
4. Write the missing records for the two commits.

## Interpretation and assumptions

- The Changelog menu exists but sat inside the Reports group, below the open groups. Moving it up and marking it with `v13` answers the question.
- `src/admin/data/zzAudit.test.ts` was a local one-off dump (it wrote `/tmp/akp-audit.json`), not recorded anywhere and never committed; it was deleted, not committed.

## What was done

- `src/admin/AdminLayout.tsx`: Changelog is the second sidebar item, under Start here, with a gold `v13` badge.
- Deleted the local `zzAudit.test.ts`.
- Back-filled J359 / U265 and J360 / U266 in the journal, update log, patches, CHANGE-LOG, HANDOFF §4 and §17, AI-KNOWLEDGE and this folder.

## Files and pages touched

`src/admin/AdminLayout.tsx`; Admin sidebar on every `/admin` page.

## Staging location

Admin sidebar, any `/admin` page → Changelog (`/admin/changelog`).

## Goal, baseline and "done when"

- Baseline: Changelog hidden inside the Reports group.
- Done when: Changelog is visible without scrolling and the records name J360 / U266.

## Results and numbers

Not a measured change.

## Verification

`npm run check` on 15 Dec: `tsc -b`, `oxlint --deny-warnings` (0), Vitest 155 files / 1,087 tests passed.

## Commits

`a760bbe` (the change); the Logs commit for U265 / U266 follows it on `web_app`.

## Open questions and follow-ups

- Fast-forward `admin_cms` to `web_app` (it is still at `d419e8f`): waiting for the product owner.

## Related research, reports and patches

[J359](J359-design-v13-ai-brain-v9-reports.md); `docs/update-log/patches/U266-a760bbe.patch`; CHANGE-LOG entry of 2026-12-15.
