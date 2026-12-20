# Admin reading pass: roast and next pages

U224 · J313 · 8 Dec 2026. Head-of-design review of the first three pages
rebuilt on the admin reading primitives (`src/admin/components/read/`), and the
order in which the rest of the admin should follow.

## The primitives

| Primitive | What it is for |
| --- | --- |
| `READ` (`read/type.ts`) | The admin type scale as class compositions over existing tokens: H1 24, H2 20, H3 16, body `text-15` (16px rendered in Source Sans 3) at line-height 1.6 and max 68ch, caption `text-13`, eyebrow 12px uppercase with 0.08em tracking. Rhythm: 40/48px between sections, 16px heading to content, 20px card padding. No token value changed. |
| `ReadPage`, `ReadHeader` | A column capped at 1120px; title, version chip, one plain sentence of purpose. |
| `Section` | Eyebrow + title + one-line summary + content. |
| `KeyFacts` / `KeyFact` | 2-up on a phone, 4-up on desktop; big number, label, optional note. |
| `ScanList` | Rows: lead (initial or icon), title, one line, chips, chevron; a tap opens the detail. |
| `DetailDrawer` + `DetailList` | The existing Drawer, with label-over-value pairs for detail. |
| `Disclosure` | "Details" / "More" as a `<details>`, so the text stays in the page for find-in-page and tests. |
| `Chip`, `Lead` | Short labels (never colour alone) and the round initial. |

## Text density, before → after

Words of text rendered in the visible viewport at load (402×874 phone, 1280×800
desktop), and all words on the page at load (closed disclosures and drawers
excluded). Measured with Playwright on the dev server.

| Page | Above the fold 402 | Above the fold 1280 | Words on page at load | Page height 402 |
| --- | --- | --- | --- | --- |
| API Hub | 225 → **160** | 269 → **189** | 1,779 → **881** | 8,083 → 7,381 px |
| Dictionary | 144 → **95** | 198 → **116** | 1,246 → **882** | 7,099 → 5,707 px |
| Personas | 190 → **91** | 493 → **210** | 681 → 727 | 4,289 → 5,447 px |

