# Admin UX recheck, 2026-11-28 (U152, J209)

The ask: "make sure the UX is clear; work as head of product and design; please recheck it." The reader is the business owner, who is not technical. He uses the admin to understand the AI brain, StateFlips, AKPs, the reports and the personas, and to edit AKPs. Admin "phase 2" (the component overhaul) was dropped, so this round makes targeted fixes only.

**How it was checked.** A staging-like build (`VERCEL_ENV=preview`, branch `web_app`) was served with `vite preview`. Playwright walked each task end to end at 1440px, and the key tasks again at 402px. Every step was screenshotted and the screenshots were looked at. The before and after shots are in the session scratchpad under `uxrecheck/{before,after}/`. There was no horizontal scroll on any page at either width. The only console errors were `404 /api/clicks`. That comes from the click-insights endpoint, which `vite preview` does not serve (no serverless), so it is not an app error.

## Per task

| Task | Before | After | What changed |
| --- | --- | --- | --- |
| First visit: Start here | Some friction | Clear | Added "First visit? Read in this order" (AI brain → StateFlips and its AKP catalogue tab → All reports → Your asks) and a fold-out "Words used on every page" read from the shared glossary. Before, the page offered three equal cards and no starting point. |
| Your asks tracker | Some friction | Clear | The heading said "19 not started" but no chip had that name. It now says done / not started yet, and the description explains that Open + Received means "not started". Added an empty row for a filter with no asks. |
| AI brain (5 functions, chance, ranking) | Clear | Clear | No change. Summary → Detail links land on the right section. |
| StateFlips: find sleep, bad→good, chapters, chance, cohort graph | Some friction | Some friction | Typing "sleep" into the sidebar search gave "No menu matches", a dead end. The search now also reads each page's hint, so "sleep", "AKP" and "cost per" find StateFlips and Cost. The drawer's "Cost per flip (stage 1)" now reads "Cost per StateFlip (learning stage 1)". The Detail page is still very long (see Remaining). |
| All StateFlips list | Clear | Clear | No change. |
| AKP catalogue: understand, find, read | Some friction | Clear | List chips said "3 goals" for the number of StateFlips served, which read like goal AKPs. They now say "3 StateFlips". "his briefs" / "his marketing ReadMe" now say "the business owner's". |
| AKP: edit, link (drawer), revert | Confusing | Clear | Save, add link, remove link, delete, restore and revert gave **no visible confirmation**. The drawer remounts on each change and dropped the note. Each action now shows a status line ("Saved 1 change. It is in History below and can be undone with Revert to original.", "Link added: …", "Reverted: …"). "Export JSON / Import JSON" became "Save edits to a file / Load edits from a file", with one line saying what they do and how to start editing. |
| AKP: link by dragging in the graph | Some friction | Some friction | The drag works (verified: 1 edit, the ring shows "edited"), but the only feedback is the edit counter. |
| AKP: export xlsx/csv | Some friction | Clear | The buttons now say what they contain: "Workbook (.xlsx, generated draft)" and "AKPs / Links (.csv, with your edits)". The xlsx does not carry admin edits, and before this change that was easy to miss. |
| AKP graph: zoom, follow the path, labels | Some friction | Clear | Labels used to scale with the zoom, so zooming in never pulled overlapping labels apart. They now stay at 11px on screen. Any label that would collide with one already placed is hidden, and comes back on hover, focus or when lit (the goal and the most-linked nodes win). The node's name stays in its tooltip and aria-label. |
| How a session is built | Clear | Clear | No change. |
| Therapeutic funnel | Some friction | Some friction | The StateFlip picker is a 125-option select with ids first. It works, but you cannot search it. Not changed. |
| Personas (filters, drawer, identity) | Clear | Clear | No change. Filters narrow the count, and the card opens the profile drawer at both widths. |
| Buyer agent report (tests 8 and 9) | Clear | Clear | Each test card states A versus B, the would-try and would-pay counts, and why it changed. No change. |
| Cost (cost per StateFlip) | Some friction | Some friction | The glossary term is now "Cost per StateFlip" and says that tables shorten it to "cost per flip". The data labels in `costModel.ts` / `reportMetrics.ts` still read "per flip" (see Remaining). |
| How numbers are made | Clear | Clear | No change. |
| All reports | Clear | Clear | No change. |
| Sidebar navigation and search | Some friction | Clear | Search now reads the hints. The no-match text says what to try. The drawer's search box gets the same gold focus ring as the sidebar's. |
| Summary / Detail tabs and drawers | Clear | Clear | Esc closes the drawers, and links scroll to the right Detail section. |

## Terminology (shared term list)

`src/admin/data/glossary.ts` was already the shared term list: report tooltips use it, and tests enforce marking. Start here now renders nine of its entries (StateFlip, AKP, Audio session (chapter), Chance it works, Cost per StateFlip, Persona, Simulated, Assumption, Measured). The words a newcomer meets therefore have one definition across pages. Two entries were clarified:

- **chapter:** "the StateFlip pages call it a chapter".
- **cost per StateFlip:** "tables shorten it to cost per flip".

