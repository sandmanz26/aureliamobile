# J284 · 's feedback on /admin/akp-proposal-2-1

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code + standing rule |
| **Journal** | J284 in `docs/WORK-JOURNAL.md` |
| **Update** | U205 (`eb77c3e`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner's feedback on /admin/akp-proposal-2-1: drop the Q&A block, make before → after compare like with like, move Build and Defaults out of it, remove anything decorative; standing rule: reconsider every element as head of product, design, wellness, marketing, analysis and AI engineering (in AI-KNOWLEDGE).

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP proposal 2.1 is the proposal itself (J284, the product owner's feedback): the "Your questions, answered" block (5 Q&A cards) removed; description now "Proposal 2.1: what changes on top of 2.0". Before → after rebuilt like-for-like from new `structure21()` (akpProposal21.ts): same headline (4 levels + sub-branches, 39 dimensions in 4 knowledge trees, computed: 26 − Business's 5 + 18), same level chain with + Sub-branch, the same four tree cards + Analysis in 2.0's order; trees marked deeper (Wellness, each branch with layers · sub-branches), changed + draft (Business, 18 dimensions, 2 empty), unchanged (Product, Brand, Analysis). Desktop: one grid so BEFORE and AFTER rows align; phone: BEFORE one line, AFTER in full. Build and Defaults previews removed from the comparison; their sections stay below as "How a session is built (unchanged in 2.1, shown for reference)" and "Defaults we follow unless you say otherwise". Also removed: the prototype's 1,680 / 18 Business figure (contradicted the line before it) and the per-card "draft, to review" repeats. Help text, WhatsApp message and elementVersions v2.3 updated; test for the frame. 1.0 and 2.0 unchanged. Revert: `git revert --no-commit eb77c3e` then `git checkout HEAD -- docs/`.

Journal record:

Done as U205, staging and production share the page flag; web_prod not moved. | [U205](UPDATE-LOG.md)

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (J285; live on production after the Vercel redeploy, J287).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `eb77c3e` 2026-12-04 code / content commit recorded in the update log (U205)
- `03dba40` 2026-12-04 Logs J285: U203–U205 to production
- `00253ee` 2026-12-04 Logs for U205 / J284: proposal 2.1 like-for-like

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — AKP proposal 2.1: like-for-like before → after (U205, J284)"
- `docs/update-log/patches/U205-eb77c3e.patch`
