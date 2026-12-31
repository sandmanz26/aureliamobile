# J550 · Icon sets on /__demo; gradients on Progress and sheets

| | |
| --- | --- |
| **Date** | 2026-12-31 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J550 in `docs/WORK-JOURNAL.md` |
| **Update** | U424 (`7d3f6ed`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "On the /__demo page add an option to change the icon set; I feel it is not quite right. Also try to have gradients play in a few places; right now the Progress page feels empty, you can play with a soft gradient and an animation in the background. Then every time a bottom sheet opens there is a gradient animation transition at its top."

## Interpretation and assumptions

- "Change the icon set": a real second family across the whole app, not a different line width only. Phosphor was chosen by the lead because it has every icon the app needs and five weights from one mapping. Which Phosphor icon stands for which Lucide icon is the lead's choice (294 pairs).
- The choice is kept in the browser that makes it. /__demo's flags are true or false and published to everyone; an icon family for every visitor was not asked for.
- Staging only, by the standing rule that new app work is off on production.
- "A few places" for gradients: Progress, the Chats page, the need mark of the person's own plan, and the sheets. Design 24 and the consumer app only.
- "Every bottom sheet": on design 24. Older designs are unchanged.
- Colours: gold and amber tokens. The brand orange has no token, so the warm end of the light is amber 300.

## What was done

**An icon set switch on /__demo, a moving light behind Progress, and a gold light at the top of every sheet.** The product owner (translated): “on /__demo add an option to change the icon set, it feels not quite right; let gradients play in a few places, Progress feels empty, use a soft gradient with an animation in the background; and every bottom sheet that opens has a gradient transition at its top.” **Icons:** every icon the app imports from Lucide (294) now comes through one generated wrapper (`src/icons/`, reached because Vite resolves `lucide-react` to it), and /__demo has an “Icon set” card with seven choices: Lucide (the app as it is), Lucide with a lighter line, and Phosphor in regular, light, bold, duotone and filled. Each of the 294 has a Phosphor drawing chosen by the lead (`scripts/icons/map.mjs`), so a set is never mixed. The choice is this browser’s only (not a flag, not published), staging only, and the Phosphor drawings are a separate chunk (788 KB before compression) loaded only when chosen and left out of the offline cache. Aurelia’s own marks (the four tabs, the logo) are not part of a set. **Gradients (design 24, consumer app):** `AuraV24`, three soft shapes in the brand’s golds that drift slowly behind the top of Progress and of Chats and fade into the page; the stuck title of Progress is clear at the top of the page and solid once scrolled; the need mark of the person’s own plan is a soft gold gradient. **Sheets (design 24):** the top of every bottom sheet carries a gold light that sweeps across as the sheet opens (1.8 s) and rests as a faint tint; it is a background image on the sheet, so no sheet’s layout changes. Nothing moves under reduce-motion. All colours are gold and amber tokens; no new value.

## Files and pages

See the U424 row. Pages: /__demo (Icon set), every page (icons), Progress, Chats, every bottom sheet on design 24.

## Where to see it on staging

/__demo, the "Icon set" card under Click insights: choose a set, then open any page. Version 24: Progress and Chats for the light; any sheet (the "All plans" pill on Progress) for the sweep.

## Goal, baseline, done when

- **Goal:** the icon family can be judged on the real screens; Progress no longer reads as an empty page; a sheet opening has a moment of brand colour.
- **Done when:** seen in the built app.

## Results

| | Before | Now |
| --- | --- | --- |
| Icon family | Lucide, fixed | seven sets to choose on /__demo; Lucide unchanged by default |
| Progress and Chats, top of page | flat | a slow gold light that drifts and fades into the page |
| A bottom sheet opening (design 24) | plain surface | a gold light sweeps across its top, then rests as a faint tint |

## Verification

Typecheck and lint clean. Tests: the whole suite was run once: 2,451 passed and 11 failed. Seven of the eleven were failing before this change (Home and Me read the chat list outside its provider in tests of designs 13 and 15, since the chats list was added; CI on the previous commit was red); they are fixed in this commit and pass. The other four are simulation tests that spawn a script, which cannot run in this container (its file-watcher limit fills the output buffer); they do not touch this change and were not checked here. New tests: the generated icon files are up to date and every icon has a drawing in the other family; with Lucide chosen an icon is the Lucide icon unchanged; the lighter line keeps a line an icon asked for itself; a Phosphor set keeps size and class and fills what was filled; the gradient rules name design 24 outside the admin, use gold and amber tokens only, animate transforms only for the aura and stop under reduce-motion.

Built app, 402 x 874, six plans and 100 chats (seeded): the aura's three shapes had different transforms five seconds apart; no sideways scroll; the Progress title's ground was clear at the top and solid after scrolling 260px; the plan sheet's light read 0.98 at 350 ms, 0.57 at 750 ms and 0.42 at rest; with Phosphor regular and duotone chosen on /__demo, Progress drew 26 icons from Phosphor and none from Lucide. Pictures looked at: Progress at the top and scrolled, the plan sheet at 350 ms, Chats, the chat list in duotone, the Icon set card, Progress at 1280px. The Phosphor chunk is absent from the service worker's precache list.

Measured contrast of design 24's secondary text (it was already under AA before this change): 4.06 on the plain page, 3.91 over the light beside the plan label, 3.95 on the sheet's "Close" at rest and 3.66 for a moment during the sweep.

**Not checked:** the starters sheet and the other sheets that do not use `.u-sheet` (the rule covers them; the script did not get one open); the admin and designs 1 to 23 with a Phosphor set (only design 24's Progress, Create and /__demo were looked at); icons whose Phosphor drawing means something slightly different (294 pairs chosen by name, not each reviewed on its screen); 320 and 375px; a real phone; frame rate on a slow phone; a screen reader; CI.

Weak points, said plainly: Phosphor's duotone plus sign has a square tint that reads oddly in "New chat"; a few pairs share one drawing (three sidebar icons, the two chart columns); the tab bar's four icons and the logo are Aurelia's own and do not change with the set, so a set can look mixed there; the light lowers the contrast of secondary text slightly, as measured above; on a wide screen the light is faint at the far corners.

## Commits

`7d3f6ed` (code), then the records commit.

## Open questions

- Which icon set, if any, becomes the app's own? If Phosphor: should the four tab icons be redrawn to match?
- Should the light also sit behind Create and Me?
- The secondary text colour of design 24 is under AA with or without the light; change it?

## Related documents

`docs/requests/J549-v24-chat-row-need-mark.md`.
