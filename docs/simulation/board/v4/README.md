# Simulation board v4 data, shown as version 8 · iteration 1, rigorous (J393, J394, J395, J396, J397)

Source of version 4 of the private artifact "Aurelia simulation board", https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9. Replaces version 3 (`../personas.js`, `../chats.html`), which the product owner rejected because it jumped from chapter 1 to 9, 16 and 40, did not cover all of the business owner's actions, and was not tied to the AI brain or the AKPs. **Version 6 (J395) turns "Results per persona" into a compact list (one row per persona: bar of chapters out of 40, outcome, one-line reason, details behind ⓘ).** **Version 5 (J394) is the compact view of the same data:** each message shows the agent, action id, "uses N AKPs" and the one-line why; an "ⓘ Details" toggle holds the rest; the chapter header is one line and the AKP strip sits behind "ⓘ AKPs in this chapter". `page.html` carries this rendering (so `build-page.mjs` reproduces it) and `aurelia-simulation-board.html` is the built page. Standing rule: details behind ⓘ toggles; first view shows chat + one-line why. Not part of the app: nothing here is built by `npm run build`, nothing lives under `src/` or `api/`.

Standing rule for every iteration: **no skipped chapters; every business-owner action covered; brain data cited.**

| File | What it is | Kind |
| --- | --- | --- |
| `extract-brain.mjs` | Loads the real modules through Vite's SSR loader and writes `brain.json`: the four StateFlip plans (`scenarioGraph.ts` `flipFacts`), the Script AKP of each lead practice (`akps.ts`), each StateFlip's Voice/Music/Image kit (`akpAssembly.ts` `chapterKit`), the 20 AKPs of sleep chapter 1 (`akpChapterGraph.ts`), and the tweak AKPs (`akpAssembly.ts` `byName`). Every field names its source in `brain.json` `sources`. | real brain data |
| `bo-actions.txt`, `bo-uiux.txt` | The business owner's two action PDFs (Revised 100 Coach-Guided AI Chat Actions; 100 Before & After AI Chat UI/UX Actions) as `pdftotext -layout` text. | business-owner input |
| `parse-actions.mjs` → `bo-actions.json` | The 100 actions: id, chapter, stage, window, action, rationale, and the UI/UX line with the same id. Action 099 is fixed by hand from the text (a layout break). | business-owner input |
| `templates.mjs` | One Aurelia message per action, the agent that sends it and its UI element; filled at run time with the chapter's brain data. | ours |
| `personas.mjs` | The same 10 fictional personas as version 3, with numeric traits and a small phrase bank. | simulated / ours |
| `simulate.mjs` → `sim.json` | The run: every brain chapter in order until StateFlip, drop or care route; seeded rolls (seed `iter1`); the brain's own `steer()` (`checkInSteer.ts`) and `TOLERANCE_DAYS` (`chapterRepetition.ts`). Also the mapping of the 20 business-owner chapters onto the 40 brain chapters and the coverage of actions 001–100. | simulated |
| `build-page.mjs` | Computes the summary and findings from `sim.json` and writes `aurelia-simulation-data.js` (`window.SIM = …`) beside a copy of `page.html` as `aurelia-simulation-board.html`. | |
| `page.html` | The page: summary, mapping, per-persona chats (chat left, annotations right, collapsible chapters, AKP strips), coverage table, AI brain alignment. | |

## Rebuild

```bash
node docs/simulation/board/v4/extract-brain.mjs     # brain.json from the repo modules
node docs/simulation/board/v4/parse-actions.mjs     # bo-actions.json
node docs/simulation/board/v4/simulate.mjs          # sim.json
node docs/simulation/board/v4/build-page.mjs <outDir>
```

Publish `<outDir>/aurelia-simulation-board.html` with `aurelia-simulation-data.js` as a supporting file at the same relative path.

## The mapping rule

The business owner's list has 20 chapters (Mood 1–7, Habit 8–14, Skill 15–20); the brain plans 40 to the StateFlip (Mood 1–9, Habit 10–22, Skill 23–40). Each of his stages goes on the brain stage of the same name, in order. Within a stage every brain chapter takes his next chapter, except the brain's extra chapters (2, 6 and 12), which repeat the chapter before them: deloads first, then the most revisited chapters (earliest on a tie), never the first or last chapter of a stage. His chapter 20 therefore always lands on brain chapter 40. All 100 actions land on at least one brain chapter for every StateFlip.

## What is not in the brain data (said on the page)

- Voice, Music and Image AKPs exist per StateFlip (the kit), not per chapter. Every chapter uses the kit until a tweak swaps one.
- Only sleep chapter 1 has a full AKP graph (20 AKPs). No other chapter or StateFlip has one.
- Wearable readings are not simulated; data and insight cards show only the persona's simulated check-ins.
- The action list is written for sleep; for stress, anxiety and low mood the templates use a neutral wording (`[[sleep||other]]` in `templates.mjs`).

## Next iteration

Iteration 2 (proposed, not run): the four typed questions (001, 011, 072, 082) become chips with an optional "say more" field. Everything else stays fixed. The referral finding (the brain's `steer()` refers on three falling after-scores even when each chapter lifted mood) goes to the clinical lead, not into the playbook.
