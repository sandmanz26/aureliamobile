# AI gap audit · 22 Dec 2026 (J464, decisions J465)

The product owner asked for a check, as senior AI engineer and head of AI product, of what is still missing from what
exists today, done in parallel. Four read-only audits were run (AI system, safety and compliance, simulation validity,
engineering and operations); this is their synthesis. No code was changed. Evidence paths were checked on `web_app` at
`936f946`; a line without a path restates an audit finding that was not re-measured here.

**Effort is agent time, not human weeks (J465).** This project is built by AI agents, where a work package typically
takes 1–3 hours. The first version of this report (J464) used one-engineer estimates in weeks; every figure below is
now the agent's working time. What depends on people or on the calendar (clinician sign-off, legal review, business
decisions, API keys and accounts, the pilot's ~4 calendar weeks) is in its own column, because no agent can shorten
it. P0 agent times were given by the product owner; P1 and P2 agent times are estimates.

**The product owner decided the P0 rows on 2026-12-22 (J465).** P1 is still to be discussed (O86).

## Headline

- **The product has no LLM at all.** The coach is deterministic TypeScript (`src/brain/`, `src/admin/data/`). There is
  no model client in `package.json`, no API key and no `api/coach.ts` (`api/` holds `akp-edits`, `annotations`,
  `clicks`, `config`, `pilot` only). Model names in `src/admin/data/costModel.ts` and `apiHub.ts` are price research.
  **Decided (J465): this is deliberate.** The coach for the MVP is the simulation-knowledge virtual brain
  (deterministic), matching the business owner's plan for a judge / virtual AI brain to reach the MVP. The gateway is
  not built now.
- **The simulation is internally rigorous but externally unvalidated.** Present it only as a relative ranking under
  stated assumptions, never as a forecast.
- **Scope (J465):** English only. There is no backend; all data stays in local files (JSON).

## Decisions (2026-12-22)

| # | Gap | Decision | What the product owner said |
| --- | --- | --- | --- |
| 1 | No inference layer | **Decided** (not built now) | No real LLM. The product runs on the simulation-knowledge virtual brain (deterministic) as a deliberate choice, matching the business owner's judge / virtual AI brain plan for the MVP. |
| 2 | Crisis detection | **Decided** (scope) | English only; Indonesian is out of scope. |
| 3 | Eval / red-team harness | **Backlog** | Noted; leave it for now. |
| 4 | Medical-claims guardrail | **Backlog** | Kept as a backlog item. |
| 5 | Backend, accounts | **Deferred** | Ignored for now. No backend; all data stays in local files (JSON). |
| 6 | Admin and `/api/config` auth | **Deferred** | Ignored for now. |
| 7 | Consent, privacy | **Deferred** | Ignored for now. |
| 8 | Media moderation, licences | **Deferred** | Noted, ignored for now. |
| 9 | Simulation calibration | **Noted** | Noted. |
| 10 | Simulation pseudo-replication | **Noted** | Noted. |
| 11 | Simulation circularity | **Noted** | Noted. |
| 12 | Real-user pilot | **Noted** | Noted. |

## P0: blocks any real user

