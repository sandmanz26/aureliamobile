# J520 · The UI battle report made clear

| | |
| --- | --- |
| **Date** | 2026-12-28 |
| **Requested by** | The product owner |
| **Kind** | Docs (no app code) |
| **Journal** | J520 in `docs/WORK-JOURNAL.md` |
| **Update** | none |

## Original request

Translated, over four messages: "If you chose design 8, why did you design like v21?" "Why can it be wrong? Why can you work carelessly?" "But v18 also came out of an audit, right?" "Then your report must make that clear. Now I read it as if v8 is better and the rest is wrong, as if you cannot do it right. You should write that v18 to 21 focus more on UX, correct? Next time be more detailed, and add a confirming question if you are not sure."

## Interpretation and assumptions

- The numbers stay; the reading of them is put first so it cannot be misread.
- "Focus more on UX" is true and documented (`docs/design/v18-ux-audit.md` and the later audits), so it is stated as fact.
- The last sentence is a standing instruction and is recorded as one.

## What was done

**The UI battle report made clear, and a standing instruction on detail.** The product owner read the report as “design 8 is better and the rest is wrong” and asked why the later designs were then built that way. Answered in chat: nobody chose design 8; the judges prefer 18 and 21. Designs 18 to 21 came from a UX audit and were checked for how they work and look, never against the design system’s colours and text sizes; the new look needed colours the system does not have, and they were typed in by hand instead of proposed as tokens; no test guards token use; the audit and the check were by the same author. The PDF now opens with that reading: “the newer designs are the better screens; design 8 is the tidier build”, the vote before the measurement, a row on what each design was made for, and page 9 says the gap is build discipline that can be closed without changing the look. No number changed. **Standing instruction from the product owner (28 Dec):** be more detailed in reports, and when unsure, ask a confirming question instead of assuming. Offered, not yet asked: bring 18 to 21 back to tokens, propose the dusk colours as tokens, and add a test that fails on off-system values in new design versions.

## Files and pages

`docs/reports/ui-battle/build-pdf.mjs`, `aurelia-ui-battle.pdf` (pages 1, 2 and 9), `docs/AI-KNOWLEDGE.md`.

## Where to see it on staging

Not a page. The PDF is in the repository.

## Goal, baseline, done when

- **Goal:** a reader who sees only page 1 understands that the newer designs are preferred and that the system gap is a build matter.
- **Baseline:** page 1 led with "design 8 follows the design system more closely".
- **Done when:** page 1 leads with the reading, and no number has changed.

## Results

Page 1 opens with "the newer designs are the better screens; design 8 is the tidier build". Page 2 has a row on what each design was made for. Page 9's lead says the gap can be closed without changing the look.

## Verification

Pages 1 and 2 looked at as pictures after the rebuild; the build reports no overflow; `npx vitest run src/guides`.

## Commits

The commit of this request.

## Open questions

- Bring designs 18 to 21 back to tokens, propose the dusk colours as tokens, and add a guarding test: offered, waiting for the product owner.

## Related documents

`docs/requests/J519-ui-battle-design-8-against-15-18-21.md`, `docs/design/v18-ux-audit.md`.
