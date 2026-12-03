# 2026-12-04 · AKP approval checklist (final AKP audit for the business owner)

Today's goal: the business owner approves the AKP system. Same list as the "Ready for your approval" block at the top of `/admin/akp-proposal-2` (`APPROVAL` in `src/admin/data/akpProposal2.ts`), which goes to production with the AKP data (U184, J244).

Sources: `docs/briefs/EUGENE-CONTEXT.md` §0 (A30, A66–A70, A73, A76, A77), the briefs of 2026-11-27, 12-01, 12-02, 12-03 and 12-04.

## His asks

| Ask | Ref | Status | What is true in the code |
| --- | --- | --- | --- |
| One universal naming in all four functions | A67 · D8 | **Partly** | Every AKP has uId (e.g. WL-MET-012), function, dimension, layer, old id kept; on production since 3 Dec. 994 names are over 4 words and were not renamed (waits for his naming pass). |
| 4 functions + Analysis | A66 · D1 | **Done** | Every AKP is in Wellness, Product, Business, Brand or Analysis. |
| Knowledge tree per function | A69 · D10 | **Done** | The 2.0 tree he liked ("I like this structure") is canonical: `uDimension` = its branch on every AKP; every branch has a count (below). The /admin/akps Tree view itself is staging only (UI). |
| Brand media pipeline for marketing | A68 · D9 | **Partly** | Script → Voice → Music → Image → Video mapped from his workbook as data; nothing generates Brand media yet. |
| Marketing inside Brand | A30 · D2 | **Done** (his call open) | Marketing mechanics = MK- group inside Brand. |
| PathAtlas imported | A73 | **Partly** | 737 Wellness AKPs under Script (sub: "Path · category"); Path steps 5–7 restated. The script atlas Google Sheet is not imported. |
| Brand & Marketing workbook imported | A68 | **Done** | 215 rows, his ids kept; 34 of our drafts marked superseded (kept). |
| 16 build steps → 8 | A66 · D6 | **Open** | Proposal only; How a session is built still shows 16 steps. |
| Before/after page for every version | A70 · D11 | **Done** | /admin/akp-proposal-2, /admin/versions/v6, /admin/versions/v7. |
| Business is business, b2c/b2b inside | A77 | **Done** | B2C 99, B2B 47, B2B2C 83, Shared 75 as a level (`uSub`) inside each Business branch. |
| Chapter repetitions from training models | A76 | **Next** | Research drafted (`docs/research/chapter-repetitions.md`, draft, not applied); chapter model unchanged. |

## Decisions he must tick (D1–D11)

D1 four functions + Analysis · D2 Marketing inside Brand · D3 one 8-field AKP shape · D4 media as tag and dimension · D5 Identity as person context · D6 16 steps → 8 · D7 add columns, delete nothing · D8 Function → Dimension → Layer → AKP · D9 Brand media pipeline for marketing · D10 a knowledge tree per function · D11 before/after page per version. All open; listed under "Your decisions" on the page.

## The canonical tree (today's catalogue, 4,058 AKPs)

- Wellness: Goals 500, Script 1,147 (incl. PathAtlas 737), Voice 114, Music 173, Image 138, Video 108 (+ Person context 158)
- Product: Goals 42, Experience 126, Flows 126, Look and feel 84, Context 126, Skills 42, Platform 50
- Business: Goals 9, Channels 180, Pricing 40, Retention 45, Growth tests 30; inside them B2C / B2B / B2B2C / Shared (Channels: 72 / 27 / 81 / –)
- Brand: Goals 110, Script 185, Voice 30, Music 10, Image 30, Video 50, Channels 141, Skills 59
- Analysis: signals 205

## Mismatches between the code and his plan (honest)

1. **The 8-field AKP shape (D3) is not on every AKP.** The universal fields are there; `transition` exists only on goals and Buyer StateFlips, `example` is in the description text.
2. **16 → 8 steps (D6) is not built.** The session builder still has 16 steps.
3. **Analysis is "signals, not AKPs" in 1.0**, but the 205 check-in markers are still rows in the AKP list and counts.
4. **Brand media exclusive counts are our choice.** "Brand Styles & Tones" feeds Voice, Music, Image and Video; to make every branch add up it is counted once, under Music (10). Music has no other Brand AKP.
5. **The imported 952 AKPs are not in the Foundation 1,000.**
6. **Names:** 994 names exceed the 4-word rule.
7. **Proposal 1.0 is frozen at 3,106** (the catalogue it was written on); the live catalogue is 4,058. Documents sent earlier (delivery sheet, AKP README) still say 3,106.
8. **The B2C / B2B / B2B2C rule is ours** (channel table + keywords + layer), not from his sheets.
