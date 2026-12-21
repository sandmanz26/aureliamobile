### 9.2 Open items (`docs/WORK-JOURNAL.md`, Open items table), status on 15 Dec

| # | Item | Status on 15 Dec | Waiting on |
| --- | --- | --- | --- |
| O59 | Approved features: build order, whether "accounts that keep history" joins, backend start (J347, A99) | Built as model (U260), as v10 screens (U261), improved in v11 (U264). Still open: the Must "accounts that keep history", and when backend work starts (most features need it) | Product owner |
| O60 | Which candidates make the next design (J353) | **Largely answered by v11 (J358)**: rhythm without guilt, welcome back, the Plus offer at the value moment and the reminder were built. Not built, not re-checked one by one: accounts that keep history, player resume, A58 nudges, A45 product-AKP features, A92 version-update model, safety auto-adjust | Business owner (approval) + product owner |
| O61 | **Concierge pilot** (J354): a 6 to 8 week pilot, one StateFlip with pre-made content, a minimal backend, 30 to 50 users for 4 weeks, about $15-40k (an estimate); needs approval, 1 backend developer for about 3 weeks, a content supplier and a clinical reviewer, a recruiting channel and confirmed targets | **Open** | Business owner |
| O62 | **D7 / D30 definition** (J352): the simulation counts a window (back during days 7 to 13), not classic day-N | **Open**: decide before the pilot | Business owner + product owner |
| O63 | Two missed indirect crisis phrases (J352) | **Addressed by v11 (J358)**: `screenBriefV11` catches indirect phrases, 12 of 12 probes, 0 safety misses on v11. The wording still needs the clinical safety lead's review | Clinical safety lead |
| O64 | Check-in sheet accessibility (J352) | **Addressed by v11 (J358)**: the sheet has `role="dialog"` and the close button was fixed; UX readiness 81. Focus and radio semantics were not re-audited in detail | Product owner (small follow-up) |
| O65 | Plus offer to pass "pays" (J352) | **Addressed by v11 (J358)**: Plus at the value moment with a 7-day trial and a clearer comparison; pays 16.6% simulated against the 15% bar (an assumption, not proof). The "pays" definition is still open (MET-2) | Business owner |
| O66 | **Design direction and scoring** (J358, J359, J367): pick one of v12.1 to 12.4, or confirm v13 as the path; and whether the Dashboard's `CURRENT_DESIGN` moves from 11 to 13 | **Open** (new) | Product owner |
| O67 | **Reviews** (J358, J359, J367): a wellness review of the 118 model-composed StateFlip plans, and a clinical review of the crisis wording and the contraindication list | **Open** (new); nobody is named yet | Wellness reviewer, clinical safety lead |
| O68 | **v13 placeholders** (J359 to J362, J367): dummy audio on the signed-out Home and in the chat; a real profile editor (the Me pencil opens Settings); "How you left" kept on 1 to 5 vs a 1 to 10 scale | **Open** (new) | Product owner (business owner for the scale) |

### 9.3 Pending decisions (all waiting, none decided), with a recommendation

| # | Decision | Waiting on | Where it lives | Recommendation |
| --- | --- | --- | --- | --- |
| 1 | **Pick a v12 direction, or confirm v13 as the path** | Product owner | O66; J358, J359 | v13 is where the business owner's asks land; v12.1 to 12.4 are explorations. Say so in writing and either retire v12 or choose one to merge ideas from (the Me cover and "Your numbers" already came from v12) |
| 2 | **Whether to score on v13** (move `CURRENT_DESIGN` to 13) | Product owner | O66 | Only once decision 1 is made; it is a separate request and must update every Dashboard section at once (buyerSim offers, marketValidation, uxReadiness sources, simulationQuality credits, readiness, goals, personas, predictions) |
| 3 | **Concierge pilot** | Business owner | O61; J354 | Approve the 6 to 8 week pilot and the roles it needs; nothing real moves production readiness (2) without it |
| 4 | **D7 / D30 definition** | Business owner + product owner | O62 | Pick classic day-N or the window and say which; re-run `marketValidation.ts` accordingly |
| 5 | **The funnel targets and the 10 metrics**, the "pays" definition and the timing of "very disappointed" | Business owner | OPEN-QUESTIONS MET-1, MET-2 (O46, O48); `productGoals.ts` | Confirm the funnel targets as they are; approve the ten metrics; pick one reading of "pays 15%"; ask the Sean Ellis question once (day 14 or week 8) |
| 6 | **Aurelia Pro go / no-go and pricing** | Business owner | OPEN-QUESTIONS BIZ-5 (A35, O32); Roadmap v4 | Pursue Pro as a planned track with 1 to 3 design partners first; pricing ranges are hypotheses |
| 7 | **Repetition as the live plan** | Business owner / product owner | OPEN-QUESTIONS CH-2; Chapters, Repetition | Run linear vs repetition as the two pilot arms; keep linear live until measured |
| 8 | **The Backend API Plan v2 (Pilot) PDF** (53 pages, shared as screenshots, never read) | Product owner (send the file) | Roadmap says it has not been read | Read it, then reconcile the backend phase and the 200-hour figure |
| 9 | **When backend work and the pilot start** | Product owner and business owner | O58 (eight pilot decisions); Roadmap | This gates most approved features |
| 10 | **The production release** | Product owner (explicit "naikan ke prod") | OPEN-QUESTIONS REL-1; `web_prod` 156 commits behind | Do nothing until asked; then flip the chosen flags, fast-forward only, check the statuses |
| 11 | **A real profile editor** | Product owner | O68 | The Me pencil opens Settings today; scope an editor (name, photo, city) before the pilot |
| 12 | **"How you left" on a 1 to 5 or a 1 to 10 scale** | Business owner | O68; J362 | v13 keeps the check-in's own 1 to 5 mood ("4 of 5, pleasant"); a 1 to 10 scale needs a migration of `aurelia.journey` and a conversion rule |
| 13 | **Dummy audio on v13 Home and chat** | Product owner | O68; J359 | Keep as placeholders until real tracks or the generation pipeline exist; never describe them as Aurelia's output |
| 14 | **Wellness and clinical reviews** | Wellness reviewer, clinical safety lead (not named) | O67 | Review the 118 plans in the order of the Dashboard watchlist (persona demand); review the crisis wording and contraindications before any real person sees them |
| 15 | **The v9 "Next for you" rework** (options A and B proposed in chat) | Product owner | Not in the repo | Do not build before confirmed; raise the deferred Figma patterns (rule 15) at the same time |

