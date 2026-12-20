/**
 * Simulation Board → Loop & math → Validity check (J422 / U315). The product owner: "make sure once more that our
 * iterations are truly valid." The audit is adversarial (it tries to break the claims) and lives in
 * docs/simulation/board/series-b/VALIDITY-AUDIT.md; its automated part is series-b/audit/audit.mjs (`--check`), whose
 * summary must equal the one below (validity.test.ts), so the line on the board cannot drift from the file.
 */
export const VALIDITY = {
  date: '20 Dec 2026',
  checked: 'reproducibility, pairing, independence, metrics, the verdict rule, persona and AI text, feature needs, records; since J423 the naturalness of every phone thread; since J430 the pre-registration order, the frozen engine, the assumption registry, rule version 2, the power adoption and the learner test; since J434 rule version 3 (constants, the post-hoc lines for 5th and 6th, its power adoption, its pre-registration order); since J438 rule version 3.1 (the 5th’s attempt 2 judged by it, its fresh seeds, the post-hoc v3.1 lines for 5th and 6th, two hand-made rate cases, its power adoption, its pre-registration order read from each run’s own record); since J439 the 7th’s attempts (discovery and confirmation recomputed from the pre-registration, the power adoption, fresh disjoint seeds, the null check as our rules are, the learner as pre-registered, the pre-registration before the power check and the data); since J440 the 8th’s attempt the same way, with its population prior and the sensitivity reading recomputed, and step 0’s A/A null (1,000 fresh seeds); since J444 the simulation library’s one export (Coverage, Why, Headroom rebuilt from the run files, the catalogue denominators, the practices that led recomputed, the mood ceiling under our rules)',
  /** audit.json's summary. */
  automated: { checks: 277, pass: 277, fail: 0 },
  /** The page against the data (series-b/audit/page-probe.mjs). */
  page: { numbers: 558, match: 558 },
  /** Defects found and fixed (each with before → after in the audit file): D1–D6 in J422, O2–O4 closed by J423. */
  fixed: 9,
  /** Found and left open, with the reason, in the audit file: O1 (git cannot prove A-card and A-life came first). */
  open: 1,
  /** J423: the naturalness gate (series-b/audit/naturalness.mjs; naturalness.test.ts runs it in `npm run check`). */
  natural: { iterations: 6, checks: 15, findings: 0 },
  file: 'docs/simulation/board/series-b/VALIDITY-AUDIT.md',
  url: 'https://github.com/sandmanz26/aureliamobile/blob/web_app/docs/simulation/board/series-b/VALIDITY-AUDIT.md',
}