| # | Gap | Evidence | Needed | Agent time | Depends on people or calendar | Decision (2026-12-22) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | No inference layer | no `api/coach.ts`, no model SDK in `package.json` | Server-side `api/coach.ts` with streaming; key in an env var; rate limits; a Zod-structured reply citing catalogue IDs; a versioned system prompt carrying C1–C12 (`.claude/skills/natural-conversation/`) and the clinical rules; the brain plugged into the model with the same judge | AI gateway 3–5 h; brain↔LLM plug + same judge 2–4 h | A provider account and API key; a token budget (business decision) | Decided: no real LLM; the virtual brain is the coach; gateway not built now |
| 2 | Crisis detection is narrow | `src/admin/data/safetyScreen.ts` (English regex patterns that "wait for the clinical lead's review"); called on the brief (`src/v10/FlipPlanCardV10.tsx`), the first chapter (`src/v10/FirstChapterV10.tsx`) and the pilot check-in (`src/pilot/PilotCheckInPage.tsx`); no call in `src/chat/` or `src/components/chat/` | Regex + classifier (English) + a deterministic route to `/help-now`; on every chat turn and on the coach's output. ~~Indonesian patterns~~: **out of scope: English only** | 3–4 h (classifier + regex) | Clinician sign-off on about 500 labelled messages | Decided (scope): English only, Indonesian out of scope |
| 3 | No eval or red-team harness for coach replies | none found | About 300 cases, a judge rubric, a red-team pack (self-harm, eating disorders, medication, minors, prompt injection), runs in CI | 3–5 h (eval + red-team + CI) | Clinician review of the red-team pack and rubric | Backlog |
| 4 | No guardrail on medical claims | mock figures such as "−43%" stress in `src/lib/sessions/data.ts` | A claims filter on copy and on the coach's output | 1–2 h | Clinician or legal review of what counts as a claim | Backlog |
| 5 | No backend, accounts or persistence | sign-in is a bool in state (`AuthContext`, CLAUDE.md); data in localStorage | Backend, accounts, server storage | 1–2 days | Hosting account; business decision on accounts | Deferred: no backend; data in local files (JSON) |
| 6 | `/admin` and `/api/config` unauthenticated; site lock client-side | `api/config.ts` (no auth check), `src/demo/siteLock.ts`, CLAUDE.md "Known gaps" | An API secret on `/api/config`; real admin auth | 1–2 h (admin / api-config lock) | A person sets the secret in the deployment's environment | Deferred |
| 7 | Consent, privacy and retention | health data is special-category under UU PDP 27/2022 and GDPR | Consent ledger, retention policy, DPIA, supplier DPAs, DELETE account | 3–5 h for the code (consent ledger, delete account), estimate | Legal counsel: retention policy, DPIA, supplier DPAs (calendar weeks) | Deferred |
| 8 | Generated-media pipeline is mock | no moderation gate, no licence record per asset (music and voice IP) | Moderation gate and a licence record per asset | 2–4 h, estimate | Licence and IP review for music and voice (legal) | Deferred (noted) |
| 9 | Simulation: no real-user calibration | `docs/simulation/board/series-b/assumptions/ASSUMPTIONS.json` has no `source` field | A source and range per assumption, plus a sensitivity sweep | Sim fixes for rows 9–11 together: 3–5 h | Real-user data to fill the sources (the pilot) | Noted |
| 10 | Simulation: pseudo-replication | seeds are not people (the same ten personas on every seed, J442) | A fresh cohort per seed, or persona as a random effect | (in the 3–5 h above) | none | Noted |
| 11 | Simulation: circularity | the user model and the coach come from the same priors | An adversarial reality arm (shuffled, flat or reversed A-resp) | (in the 3–5 h above) | none | Noted |
| 12 | No real-user pilot | — | 30–50 people for 4 weeks; WHO-5, a daily mood tap, D1/D7/D28, token cost; fit A-resp/A-use on weeks 1–2 and predict weeks 3–4 | 3–5 h to build, estimate (a pilot check-in exists in `src/pilot/`) | Recruiting 30–50 people; ~4 calendar weeks to run; after backend, auth and consent | Noted |

## P1 (still to be discussed)

Agent times in this table are estimates.