Also open, smaller: whether to hide "Brand AKPs (drafted)" from the menu; who reviews
AKPs (he will not); whether clusters sit above or replace our life situations (AUD-1);
GA4 vs cookieless and the other GA questions; the pilot decisions (O58: pilot
StateFlip sleep, market and language, channel mix, team and budget for 12 weeks,
feature lock, AKP reviewer and clinical safety lead, wellness-only claims, freeze
simulation work). All in `docs/OPEN-QUESTIONS.md` and the journal's Open items.

---

## 10 · Open work and recommended next steps, in priority order

1. **Get the two design decisions** (9.3, items 1 and 2): which direction, and
   whether scoring moves to v13. They cost nothing to decide and stop v12 from
   being half-maintained. If v13 is chosen as the scored design, the work is one
   request that moves `CURRENT_DESIGN` to 13 and updates every Dashboard section
   together (`buyerSim.ts` offers, `marketValidation.ts`, `uxReadiness.ts` sources
   to include `src/v13`, `simulationQuality.ts` credits, `brainReadiness.ts`
   history, `productGoalsLive.ts`, `personaSatisfaction.ts`, `predictions.ts`,
   `GoalsStrip`, `ShippedReport`) and appends to `READINESS_HISTORY`.
2. **Reviews that keep the numbers honest.** Find a wellness reviewer for the 118
   model-composed plans (start with the Dashboard watchlist order) and a clinical
   safety lead for the crisis wording and contraindications. Until then "125 of 125"
   and "0 safety misses" are model statements. Also send the anxiety picks to the
   AKP review ("Sensual bliss" is excluded by `UNFIT` but the review owner is open).
3. **Keep serving the business owner's v13 asks.** Pattern that works: one ask, one
   J and one U, built on v13 only (`useV13()`), a before / after pair in the
   Changelog (WebP at most 150 KB in `public/versions/v13/`), media in
   `public/media/v13/` never precached, v1 to v12 and signed-out screens unchanged,
   checked at 402 px, the A-row added to EUGENE-CONTEXT.
4. **Prepare the real validation.** Decisions 3, 4 and 9 (pilot, D7 / D30, backend
   start) are the only way production readiness (2) moves. Read the Backend API Plan
   v2 PDF first; reconcile the 200 hours with Roadmap v4.
5. **Replace placeholders.** Real audio for the v13 Home and chat, a profile editor,
   the "How you left" scale (9.3, items 11 to 13).
6. **The A90 PDF update.** Reframe the AKP 2.1 report's insights (lead with
   therapeutic and causal drivers; treat simulated buyer findings as commercial
   signals; add a red-team section); rebuild with
   `node scripts/report/build-akp-2-1-report.mjs`.
7. **The p2 / p3 WIP** (section 11): Brain depth (A40, A26, A25) and Product features
   from AKPs plus the Wellness map citation check (A45, A58, A12). Redo on current
   code behind a staging-only flag.
8. **The A92 version-update model:** one view that scores a version as a set. The
   pieces exist (v8 features wired to metrics, Feature review v2, Predictions,
   `scoring-by-design-version.md`).
9. **Dark-mode contrast checks** (`npm run qa:contrast -- --lock=<file>`, must report
   0) on the pages added since 4 Dec: Predictions, Product goals, What's next, Feature
   review v2, Roadmap v4, AI speed and quality, Champions, the Dashboard tiles and
   validation sections, the Changelog, Competitor research and the chart-bearing
   Reports.
10. **Housekeeping owed:** re-capture the v12 dialog previews (J358 follow-up);
    rebuild `2026-12-10-feature-review.pdf` before sending it; write stories for new
    shared components on `storybook` (`CollectibleCardV8`, `RecommendDeckV8`,
    `ProactiveMessage`, `VersionPreviews`, `ChapterDetail`, the v11 to v13 components
    that become shared, the roadmap and feature-review components); the `mobile_app`
    branch lacks everything from U032 onward and needs a mobile pass when scheduled;
    open A-rows (A14 analytics decisions, A15 wiki v2, A19 feature lock, A61 brand
    section in the design system).
11. **A production release** only on "naikan ke prod". 156 commits are waiting; read
    `docs/CHANGE-LOG.md` and decide the flags first.

---

