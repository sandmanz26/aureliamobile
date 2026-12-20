# AKP 2.1 red team → AKP 3.0

U223 · J312 · 8 Dec 2026. The business owner asked to "stress test it a bit with red team" (brief 2026-12-05-akp-insights). The product owner asked for the roast and then a final structure: **AKP 3.0 = 2.1 + every fix the roast justifies**. 3.0 is a computed view (`src/admin/data/akp3/`), it does not change the live data, and it is on staging only (`RELEASES.akp3`). Page: Admin → AI brain → AKP 3.0 (`/admin/akp-3`).

Every count below comes from the live catalogue (4,058 AKPs) and is checked by `src/admin/data/akp3/akp3.test.ts`. The findings are also data in `src/admin/data/akp3/redTeam.ts`, so the page and this file say the same thing.

## Six attackers

| Angle | Question asked |
| --- | --- |
| AI engineer | Can an LLM pipeline select from this? Is it too deep or redundant? Are ids stable? |
| Wellness and clinical | Evidence, unsourced techniques, claims, safety |
| Product | Does it serve the app and the chapter builder? What is unused? |
| Data and analyst | Orphans, duplicates, long names, false precision, simulated evidence |
| Business and marketing | 18 Business dimensions (two empty), Brand vs Marketing |
| Skeptical investor | Is 4,058 bloat? What is the minimum that matters? |

## Findings

| # | Severity | Angle | Finding | Evidence | Fix in 3.0 |
| --- | --- | --- | --- | --- | --- |
| RT01 | Critical | Clinical | No AKP cites a study, yet 2,279 look evidenced | 0 of 4,058 name a published source. "Signal" is filled on 2,279 but has 253 different texts, one repeated 400 times: a measurement plan. | Evidence field: evidence-backed 0, practice-based 1,589, draft 2,469. Signal is called a measure plan. |
| RT02 | Critical | Data | Nothing reviewed, 61% drafted by us | 0 of 4,024 live AKPs reviewed (34 superseded). 2,469 drafted. | Review field and workflow (unreviewed → reviewed with claim check → approved → retired). Review the 1,549 core first. |
| RT03 | Critical | Product | Only 20 AKPs are used by a planned chapter | Sleep plan uses 20; no other StateFlip has AKPs per chapter. 1,568 "serve a StateFlip" by word match. | Core re-derived from use: chapter 20, route 625, workbook-wired 599, chapter kit 285, Business floor 20 = 1,549. All 125 StateFlips can fill script, voice, music and image from the core. |
| RT04 | High | AI | Too many candidates per slot | 1,147 Wellness script AKPs per slot; music 173, image 138, voice 114. | Selector reads core first: script 302, image 120, music 107, voice 105. Dormant never offered. |
| RT05 | High | AI | Ids not stable | Numbered in catalogue order; naming v2 changes 2,642 ids. | 3.0 ids frozen, pinned by a fingerprint test; new AKPs take the next free number; 2.1 id and sheet id kept. |
| RT06 | High | Data | A quarter connected to nothing | 383 orphans, 1,042 unused media AKPs; with 34 superseded, 1,094 different AKPs. | Dormant, not deleted: 34 superseded, 383 orphan, 677 unused media. |
| RT07 | High | Data | Names break his rules | 2,601 break one: 1,022 over four words, 1,644 Title Case, 628 symbols, 47 abbreviations, 23 duplicates. | Naming v2 adopted: 0 break a rule; old name kept. |
| RT08 | High | Business | Two empty Business dimensions; Business all ours | Buyer states and Business story & voice hold 0; their rows are in his Brand workbook (30, 10). 304 Business AKPs, all drafted, none in a chapter. | 16 dimensions; the two fold into Brand (Goals, Script). Business core is the 20 floor, labelled. |
| RT09 | Medium | Marketing | Brand vs Marketing open (AKP-1) | 1 Dec vs 2 Dec answers conflict; 30 MK- AKPs in Brand. | Default applied: 4 functions + Analysis, Marketing a group inside Brand. A grouping, no data changes either way. |
| RT10 | Medium | Analyst | False precision in AKP Insights | Modelled split shown as points to two decimals. | One decimal, labelled modelled. |
| RT11 | Medium | Product | "Layer" means two things | AKP depth and chapter stage share a word. | Chapter stage = Phase (VOC-1). |
| RT12 | Medium | Investor | 4,058 is a count, not an asset | 20 used, 0 reviewed, 0 cited. Foundation 1,000: 968 → core, 16 → extended, 16 → dormant. | Lead with the core and what it does; total is a catalogue size only. |
| RT13 | Low | AI | Five levels deep | Function → dimension → layer → sub-branch → AKP. | Tree kept for browsing; selection filters on function, media, tier. |
| RT14 | Low | Clinical | Clinical words, no safety field | 39 AKPs use therapy/treat/heal words, none in core. | Claim check is part of "reviewed". |

## AKP 3.0 in numbers

- **4,058 in, 4,058 out**: core 1,549 · extended 1,415 · dormant 1,094.
- **Core by reason**: in a chapter 20 · StateFlip route 625 · workbook and wired in 599 · chapter kit 285 · function floor 20.
- **Core by function**: Wellness 1,201 · Product 104 · Business 20 · Brand 99 · Analysis 125.
- **Naming**: 2,642 ids changed once and frozen; 2,601 names fixed; 0 break a rule.
- **Evidence**: 0 evidence-backed · 1,589 practice-based · 2,469 draft.
- **Review**: 0 reviewed · 0 approved · 4,024 unreviewed · 34 retired.
- **Business**: 16 dimensions, 304 AKPs; Buyer states and Business story & voice folded into Brand.
- **Marketing**: a group of 30 inside Brand.

## Rules (fixed, deterministic)

1. **Dormant**, in order: superseded by his workbook row; no link in or out; a media AKP serving no StateFlip and in no chapter.
2. **Core**, in order: used in a planned chapter; a StateFlip, its X/Y/Z steps or its check-in marker; from his workbooks and serving a StateFlip or linked; for script, voice, music and image, the extended AKP serving most StateFlips still missing that media (greedy, ties by links then id); any function under 20 core takes its most-linked.
3. **Extended**: everything else.
4. **Evidence**: a citation on the AKP (et al., DOI, PubMed id, "(Author, year)") → evidence-backed; from his workbooks → practice-based; else draft.

## What stays open for the business owner

- AKP-1: Marketing as its own function? (3.0 default: group inside Brand.)
- AKP-2: keep "Dimension" as a level? (3.0 keeps it.)
- Who reviews the 1,549 core first, and to what standard a citation is required before an AKP reaches a user.
- Whether Business AKPs are wanted at all before a Business feature reads them (today none does).
