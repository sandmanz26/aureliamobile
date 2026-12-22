# J467 · Coach chat artifact: an AI plus the brain, source kept in the repo (docs only)

| | |
| --- | --- |
| **Date** | 2026-12-22 |
| **Requested by** | The product owner |
| **Kind** | Prototype (records) |
| **Journal** | J467 in `docs/WORK-JOURNAL.md` |
| **Update** | none (docs only) |

## Original request

The product owner (translated) asked whether an artifact could simulate "AI brain + AI API", then:
"make the artifact, focus on the chat page only, but it must stay aligned with our AI brain, since
our database is there too: AI + AI brain."

## Interpretation and assumptions

A test page, not app work: a private claude.ai artifact for a one-person MVP test, with no backend.
An AI model writes the replies; the brain (catalogue, tools with id validation, safety screen,
low-mood pause, one chapter a day, prompt-v1 rules) constrains it. This request records it and keeps
the source in the repo. It does not reopen J465: the product still runs on the virtual brain.

## What was done

Source copied to `docs/prototypes/coach-chat-artifact/` (`index.html`, `catalogue.json`) with a
README covering what the page is, what the brain is, where data goes, limits and how to update.

## Files and pages

- `docs/prototypes/coach-chat-artifact/index.html`, `catalogue.json`, `README.md`
- Artifact: https://claude.ai/artifact/DQBRtcSD3EjSDqk3ohn4UE (private)

## Staging location

None: the page is not part of the app.

## Goal / baseline / done when

Goal: the product owner can try a chat of an AI held to the brain's rules. Baseline: none. Done when
the page is published and its source and limits are recorded here.

## Results

Published. Not yet tried by a test person.

## Verification

`npx vitest run --maxWorkers=2 src/guides` (records).

## Commits

The commit that adds this file.

## Open questions

Whether the test result should change the J465 decision (no real LLM) is for the product owner.

## Related documents

`docs/prototypes/coach-chat-artifact/README.md`, J465, J466, `src/admin/data/safetyScreen.ts`.
