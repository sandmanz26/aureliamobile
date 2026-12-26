# J511 · What the chat can give back

| | |
| --- | --- |
| **Date** | 2026-12-26 |
| **Requested by** | The product owner |
| **Kind** | Docs |
| **Journal** | J511 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code) |

## Original request

Translated: "Good. Then what we need to make sure of: the result of AI + AI brain against AI solo must be better with the AI brain. Please make sure of that. Do it in a separate place. Meanwhile send me the document about generated content from the chat: what there is."

## Interpretation and assumptions

- Two things. The comparison is its own request (J512), run by a background agent in its own worktree. This entry is the document.
- "Generated content from the chat" = every kind of answer the chat gives and what each leaves the person with, and which of it AI will generate once there is a backend.

## What was done

**A document of everything the chat can give back, and a separate test of AI with the brain against AI alone started.** `docs/reports/chat-content/aurelia-chat-content.pdf` (five pages), read from the same list the app uses (`src/interactions/registry.ts`, copied to `registry.json`): 26 kinds of answer, 25 working; 6 things to keep (3 files: a note for a doctor, the plan, a calendar file; 3 pieces of writing), 4 guided in the chat, 1 with sound and picture (the session maker, an example recording today); all by set rules today. The last page says what becomes generated with the mini backend (the reply, the chapter’s words, voice, picture, music) and what each costs. The brain-against-solo comparison runs in its own worktree as J512.

## Files and pages

`docs/reports/chat-content/build-pdf.mjs`, `registry.json`, `aurelia-chat-content.pdf`.

## Where to see it on staging

The same list, live: Admin → Interaksi. The chat itself: design 18 or later → Today → the ask field.

## Goal, baseline, done when

- **Goal:** one document that says what the chat makes, in plain words.
- **Baseline:** the list existed only in the admin page.
- **Done when:** every answer in the registry is in the PDF and the pages were looked at.

## Results

26 answers in five pages; counts by what is made on page 1.

## Verification

The PDF is built from the registry copy (26 entries, the same number as `REGISTRY`). Pages rendered and read; nothing overflows.

## Commits

One, documents only.

## Open questions

- "What is made" labels (file, words, guided, card) are ours, written from the cards.
- The costs on the last page are estimates from listed prices.

## Related documents

`docs/requests/J502-interaksi-and-a-chat-that-does.md`, `docs/reports/backend-options/`.
