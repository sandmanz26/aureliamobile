# J495 · What Aurelia could give back besides text

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Research |
| **Journal** | J495 in `docs/WORK-JOURNAL.md` |
| **Update** | None (no code changed) |

## Original request

Translated from Indonesian: "The audit should not only look at that but at features: what could be added from the AI's
answers, what the AI could generate and so on; consider many things, and of course do deep research."

## Interpretation and assumptions

- It extends the product audit (J494) and does not replace its order: the safety net stays first.
- "What the AI could generate" is every kind of answer beyond text: something to follow, sound, a card, a page, a draft, voice, pictures.
- The product still has no live AI (J465), so each idea says what works on fixed rules and what needs AI.

## What was done

**What Aurelia could give back besides text: 34 kinds of answer, six to build, one to test** (extends the product audit J494; deep research, records only). Main finding: an answer should be something the person does, not more to read. In order: (1) do it with me, a practice followed step by step on screen; (2) a plan for 3 am; (3) put a worry down until tomorrow; (4) help to write to a real person; (5) your week in your words; (6) slow music that fades; test (7) one personal line before a recorded practice. All six run on fixed rules (J465 stands) and none may come before the safety net and the health question. Not to build: a voice to talk with, an AI friend, whole sessions, pictures or films made per person, reading feelings, scores, strict sleep timetables, supplements, labels. Files: `docs/reviews/ai-answer-features-2026-12/`.

## Files and pages

`docs/reviews/ai-answer-features-2026-12/`: `aurelia-answer-features.pdf` (12 pages, seven drawn phone screens), `RESEARCH.md` (inventory,
evidence, rules, the scored list, limits, sources), `list.mjs`, `table.mjs`, `build-pdf.mjs`.

## Where to see it on staging

Nothing new on staging. The phones in the PDF are drawings, labelled "Mock-up, not built".

## Goal, baseline, done when

- **Goal:** know which answers are worth building, in what order, and which to refuse.
- **Baseline:** in v18 a typed message gets text and a session to change.
- **Done when:** at least 25 kinds scored, at most eight recommended, each with an example, a rule for when it must not appear and a test of success.

## Results

34 kinds: six to build (15 to 22 agent hours), one to test, 12 refused, the rest cut, folded in or later. For the retreat: 1, 5, 2, 3.

## Verification

Sources opened on 24 December 2026 (studies as abstracts; what was seen only in a search result is marked so). Costs come from
the backend proposal's variables. Every PDF page looked at; `src/guides` tests pass. **Not checked:** full papers, a lawyer, a
clinician, a teacher, a real person, generation speed, Indonesian law. The coach lines were written to the natural-conversation
standard but not run through its gate.

## Commits

The commit that adds this file.

## Open questions

O91: which to build and when; who reads the words and steps; the music licence.

## Related documents

`docs/reviews/product-audit-2026-12/AUDIT.md`, `docs/reports/backend-options/`, `docs/design/v18-ux-audit.md`,
`.claude/skills/natural-conversation/`.
