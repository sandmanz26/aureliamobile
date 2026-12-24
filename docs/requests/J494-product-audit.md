# J494 · Product audit of v18 and what to add

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Audit |
| **Journal** | J494 in `docs/WORK-JOURNAL.md` |
| **Update** | None (no code changed) |

## Original request

Translated from Indonesian: "Also do this in the background: a product audit as head of UX, head of brand, psychology
expert and professional expert in wellness. Then tell me what we must add."

## Interpretation and assumptions

- The product is the consumer app on staging, newest design first (v18 and what it inherits from v15); production's v5
  only for comparison. The coming retreat (about 20 people, one week) is the yardstick for "must".
- "What to add" is a ranked, short list. Things already planned are named as such; things decided against are not proposed.

## What was done

**Product audit of design v18, and what to add** (head of UX, head of brand, psychology, wellness practice; an expert review, not user research). The app was walked for a simulated week. **Answer:** make it safe and real before bigger. Must have before real people: (1) a safety net under every text box, (2) one health question, (3) seven real chapters, (4) a coach that reacts to a hard night, (5) a journey that is not lost (the mini backend). Should: retreat mode, before and after, one reminder. Later: an honest “How Aurelia works”. **Biggest finding:** two crisis lines typed in the ask field get “I will build your first session around it” in v18, and one of them the same in v5, which production opens on. Remove the invented crowds, percentages, colour claims and credits. Nothing was built.

## Files and pages

`docs/reviews/product-audit-2026-12/`: `aurelia-product-audit.pdf` (9 pages), `AUDIT.md` (all findings, sources),
`build-pdf.mjs`, `screens/`.

## Where to see it on staging

Nothing new on staging. To see the biggest finding: design v18, signed in, `/home?journey=tonight`, type in the ask field.

## Goal, baseline, done when

- **Goal:** know what to add before real people use the app.
- **Baseline:** v18 as pushed in J489; its own audit covered design, not safety or content.
- **Done when:** four lenses, every finding seen in the app, at most ten additions ranked and roasted once, limits stated.

## Results

23 findings (5 that could harm or block, 9 that break the promise or trust), nine additions: five must, three should, one later.

## Verification

Built locally from `b35a1eb` and driven at 402px and 1440px; every PDF page looked at; sources opened as abstracts;
`src/guides` tests pass. **Not checked:** a real person, phone, screen reader, clinician or teacher; the live staging site.

## Commits

The commit that adds this file.

## Open questions

O90: the order; the production fix; the clinical lead and teacher; the chat during the retreat.

## Related documents

`docs/design/v18-ux-audit.md`, `docs/reports/10th/REPORT.md`, `docs/pilot/REAL-CHECKIN-PILOT.md`, `mini-backend/ROLLOUT.md`.
