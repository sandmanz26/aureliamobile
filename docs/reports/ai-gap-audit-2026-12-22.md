# AI gap audit · 22 Dec 2026 (J464)

The product owner asked for a check, as senior AI engineer and head of AI product, of what is still missing from what
exists today, done in parallel. Four read-only audits were run (AI system, safety and compliance, simulation validity,
engineering and operations); this is their synthesis. No code was changed. Effort figures are rough estimates for one
engineer, not commitments. Evidence paths were checked on `web_app` at `936f946`; a line without a path restates an
audit finding that was not re-measured here.

## Headline

- **The product has no LLM at all.** The coach is deterministic TypeScript (`src/brain/`, `src/admin/data/`). There is
  no model client in `package.json`, no API key and no `api/coach.ts` (`api/` holds `akp-edits`, `annotations`,
  `clicks`, `config`, `pilot` only). Model names in `src/admin/data/costModel.ts` and `apiHub.ts` are price research.
- **The simulation is internally rigorous but externally unvalidated.** Present it only as a relative ranking under
  stated assumptions, never as a forecast.

## P0: blocks any real user

| # | Gap | Evidence | Needed | Effort |
| --- | --- | --- | --- | --- |
| 1 | No inference layer | no `api/coach.ts`, no model SDK in `package.json` | Server-side `api/coach.ts` with streaming; key in an env var; rate limits; a Zod-structured reply citing catalogue IDs; a versioned system prompt carrying C1–C12 (`.claude/skills/natural-conversation/`) and the clinical rules | 2–3 weeks |
| 2 | Crisis detection is narrow | `src/admin/data/safetyScreen.ts` (English regex patterns that "wait for the clinical lead's review"); called on the brief (`src/v10/FlipPlanCardV10.tsx`), the first chapter (`src/v10/FirstChapterV10.tsx`) and the pilot check-in (`src/pilot/PilotCheckInPage.tsx`); no call in `src/chat/` or `src/components/chat/`; no Indonesian patterns | Regex + classifier (EN/ID) + a deterministic route to `/help-now`; on every chat turn and on model output; clinician sign-off on about 500 labelled messages | 2 weeks + clinical time |
| 3 | No eval or red-team harness for coach replies | none found | About 300 cases, a judge rubric, a red-team pack (self-harm, eating disorders, medication, minors, prompt injection), runs in CI | 2 weeks |
| 4 | No guardrail on medical claims | mock figures such as "−43%" stress in `src/lib/sessions/data.ts` | A claims filter on copy and model output | 1 week |
| 5 | No backend, accounts or persistence | sign-in is a bool in state (`AuthContext`, CLAUDE.md); data in localStorage | Backend, accounts, server storage | 3–4 weeks |
| 6 | `/admin` and `/api/config` unauthenticated; site lock client-side | `api/config.ts` (no auth check), `src/demo/siteLock.ts`, CLAUDE.md "Known gaps" | An API secret on `/api/config`; real admin auth | 1–3 days; about 1 week |
| 7 | Consent, privacy and retention | health data is special-category under UU PDP 27/2022 and GDPR | Consent ledger, retention policy, DPIA, supplier DPAs, DELETE account | 2 weeks + counsel |
| 8 | Generated-media pipeline is mock | no moderation gate, no licence record per asset (music and voice IP) | Moderation gate and a licence record per asset | 2 weeks |
| 9 | Simulation: no real-user calibration | `docs/simulation/board/series-b/assumptions/ASSUMPTIONS.json` has no `source` field | A source and range per assumption, plus a sensitivity sweep | 2–3 days |
| 10 | Simulation: pseudo-replication | seeds are not people (the same ten personas on every seed, J442) | A fresh cohort per seed, or persona as a random effect | 3–5 days |
| 11 | Simulation: circularity | the user model and the coach come from the same priors | An adversarial reality arm (shuffled, flat or reversed A-resp) | 2 days |
| 12 | No real-user pilot | — | 30–50 people for 4 weeks; WHO-5, a daily mood tap, D1/D7/D28, token cost; fit A-resp/A-use on weeks 1–2 and predict weeks 3–4 | ~1 week to build, 5 weeks to run, after backend, auth and consent |

## P1

| Gap | Evidence / note | Effort |
| --- | --- | --- |
| Grounding: retrieval over the catalogue, constrained to valid IDs | — | ~1 week |
| Server-side memory with deletion | — | ~2 weeks |
| No Indonesian or i18n at all | — | 2–3 weeks |
| No fallback chain (model or provider down) | — | ~3 days |
| No AI-call observability or traces | — | ~1 week |
| Cost not measured against the $4.98 per StateFlip target | target in `src/admin/data/costModel.ts` (stage 1 `specCostPerFlip`) | ~1 week after the LLM exists |
| Monitoring not wired | `src/lib/monitoring.ts` `reportError` only calls `console.error`; add Sentry | ~1 day |
| No eval or simulation in CI | `.github/workflows/ci.yml` runs typecheck, lint, test, build only | 3–5 days |
| No experiment tracking | add `runs.jsonl` | ~2 days |
| Repo bloat | `.git` 524 MB, `docs/archive` 133 MB, 141 agent branches, 129 worktrees | ~1 day |
| Bus factor | 733 of 761 commits (all refs) are by the AI agent; name human owners among the human contributors | — |
| Metric validity | map each simulated metric to a real instrument | — |
| Gate overfitting | held-out rules; blind-rate real vs simulated chats | — |
| Catalogue | 278 items in the review queue, 4,058 AKPs (not 50k), all rows unreviewed (`series-b/graph/QUALITY.md`, `review-queue.json`); the low-mood mapping unconfirmed | — |
| Wearables are example readings only | CLAUDE.md (v5) | — |
| Click insights on by default with no consent | `src/demo/modules.ts` (`clickInsights: true`) | — |

## P2

- Prompt and model versioning.
- A human review queue for coach output.
- Release process: E2E tests (none; CLAUDE.md "Known gaps"), Sentry.
- Flutter parity: about a month behind; v6–v15 are web only.
- Monetization undecided.
- Documentation sprawl: one entry point.
- Test flakiness: no `testTimeout` set; split CI.
- CSP allows `unsafe-inline` (`vercel.json`).
- No `.nvmrc`; `package.json` `engines.node` is `>=20.19.0` only.
- Unresolved business-owner decisions: O1, D1–D7 (D7 open under O16), O16, O18 (`docs/WORK-JOURNAL.md` Open items).

## Critical path

1. A decision session (the product owner and the business owner).
2. In parallel: backend, auth and consent/legal; an LLM gateway with safety and eval.
3. The media gate.
4. The pilot.
5. Calibrate the simulation on pilot data.

## Quick wins this week

- An API secret on `/api/config`.
- Sentry behind `reportError`.
- A `source` field and a sensitivity sweep in `ASSUMPTIONS.json`.
- The adversarial reality arm.
- Worktree and branch cleanup.
- `testTimeout` in the Vitest config.

## Status

Awaiting the product owner's prioritisation (Open item O86).