## Remaining (not done, why, effort)

1. **"Healing Map" / "How Aurelia heals" naming.** Not renamed because the decision is pending with the product owner. The sidebar shows "Healing map" (lower-case m) while the old nav and the page say "Healing Map". Once the name is decided, align the casing. Effort: 15 min.
2. **"per flip" in data labels.** About 25 strings in `costModel.ts`, `reportMetrics.ts`, `aiBrain.ts`, `dataSources.ts` and `stateFlipSleep.ts`. Several of these are asserted by tests and are report-metric ids, so the brief kept data out of scope. Fix: one pass renaming the labels to "per StateFlip" and updating the tests. Effort: 1–2 h.
3. **StateFlips Detail length.** The sleep tab alone is about 7,300px at 1440 before the "All StateFlips" and "AKP catalogue" tabs. A table of contents or folding the formula sections would help. That is a layout change, so it was left out of this targeted round. Effort: half a day.
4. **Drag-to-link feedback.** Linking by drag updates the edit counter and the "edited" ring but shows no "Linked A → B" line. This needs the edit bar's message lifted into the edit store. Effort: 30 min.
5. **Therapeutic funnel picker.** The picker is a 125-option select. A searchable combobox would match the StateFlips list. Effort: 1 h.
6. **Graph zoom buttons can nudge the page scroll** at 1440 (seen once in the walk). Cosmetic. Effort: 30 min to investigate.
7. **402 keyboard order on report summaries.** Glossary terms are focusable spans (for their tooltips), so Tab visits them before the next-step links. This is intended for tooltip access, but it is a long path. Consider `tabIndex` only on the first occurrence. Effort: 1 h.
8. **AKP search matches inside words** ("rain" finds "Drain"). This is the existing substring search. A word-start match would be clearer. Effort: 30 min.

## Screenshots

`before/` and `after/` share the same names:

- 01-start-here
- 02-your-asks
- 03-ai-brain (and 03b detail)
- 04-stateflips (and 04b detail)
- 05-sf-search-sleep
- 06-session-builder
- 07-ther-funnel
- 08-personas
- 09-buyer-agent (and 09b detail)
- 10-cost (and 10b detail)
- 11-metrics
- 12-all-reports
- 13-akp-catalogue
- 14-search-{sleep,AKP,costper}
- 15-all-stateflips-sleep, 15b-flip-drawer
- 16-akp-search-rain, 16b-akp-drawer, 16c-akp-saved, 16d-akp-history, 16e-akp-reverted
- 17-akp-downloads
- 18-graph, 18b zoom, 18c follow the path, 18d–18g drag-link and zoomed labels
- 19-personas detail, 19b filtered, 19c persona drawer
- 20-buyer-test8, 20b test9
- 21-cost-per-flip
- 22-summary-link

Each comes in a `-1440` version, plus a `-402` version for the key tasks.

## Fixed in U153

Remaining items 2–8 are done. Item 1, the Healing Map rename, still waits for a decision.

- **"per flip" (2).** Labels shown to users now say "per StateFlip", or "per person helped" where the price or the money per person is meant ($19.99, revenue). This covers the cost model, report metrics, AI brain, data sources, the sleep terms, the Cost report, the metric chart and the Healing map. Ids and field names (`costPerFlip`, `cost-sf-flip-avg`, `cost-per-flip`) are unchanged. The glossary no longer says that tables shorten the term.
- **StateFlips Detail length (3).** The "Sleep, in full" view has an "On this page" table of contents. From lg up it is a sticky column of anchors that marks the section you are reading; below lg it is a single select. Jumps update `#hash`, open a folded DOJO links section, and land below the staging bar. A `#sf-…` link also opens Detail from Summary (PageTabs).
- **Drag-to-link (4).** A link made by dragging or Connect now shows "Linked A → B (type). Saved as an edit. Undo". Undo removes that one edit.
- **Funnel picker (5).** The picker is now a searchable combobox (`components/FlipCombobox.tsx`, WAI-ARIA combobox and listbox). It groups the StateFlips by dimension. Typing matches the start of a word in the title, id or dimension. ↑ ↓ Home End move through the list, Enter picks and Esc closes.
- **Zoom nudging the scroll (6).** Clicking Zoom and Fit with the mouse no longer moves focus, so focus cannot scroll the page. The keyboard still reaches the buttons. Measured: 0px scroll change over 6 clicks at 1440. The original nudge was seen once and was not reproduced before the fix.
- **402 tab order (7).** Only the first mark of each glossary word on a page is a tab stop. Repeats keep the underline, hover and tap, but the keyboard and screen readers treat them as plain text. On the Cost summary this cuts 13 term stops to 6. The definition is the same everywhere, so skipping repeats loses nothing.
- **AKP search (8).** Every query word must match the start of a word, so "rain" no longer finds "Drain". Exact id or name matches rank first, then names that start with the query (`data/akpSearch.ts`, tested).

Checked with Playwright at 1440 and 402 (scratchpad `uxfix2/`). No page scrolled sideways and there were no console errors.
