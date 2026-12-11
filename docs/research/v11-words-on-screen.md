# Words on screen, design v11 (402px)

Measured on 11 Dec 2026 in Chromium at 402 × 874, signed in, with `document.body.innerText` split on whitespace. The staging bar and the bottom tab bar are not counted, as in `v10-approved-features.md`.

The same method measured on v10 gives 33 words for the player with the check-in sheet, which matches the recorded v10 figure. Where the local catalogue state makes a page longer or shorter than the recorded v10 figure, the v11 figure is the recorded v10 figure plus the measured v10 → v11 difference.

| Screen | v10 (recorded) | v10 → v11 measured | v11 |
| --- | --- | --- | --- |
| Create (signed in) | 1,053 | 1,096 → 1,122 (+26) | 1,079 |
| Player with the check-in (after the chapter) | 33 | 33 → 48 | 48 |
| Progress | 117 | 124 → 150 (+26) | 143 |
| Settings | 104 | 105 → 129 (+24) | 128 |
| Plus (Upgrade) | 89 (measured) | 89 → 135 | 135 |

The Plus screen had no recorded figure, so its v10 count (89) is the target: v11 adds the comparison, the billing choice and the trial timeline.

These figures feed `src/admin/data/uxReadiness.ts` (`words.v11`).
