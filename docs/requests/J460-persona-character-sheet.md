# J460 · Persona character sheet on the Simulation Board

| | |
| --- | --- |
| **Date** | 2026-12-22 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J460 in `docs/WORK-JOURNAL.md` |
| **Update** | U353 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): when opening the persona menu, see the persona's attributes, like looking at a
character in a game: attributes, status and so on, complete.

## Interpretation and assumptions

An admin-only, staging-only sheet on the Simulation Board. One source of truth: the sheet reads the existing files and
copies no number. The status part follows the iteration chosen in the sheet. Consumer app and mobile layout untouched.

## What was done

- `src/admin/data/simulation/personaSheet.ts`: builds the sheet from persona-psychology.json (A-psych),
  app-explore/natural-use/<id>.json (A-use, rendered generically; a field written as `{ value, unit, description }`
  uses its own words, otherwise a glossary meaning, otherwise the key name), the iteration file (persona, voice, run
  state), texting-norms.json (measured, with the human band) and seriesB-report.json (series cost line).
- `src/admin/pages/SimulationPersonaSheet.tsx`: portalled sheet: portrait header (name, age, role, MBTI, need, status
  chip), Big Five bars and radar, Status with mood path, panels Personality, AI interaction, App use, Texting style,
  Life and routine; compare two personas; persona and iteration pickers. Gold gradient accent, Figma tokens, light only.
- Button "Character sheet" on the persona header (Simulation tab), lazy-loaded; flag `RELEASES.personaSheet`.
- Unit test `personaSheet.test.ts`.

## Files and pages

Staging: Admin → Wellness model → Simulation Board → Simulation tab → a persona → Character sheet (`/admin/simulation`).

## Goal / baseline / done when

Baseline: a one-line psychology strip. Done when every attribute and the run status show with source, at 1440 and 375
without horizontal scroll.

## Results and verification

Screenshots in `docs/reports/persona-sheet/` (desktop-1440 and mobile-375: top, full, compare). Measured scroll width
equals viewport at both widths. Typecheck, lint, tests and build run.

## Commits

U353 `31a6de1`, plus the records commit.

## Open questions

- Texting statistics exist only for the 1st and 8th (texting-norms.json); other iterations say "not measured".
- Cost is the series-wide line from the report, not per persona.
- Not on production until asked.

## Related documents

`docs/simulation/app-explore/NATURAL-USE.md`, `docs/simulation/board/series-b/lib/world/persona-psychology.json`.
