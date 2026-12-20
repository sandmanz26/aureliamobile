# J320 · Admin typography, API Hub v7, Dictionary v3, Dashboard v2

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner, as head of design |
| **Kind** | Code + review |
| **Journal** | J320 in `docs/WORK-JOURNAL.md` |
| **Update** | U231 (`6963337`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner, as head of design: (6) "the font is too small in the admin, and the typography still looks very bad": fix the admin type system first (choose Source Sans 3 or Mulish; body 16/1.6, secondary 14, nothing under 13 except small caps, H1 32/40, H2 22–24, H3 18, tabular numbers, 400/500/600, AA in both themes; fix text-11/12 on touched pages and the header, sidebar, drawers, chips); (4) API Hub "make it 4 per row", no truncation, drawers and rows aligned with a leading icon; (5) "the Dictionary is also not clear enough": cards, chips with icons, sticky search, grouping, drawer with meaning, example, where used and related, drop key facts, follow AKP 3.0 words; (3) "add AKP readiness to the dashboard" without double counting; (2) make the real-readiness number unmistakable with a line and an "i" breakdown. Decided: keep Source Sans 3 (density, tabular figures, small-size legibility).

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin typography, API Hub v7, Dictionary v3, Dashboard v2 (J320), head of design: "the font is too small in the admin, and the typography still looks very bad", API Hub "make it 4 per row" and "the drawer is not aligned because there's no icon", "the Dictionary is not clear enough", "add AKP readiness to the dashboard", and make the real-readiness number unmistakable.

Journal record:

Built U231; AKP readiness shares the Knowledge base score (real 13, design 65), overall unchanged (4 / 49). Production unchanged. | Done (U231)

## Files and pages touched

`src/admin/components/read/type.ts`, `admin.css`, `brainReadiness.ts`, `src/index.css`, `src/admin/admin.css`, `src/admin/components/{Drawer.tsx,read/index.tsx,read/type.ts,read/readPass.test.tsx}`, `src/admin/AdminLayout.tsx`, `src/admin/pages/{ApiHubPage,DictionaryPage,BrainDashboardPage}.tsx`, `src/admin/data/{brainReadiness.ts,brainReadiness.test.ts,glossary.ts,elementVersions.ts}`

## Staging location

- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `6963337` 2026-12-09 code / content commit recorded in the update log (U231)
- `74f49ca` 2026-12-09 Merge origin/web_app (U230 / J319) into U231 / J320
- `aad4930` 2026-12-09 docs: log U231 / J320, admin typography, API Hub 4-up, Dictionary cards, AKP readiness

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Admin typography, API Hub 4-up, Dictionary cards, AKP readiness (U231, J320)"
- `docs/update-log/patches/U231-6963337.patch`
