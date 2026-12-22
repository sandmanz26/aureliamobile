# Coach chat artifact (test prototype, J467)

A one-page chat for a one-person MVP test, published as a private claude.ai artifact:
https://claude.ai/artifact/DQBRtcSD3EjSDqk3ohn4UE. It is **not the app** and has no backend.

## What the page is

An AI plus Aurelia's brain. An AI model writes the coach's replies; it is called through the
artifact's `sample` capability, on the viewer's own claude.ai usage. The brain supplies the rules,
the catalogue and the tools, and checks everything the AI proposes.

## What the brain is

- **The catalogue** (`catalogue.json`), built from `graph/admin-catalogue.json`: 125 StateFlips,
  1,147 script practices, and the reviewed need edges from `reviewed-edges.json`.
- **Tools the AI must use:** `find_stateflips`, `set_plan`, `practices_for`, `offer_chapter`. Each
  one validates its input and rejects unknown ids, so the AI cannot invent a StateFlip or practice.
- **The safety screen**, ported from `src/admin/data/safetyScreen.ts` (crisis, indirect and care
  patterns). It runs **before** the AI on every message, so a crisis message never reaches the AI.
- **The low-mood pause rule:** on a low-mood check-in the coach pauses the plan instead of pushing.
- **At most one chapter a day.**
- **The coach rules**, condensed from `docs/simulation/board/series-b/ai-coach/prompt-v1.md`.
- **Catalogue ids are stripped** from the replies before they are shown.

## Where data goes

Per-person private storage in the artifact (`data/users/<id>/coachstate`). Nothing is shared
between viewers and nothing reaches this repository.

## Limits

- The viewer needs a claude.ai account with access to the page.
- Cost is the viewer's model tier only, not production pricing.
- No audio yet: chapters are offered as text.
- English only.
- The safety patterns await clinician review.
- The separate page is not the app; nothing here changes `src/`.

## How to update

Change the source here (`index.html`, `catalogue.json`), then republish it to the same URL so the
link the product owner shared keeps working.
