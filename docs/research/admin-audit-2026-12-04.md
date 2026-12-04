# Admin audit: what has no meaning or confuses (4 Dec 2026)

Asked by the product owner after the API Hub "In use (model default)" badge
(fixed in U203): check every admin menu for things that have no meaning or
that confuse. Reader: the business owner, non-technical, often on a phone.

**Method.** Every page reachable from the admin rail (NAV2 in
`src/admin/AdminLayout.tsx`), the hidden older pages, every Reports sub-page,
the header chips, the Help drawer and the version tags, opened in Playwright
at 1280px (Summary and Detail tabs) and the main ones at 402px; the visible
text searched for internal ids, file names, status words ("live", "in use",
"reviewed", "champion", "measured"), stale "staging only" claims and numbers
that disagree, then read against the source. No page overflowed at 402px.

**Result.** 31 issues: 22 fixed in U204, 9 left (8 need a decision or are
deliberate; 1 cosmetic layout item).

## Findings

| # | Page | Issue | Severity | Fixed? |
| --- | --- | --- | --- | --- |
| 1 | Start here → Your asks | 87 internal ids (U###, J###, O##) and repository paths shown in the status column | confusing | yes: stripped on screen (`withoutIds`); the brief keeps them |
| 2 | Start here → Your asks | "partly done" / "drafted" asks (A1, A6, A40, A81) counted as "Open" and in "not started yet" | misleading | yes: counted as Partial |
| 3 | Start here → Your asks | Heading said "8 live" while the filter says "On staging or production" | confusing | yes: same words in both |
| 4 | Start here → Your asks | A49 Command Center "open: the feature ranking does not use AKPs yet", though the Command Center exists | misleading (outdated) | yes: partial, with the page |
| 5 | Start here → Your asks | A24 said 3,106 AKPs; every other page says 4,058 | misleading (outdated) | yes: 4,058, 3,106 named as the earlier figure |
| 6 | Start here → Your asks | A13, A30, A65, A68, A73, A80 said "staging" for things on production since 4 Dec | misleading (outdated) | yes |
| 7 | Start here → Your asks | A71, A72, A74, A75 said only "draft on staging"; the Chapters page is on production, only the app versions v6/v7 are staging | confusing | yes: says which part is where |
| 8 | Start here → Your asks | 18 asks had a page that answers them but no link (A13, A47–A49, A60, A66–A69, A73–A75, A79–A83) | confusing | yes: linked |
| 9 | Reports rail | Competitors report on production but missing from the Reports menu (only in the old menu) | no meaning (unreachable) | yes: added to Reports |
| 10 | Reports overview, Buyer agent v1 summary | "would pay … latest test" shows 25% from the one-offer v1 test while the Buyer agent report now leads with v2 (30%) | misleading | yes: "one-offer test" |
| 11 | Every report's Sources (Detail) | Source versions written as update ids ("U108", "U140 (J202)", "Re-run U104") | confusing | yes: dates instead |
| 12 | AKPs, Big picture, AI brain | "Foundation 1,000 · 1 reviewed": a replaced (superseded) draft counted as reviewed; Command Center says 0 | misleading | yes: 0, same rule everywhere |
| 13 | Big picture | Wellness 2,180 under the AI brain while AKPs / proposal 2.1 say 2,338; the five functions did not add up to 4,058 (Identity's 158 missing) | misleading | yes: 2,338, read from the data |
| 14 | AI brain → StateFlips line, StateFlips AKP line | "2180 wellness AKPs" beside 2,338 elsewhere | confusing | yes: 2,338, and the AKP line says identity is counted under Wellness |
| 15 | StateFlips (Detail) AKP status line | "4024 draft, 0 reviewed, 0 approved" did not add up to 4,058 (34 replaced drafts unnamed); numbers unformatted | confusing | yes |
| 16 | API Hub, Chapters | "Balanced preset" unexplained | confusing (jargon) | yes: "Balanced, the middle of the Cost report's price options" |
| 17 | API Hub version tag | History stopped at v1; U203's change was not in it | wrong history | yes: v2 (U203) and v3 (U204) |
| 18 | AKPs → Tree | "The view is staging only … (draft, U183, U184)": on production since U200 | misleading (outdated) | yes |
| 19 | AKPs version tag | v5 said "Tree view on staging" with nothing after it | wrong history | yes: "on production since U200" |
| 20 | Buyer agent report (Summary help) | "On staging, the v1 / v2 switch" on a page that is on production | outdated | yes |
| 21 | Session builder, Buyer agent, Chapters, Wellness map, Therapeutic map, v6 before/after, AKP proposal 2.1 | File and function names in reader text (`stateFlipFormulas.ts`, `dimensions.ts`, `lib/progressModel.ts`, `akpProposal21.ts`, "(U183)", "(U197)") | confusing (jargon) | yes: plain words |
| 22 | Help drawer on the 19 operations pages | Help fell back to the menu hint only ("Every account and its activity") with no sample-data note | misleading | yes: sample-data note |
| 23 | /__demo module list | 7 admin modules described "Staging only." though on production | outdated (internal console) | yes |
| 24 | Version history drawer | Each line shows its update id (U###) | cosmetic | no: deliberate, it is how a version is traced and reverted; decision below |
| 25 | Every report's "All sources, with files and dates" | File paths shown (`src/admin/data/…`) | cosmetic | no: J166 asked every report to name the data it was built on; decision below |
| 26 | Buyer agent report → "What changed from v1" | "From" column lists module files (`audienceCnn.ts`, …) | confusing | no: same rule as #25 |
| 27 | Chapters (bottom) | "The data contract is in src/admin/data/chapters.ts and docs/FOR-BACKEND.md" | cosmetic | no: a note for the backend developer, labelled as such |
| 28 | Header at 402px | The page name in the header shrinks to two letters ("St…", "AI …") beside the Help, Updated and "Data is mock" chips | cosmetic (mobile) | no: needs a header layout choice (drop or wrap a chip); decision below |
| 29 | Big picture, proposals, Chapters | "Layer" means two things (AKP depth vs chapter stage Mood/Habit/Skill) | confusing | no: renaming is open since J254 |
| 30 | Command Center, AI brain, Big picture | His 10,087 AKPs and "127 champions, 94%" beside our 4,058 and 0 champions | confusing | no: both labelled ("prototype figure, not ours"); keep or drop is his call |
| 31 | AI brain → prototype table | Wellness note "Goal and strategy AKPs (WG, WS, …)" predates the PathAtlas import (methods, techniques, frameworks) | cosmetic | no: the table counts by the older family split on purpose; reword when the 2.0 naming replaces it |

Numbers checked and found consistent (no change): AKP total 4,058 on every
page; sleep 42 chapters is the business owner's plan, shown beside ours and
labelled; "34 chapters / 58 days" is the middle person and "65 days" sleep in
full, both labelled; 2,180 on Pricing is money, not AKPs.

## Needs your decision

1. **Update ids in version histories and source lists** (#24–#26). Keep them
   (traceability for us) or show dates only to the business owner?
2. **Phone header** (#28): which chip gives way at 402px so the page name can
   be read: "Data is mock", the Updated time, or the Help label?
3. **"Layer" vs "Stage"** (#29, J254): rename the chapter stages to "Stage"?
   His 1 Dec answer reserves "Stage" for compute stages 1–3.
4. **His prototype figures** (#30): keep 10,087 AKPs and "127 champions,
   94%" beside ours, or show them only on his thesis page?