Nothing was removed: `src/admin/components/read/readPass.test.tsx` opens every
supplier, every task in the function matrix and every dictionary word, and
checks every field the old cards rendered (name, vendor, price and its label,
date, pipeline step, API key, rate limits, licence, for/against, every
function's use, every term and full meaning) is still reachable; it also checks
the text moved behind disclosures on Personas.

## Roast

| Page | Issue | Severity | Status |
| --- | --- | --- | --- |
| API Hub | Suppliers were 22 dense cards in a 3-column grid of 11–12px text; checklist hidden in a `<details>` per card. | High | **Fixed**: rows per task (initial, name, vendor, price chip, status chip), full card in a drawer; 2 columns of tasks on desktop. |
| API Hub | The function-use table was a 720px-wide wall of sentences that scrolled sideways on a phone. | High | **Fixed**: a matrix of marks (still scrolls at 402, now 560px wide); a tap on the task opens every use in words. |
| API Hub | Status note and label legend were three run-on lines under the stats. | Medium | **Fixed**: behind "What the statuses and labels mean". |
| API Hub | The tournament is still the longest block on the page (five arm cards with bars); scoring criteria were above the slider. | Medium | **Partly fixed**: slider and outcomes first, scoring and limits behind a disclosure, 20px padding. Next: show only the champion per task with "+3 more". |
| API Hub | Matrix dots are a single blue; "uses / not used" is carried by the mark shape and an aria-label, but there is no visible legend. | Low | Next. |
| API Hub | The price chip repeats long strings ("$0.10 in / $0.50 out per million tokens") that wrap on a phone. | Low | Next: a short price in the chip, the full string in the drawer (already there). |
| Dictionary | 32 cards in a 3-column grid, each with icon, term, meaning, example and link: every word shouted at once. | High | **Fixed**: one row per word, first sentence of the meaning and the example; the full meaning, example and "where it is used" link in a drawer. |
| Dictionary | No A–Z order. | Medium | **Fixed**: By topic / A–Z switch; search kept and made sticky with a count of matches. |
| Dictionary | Key facts (32 words, 6 topics, …) are filler on a dictionary; they push the search below the fold on a phone. | Medium | Next: drop to one line, or move the search above them. |
| Dictionary | Rows with three lines (term, meaning, example) still read as text-heavy on a phone. | Low | Next: example only in the drawer if the owner still finds it dense. |
| Personas | The page opened on the Audience CNN card (six stat tiles of 11px text, a paragraph and a tree) before saying who the people are. | High | **Fixed**: "Who they are" first: four key facts, four people to open (the first of each of the four commonest life situations), the long description behind a disclosure. |
| Personas | "What changed from v4" was a 12px list with "v4 / v5" prefixes on every value. | Medium | **Fixed**: a labelled table on desktop (Measure / Set v4 / Set v5), labelled pairs on a phone, 14px text and 12px row padding. |
| Personas | Cluster tree pills were 12px with 6px vertical gaps; branches touched. | Medium | **Fixed**: 13px, 10px between branches, 16–20px figure padding, connector lines re-aligned. |
| Personas | Page height on a phone grew by ~1,150px: the new summary is added on top, and the Summary tab below still repeats facts (1,000 people, 12 dimensions, 25 risk-flagged) a second time. | High | Next: fold the Summary tab's `PageSummary` stats into the new "Who they are" block and keep only the identity visual and next steps there. |
| Personas | The persona cards have no avatar initial; they reuse the v4 card so the drawer stays the shared one. | Low | Next: add an initial to the shared v4 card (also improves Detail). |
| Personas | The Summary tab's 12 identity tiles still truncate their values ("Loneliness → connecti…"). | Medium | Next: 3 columns on desktop, wrap values. |
| Personas | The Audience CNN stat tiles still use the 11px label size. | Low | Next: swap to `KeyFact`. |
| All | Admin renders in Source Sans 3, not Mulish (index.css); the reading scale follows what renders. | Info | Recorded; no change. |
| All | Dark theme: chips and cards hold contrast; the dashed "not integrated" chip is faint on near-black. | Low | Next: a stronger border in dark. |

## Next pages, most text-heavy first

Words on the page at load, at 402px (same method; fold = words in the first screen).

| Order | Page | Words at load | Fold | How |
| --- | --- | --- | --- | --- |
| 1 | AKPs (`/admin/akps`) | 3,726 | 189 | Key facts (total, per function, reviewed); catalogue as a `ScanList` with filters; every AKP's fields in a drawer (`AkpDetail` exists). |
| 2 | Big picture | 2,131 | 94 | Low fold but the trees unfold huge: keep the visual, put each concept's definition in a drawer. |
| 3 | Chapters | 1,543 | 183 | One row per chapter (layer, minutes, cost chip); prompt, AKPs and check-in in a drawer. |
| 4 | Buyer agent report | 1,460 | 206 | Iterations as rows (hypothesis → decision chip); the run detail in a drawer. |
| 5 | AKP proposal 2.1 | 1,426 | 153 | Already uses "More"; move to `Section` + `Disclosure` for consistent rhythm. |
| 6 | Command Center | 1,146 | 211 | Highest fold density: key facts first, the feature subset as rows. |
| 7 | AKP Insights | 1,100 | 151 | Attribution tables to a matrix with tap-for-detail, like the API Hub. |
| 8 | Cockpit rules | 771 | 239 | Highest fold of all: rules as rows with the full text in a drawer. |

Below ~500 words (AI brain overview, StateFlips, session builder, funnels,
Cost, Competitors, User journey) are fine for now; adopt `READ` type sizes when
they are next touched.