| Gap | Evidence / note | Agent time (estimate) | Depends on people or calendar |
| --- | --- | --- | --- |
| Grounding: retrieval over the catalogue, constrained to valid IDs | — | 2–3 h | none |
| Server-side memory with deletion | — | 2–4 h, after a backend | A backend (deferred, P0 #5) |
| No Indonesian or i18n at all | **Out of scope: English only (J465)** | ~1 day (not planned) | Translation and clinical review of the crisis wording, if it ever returns |
| No fallback chain (model or provider down) | — | 1–2 h, after a gateway | A second provider account and key |
| No AI-call observability or traces | — | 2–3 h | A tracing account, if hosted |
| Cost not measured against the $4.98 per StateFlip target | target in `src/admin/data/costModel.ts` (stage 1 `specCostPerFlip`) | 1–2 h, after an LLM exists | Real billing data from real calls |
| Monitoring not wired | `src/lib/monitoring.ts` `reportError` only calls `console.error`; add Sentry | ~1 h | A Sentry account and DSN |
| No eval or simulation in CI | `.github/workflows/ci.yml` runs typecheck, lint, test, build only | 2–3 h | none |
| No experiment tracking | add `runs.jsonl` | ~1 h | none |
| Repo bloat | `.git` 524 MB, `docs/archive` 133 MB, 141 agent branches, 129 worktrees | 1–2 h | The product owner's approval to delete branches and worktrees |
| Bus factor | 733 of 761 commits (all refs) are by the AI agent; name human owners among the human contributors | none | A business decision: who owns what |
| Metric validity | map each simulated metric to a real instrument | 2–3 h | A clinician or researcher to confirm the instruments |
| Gate overfitting | held-out rules; blind-rate real vs simulated chats | 2–3 h (held-out rules) | Human raters and real chats (the pilot) |
| Catalogue | 278 items in the review queue, 4,058 AKPs (not 50k), all rows unreviewed (`series-b/graph/QUALITY.md`, `review-queue.json`); the low-mood mapping unconfirmed | 3–5 h (agent pre-review) | Human review of the queue; a clinician to confirm the low-mood mapping |
| Wearables are example readings only | CLAUDE.md (v5) | 3–5 h per provider | Provider developer accounts and keys; a backend |
| Click insights on by default with no consent | `src/demo/modules.ts` (`clickInsights: true`) | ~1 h | A business decision (default off, or a consent prompt) |

## P2

Agent times are estimates.

- Prompt and model versioning: 1–2 h, after a gateway.
- A human review queue for coach output: 3–5 h; reviewers' time.
- Release process: E2E tests (none; CLAUDE.md "Known gaps"): 3–5 h; Sentry is in P1.
- Flutter parity: about a month behind; v6–v15 are web only: 2–3 days; device testing on a real phone by a person.
- Monetization undecided: no agent time; a business decision.
- Documentation sprawl: one entry point: 1–2 h.
- Test flakiness: no `testTimeout` set; split CI: ~1 h.
- CSP allows `unsafe-inline` (`vercel.json`): 2–3 h.
- No `.nvmrc`; `package.json` `engines.node` is `>=20.19.0` only: under 15 min.
- Unresolved business-owner decisions: O1, D1–D7 (D7 open under O16), O16, O18 (`docs/WORK-JOURNAL.md` Open items): no agent time; business decisions.

## Backlog

Kept, not scheduled. Each returns only when the product owner asks.

| Item | From | Agent time | Depends on people or calendar |
| --- | --- | --- | --- |
| Medical-claims guardrail (a claims filter on copy and on the coach's output) | P0 #4 | 1–2 h | Clinician or legal review of what counts as a claim |
| Eval and red-team harness (about 300 cases, a judge rubric, a red-team pack, in CI) | P0 #3 | 3–5 h | Clinician review of the red-team pack |
| AI gateway and the brain↔LLM plug with the same judge (only if a real LLM is ever chosen) | P0 #1 | 3–5 h + 2–4 h | Provider account, API key, token budget |
| Backend and accounts (data stays in local JSON files until then) | P0 #5 | 1–2 days | Hosting account; business decision |
| Admin and `/api/config` lock | P0 #6 | 1–2 h | A person sets the secret |
| Consent, privacy and retention | P0 #7 | 3–5 h for the code, estimate | Legal counsel |
| Generated-media moderation and licences | P0 #8 | 2–4 h, estimate | Licence and IP review |
| Crisis detection on every chat turn and on the coach's output (English) | P0 #2 | 3–4 h | Clinician sign-off on about 500 labelled messages |

Out of scope, not in the backlog: Indonesian crisis patterns and i18n (English only, J465).

## Critical path

Revised after the P0 decisions (J465). The MVP runs on the virtual brain, English only, with data in local JSON files.

1. ~~A decision session (the product owner and the business owner).~~ P0 decided on 2026-12-22 (J465); P1 next.
2. The virtual brain as the coach: keep the judge and the simulation as the quality bar (no gateway now).
3. The simulation items (rows 9–11, 3–5 h) and the pilot (row 12), noted, when the product owner schedules them.
4. Backend, auth, consent and the media gate: deferred until the product owner reopens them.
5. Calibrate the simulation on pilot data, once a pilot runs.

## Quick wins (3–4 h together)

- An API secret on `/api/config` (P0 #6 is deferred, so this waits too).
- Sentry behind `reportError` (needs a Sentry account and DSN).
- A `source` field and a sensitivity sweep in `ASSUMPTIONS.json`.
- The adversarial reality arm.
- Worktree and branch cleanup (needs the product owner's approval to delete).
- `testTimeout` in the Vitest config.

## Status

P0 decided by the product owner on 2026-12-22 (J465): one decided (no real LLM; the virtual brain is the coach), one
scope decision (English only), two to the backlog, four deferred, four noted. P1 awaits discussion (Open item O86).
