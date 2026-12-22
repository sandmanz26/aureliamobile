# J462 · Personas: a simpler directory and a layered persona detail

| | |
| --- | --- |
| **Date** | 2026-12-22 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J462 in `docs/WORK-JOURNAL.md` |
| **Update** | U355 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "right now it is too hard to look at the persona database, and the persona content is
too complex. Simplify the interface without losing any detail. Work in the background."

## Interpretation and assumptions

A head-of-UX pass on the J460 character sheet. Admin only, staging only (`RELEASES.personaSheet`). Progressive
disclosure: directory, then a plain summary, then groups, then every attribute in Expert view. Nothing removed, only
reorganised; no data file or simulation number changed. Consumer app and mobile layout untouched.

## Design note

### Pain points found (audit, 1440 and 375)

1. **Buried.** Admin → Simulation Board → Simulation tab → pick a person → Character sheet: 4 clicks, and the button
   sits 691 px down at 1440 and 1,483 px down at 375, under the trend and the tab bar.
2. **No directory.** Personas could only be found by scrolling the board's people list; no search, no filter by need,
   status or age, no sort.
3. **Everything open at once.** 99 attribute rows in seven panels with nothing collapsed: the sheet was 5,239 px tall at
   1440 and 9,843 px at 375; 233 words on the first screen at 1440.
4. **Jargon first.** Source chips read `A-psych`, `A-use`, `J448 persona-psychology.json`, `Brysbaert 2019`; raw keys
   and terms (MBTI, Big Five, ×1.145 multipliers) came before what they mean.
5. **No answer at the top.** "Who is this, how do they use the app, how are they doing" needed reading several panels;
   status sat beside the traits instead of leading.
6. **Duplication.** Need, status and Big Five shown in the header, the traits panel and the status panel; compare listed
   all ~90 shared rows, mostly identical.

### Before → after

| Measure | Before (J460) | After (J462) |
| --- | --- | --- |
| Clicks from the admin menu to one attribute | 4 + a long scroll | 2 (menu → card → group); Expert view opens every group |
| Words on the first screen of the detail | 233 (1440), 79 (375) | 118 (1440), 94 (375): the summary, not raw rows |
| Detail height before choosing a group | 5,239 px (1440), 9,843 px (375) | 980 px (1440), 1,154 px (375) |
| Attributes reachable | 99 | the same 99 (tested) |
| Compare | every shared row | differences first (84 of the shared rows differ for Maya and Tomás), "Show the same too" |
| Horizontal scroll | none | none (scroll width = viewport at 1440 and 375) |

### What changed and why

- **Personas** has its own page, `/admin/simulation/personas`: an entry in the admin menu under Wellness model, a
  Personas link in the Simulation Board header, and the persona's button on the board (now "Persona details") opens it
  on that person. Finding someone is no longer a function of the board's tab.
- **Directory:** one card per persona with name, age, work and the two traits furthest from average in words, the need,
  the status in the chosen iteration and four big numbers (Reached, Mood, Trust in AI, Patience). Search, filters (need,
  status, age band) and sort (name, age, furthest, mood gained). The iteration picker sits with the filters.
- **Detail, layer 1:** four big numbers and four plain lines: Who, Using the app, How they talk, Now.
- **Layer 2:** six plain groups, collapsed: How they are doing now, Personality, With the AI coach, How they use the
  app, How they text, Daily life. Each shows a one-line summary and how many attributes are inside.
- **Layer 3 (Expert view):** opens every group and adds each attribute's meaning, raw key and exact source. Source chips
  are plain words (measured / research / assumption) with the code in the tooltip.
- **Why progressive disclosure:** the people who open this want one of three answers (who, how they behave, how they
  did); the 99 rows are for checking a number, which Expert view keeps one tap away.

## What was done

- `src/admin/data/simulation/personaDirectory.ts`: pure view model over `personaSheet.ts` (groups, summaries, plain
  source words, directory rows, filters, sort, compare). It copies no number.
- `src/admin/pages/SimulationPersonasPage.tsx`: the page, the cards and the layered detail in a portalled sheet.
- Route in `src/App.tsx`, menu entry in `src/admin/AdminLayout.tsx`, link and button in `SimulationBoardPage.tsx`;
  the old dialog `SimulationPersonaSheet.tsx` removed (replaced).
- Tests: `personaDirectory.test.ts` (no stat dropped between sheet and groups; a new panel or `use-*` group still
  appears; plain source words; summary; filter, sort, compare) and `SimulationPersonasPage.test.tsx` (collapsed by
  default; Expert view renders every stat key of every persona).

## Files and pages

Staging: Admin → Wellness model → Personas (`/admin/simulation/personas`, `?it=`, `?p=`, `?vs=`, `?expert=1`).

## Goal / baseline / done when

Baseline: the J460 sheet (above). Done when a persona and any attribute are reachable in two taps, the first screen
answers who / app use / talk / now in plain words, every attribute is still there, at 1440 and 375 without horizontal
scroll.

## Results and verification

Screenshots in `docs/reports/persona-sheet/v2/`: `before-board-{1440,375}.png` and, for each width,
`after-<w>-directory.png`, `-detail-summary.png`, `-section-expanded.png`, `-expert.png`, `-compare.png` (taken after
the data loaded). Typecheck, lint, the unit tests and the build run.

## Commits

U355 `9da8306`, plus the records commit.

## Open questions

- Not on production until asked.
- A per-row "why" tap was folded into Expert view (one toggle instead of 99 taps); say if a per-row reveal is wanted.
- The plain-source rule reads a year in the citation as research; a new source code may need a word.

## Related documents

`docs/requests/J460-persona-character-sheet.md`, `docs/simulation/app-explore/NATURAL-USE.md`.
