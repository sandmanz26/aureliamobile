/**
 * Simulation Board → Loop & math → Validity check (J422 / U315). The product owner: "make sure once more that our
 * iterations are truly valid." The audit is adversarial (it tries to break the claims) and lives in
 * docs/simulation/board/series-b/VALIDITY-AUDIT.md; its automated part is series-b/audit/audit.mjs (`--check`), whose
 * summary must equal the one below (validity.test.ts), so the line on the board cannot drift from the file.
 */
export const VALIDITY = {
  date: '19 Dec 2026',
  checked: 'reproducibility, pairing, independence, metrics, the verdict rule, persona and AI text, feature needs, records',
  /** audit.json's summary. */
  automated: { checks: 109, pass: 109, fail: 0 },
  /** The page against the data (series-b/audit/page-probe.mjs). */
  page: { numbers: 61, match: 61 },
  /** Defects found and fixed in this audit (each with before → after in the audit file). */
  fixed: 6,
  /** Found and left open, with the reason, in the audit file. */
  open: 4,
  file: 'docs/simulation/board/series-b/VALIDITY-AUDIT.md',
  url: 'https://github.com/sandmanz26/aureliamobile/blob/web_app/docs/simulation/board/series-b/VALIDITY-AUDIT.md',
}
