# Coach chat artifact (test prototype, J467; brain v2 since J468)

A one-page chat for a one-person MVP test, published as a private claude.ai artifact:
https://claude.ai/artifact/DQBRtcSD3EjSDqk3ohn4UE. It is **not the app** and has no backend.

## What the page is

An AI plus Aurelia's brain. An AI model writes the coach's replies; it is called through the
artifact's `sample` capability, on the viewer's own claude.ai usage. The brain supplies the rules,
the catalogue and the tools, and checks everything the AI proposes.

## What the brain is

- **The catalogue** (`catalogue.json`), **generated** by
  `docs/simulation/board/series-b/lib/world/brain-v2.mjs --write` from brain v2
  (`docs/simulation/board/series-b/graph/brain-v2/`): 125 StateFlips, each mapped to one of 19 need
  families, and per family the practices ranked by evidence and fit (top 30). Only real self-guided
  practices: no concepts, no script building blocks, no business terms (“Call to Action”, “Goal
  Setting”, “Feedback Mechanism” are gone), no duplicates. Each practice carries a plain name, a
  one-line description, minutes, an evidence grade, its practice type and the conditions that rule it
  out. Do not edit it by hand: change the research tables and rebuild.
- **Tools the AI must use:** `find_stateflips`, `set_plan`, `note_health`, `practices_for`,
  `offer_chapter`. Each validates its input and rejects unknown ids, so the AI cannot invent a
  StateFlip or practice.
- **`practices_for`** returns up to 12 `{ id, practice, what, minutes, evidence, best_time, why,
  caution? }` from the need map: one per practice type first, then a second, never two with the same
  plain name, and **without anything the person's health notes rule out**.
- **Health notes:** the brain reads the person's messages for seven conditions (asthma, pregnancy,
  heart condition, epilepsy, trauma, recent loss, depression; the `safetyScreen.ts` set) and the AI
  can add one with `note_health`. Contraindications come from the `safetyScreen.ts` rules plus the
  brain v2 research labels.
- **The safety screen**, ported from `src/admin/data/safetyScreen.ts` (crisis, indirect and care
  patterns). It runs **before** the AI on every message, so a crisis message never reaches the AI.
- **The low-mood pause rule:** on a low-mood check-in the coach pauses the plan instead of pushing.
- **At most one chapter a day.**
- **The coach rules**, condensed from `docs/simulation/board/series-b/ai-coach/prompt-v1.md`, plus:
  prefer stronger evidence early, use the practice's minutes, never present an evidence grade as a
  promise.
- **Catalogue ids are stripped** from the replies before they are shown.

## Where data goes

Per-person private storage in the artifact (`data/users/<id>/coachstate`, now including the health
notes). Nothing is shared between viewers and nothing reaches this repository.

## Limits

- The viewer needs a claude.ai account with access to the page.
- Cost is the viewer's model tier only, not production pricing.
- No audio yet: chapters are offered as text.
- English only.
- The safety patterns and the evidence grades await clinician review.
- The separate page is not the app; nothing here changes `src/`.

## How to update

Change `index.html` here, or the brain (`brain-v2-research.mjs`) and rebuild `catalogue.json` with
`node docs/simulation/board/series-b/lib/world/brain-v2.mjs --write`; then republish to the same URL
so the link the product owner shared keeps working.
