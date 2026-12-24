# J502 · Interaksi, and a chat that does things

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Code + design |
| **Journal** | J502 in `docs/WORK-JOURNAL.md` |
| **Update** | U383 (`af5d0b6`, `fae2446`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Make one page in the admin panel called Interaksi with every generated chat answer that is possible. Improve the chat experience too: I want it to be able to do more. A general chat can, for example, send documents. Think about it as head of product. Make sure everything is correct. In the background."

## Interpretation and assumptions

“Generated” means made from the person's own data by rules, because the product has no live AI. New work goes in the newest design only.

## What was done

**The v18 chat does things, and Admin → Interaksi shows every answer it can give.** Practice line by line, breathing, a plan for the night, a worry put down, a message drafted, the week, a doctor’s note and the plan as PDFs with a preview, a calendar file, minutes, a health note, what is kept and Forget. Chat and page are drawn from one list (`src/interactions/registry.ts`, 26 answers, 25 working); a test fails when an answer has no entry. Rules in the browser: no AI, no backend (J465 holds). The risk check comes first. On sentences the rules had never seen, 44 of 68 got the right answer, 17 the honest “I did not catch that” list, 7 a wrong one; the agent wrote both sides, so real people will score lower. Staging only (`RELEASES.interactions`), v18 only.

## Files and pages

`src/interactions/`, `/admin/interaksi`, the shared files named in U383.

## Where to see it on staging

Admin → Wellness model → Interaksi. In the app: design v18, any ask field or the chat; `/home?journey=easier` gives example data.

## Goal, baseline, done when

- **Goal:** the chat gives something to do or keep, and the team sees all of it in one place.
- **Baseline:** every sentence got “I will build your first session”.
- **Done when:** each answer works, has an entry, and is tested.

## Results

25 answers work; the old session maker is marked example only.

## Verification

Full suite before the merge (2,157 passing), 126 related tests after it, types, lint, build; driven at 402px and desktop, in light and dark admin; the PDFs and the calendar file opened. Not checked: a real phone, the share sheet, the iPhone calendar.

## Commits

`af5d0b6`, `687c3e2` (merge), `fae2446`.

## Open questions

- The clinical lead has not read the wording; is the emergency card right for “my chest is tight” with stress?
- Reopening an old chat brings back the words but not the cards.

## Related documents

`docs/reviews/ai-answer-features-2026-12/`, `docs/reviews/product-audit-2026-12/`.
