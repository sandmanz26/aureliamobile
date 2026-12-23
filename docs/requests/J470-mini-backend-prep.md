# J470 · Mini backend prepared: a new `mini-backend/` folder (contract, schema, tested skeleton, decisions, safety, costs, rollout)

| | |
| --- | --- |
| **Date** | 2026-12-23 |
| **Requested by** | The product owner |
| **Kind** | Engineering preparation (not deployed), documentation |
| **Journal** | J470 in `docs/WORK-JOURNAL.md` |
| **Update** | U360 (`c4795bd`) in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "make a new folder to prepare our mini backend. Prepare it in detail." Context from the
same conversation: a thin backend for a real-user test, first one person for 30 chapters, then a pilot; the full backend
comes later from a backend team that may build its own model, so everything follows `docs/FOR-BACKEND.md`'s contracts;
the AI is an API model plus Aurelia's brain via tools, the safety screen runs before the AI, the deterministic virtual
brain is the fallback; English only; media through Higgsfield; a learning loop (practice stats → bandit →
personalisation → prediction) where safety rules are never learned; a budget proposal of about $170 for 30 chapters.

## Interpretation and assumptions

- **Prepared, not deployed.** A new top-level `mini-backend/`, never under `api/` (Vercel would route it), never imported
  by `src/`, never built by Vite. No key, secret or network call: the AI client is an interface with a mock.
- This does **not** reopen J465 (the product still runs on the virtual brain; nothing here is live). It prepares the
  backend the architecture diagram's section 2 names, for when the product owner and the business owner decide to go.
- The wire shapes follow `docs/api/API-CONTRACT.md` conventions (ids, problem details, idempotency, SSE) as a subset;
  differences are listed in the folder's README. Model tiers only (small, mid, top); no model or vendor names in the
  contract.
- The safety screen is a **port** of the app's `safetyScreen.ts` v11 patterns (a serverless function must not pull the
  admin catalogue in), with a test that imports the app's module and fails on drift, as `api/_lib/pilot.ts` does.
- The brain tools are ported from the coach chat artifact as pure functions over brain v2's catalogue, with a path
  switch for brain v3 (built in parallel by another workstream; referenced, not edited).
- The virtual brain's fallback copy follows the natural-conversation skill (two bubbles, one question, no "!", no
  internal names, variants); it is not shown to anyone yet and goes through the naturalness gate before it is.
- The $170 budget is read as recipe A at the Plus credit price ($113.30 for 30 chapters) plus a 50 % buffer; the product
  owner confirms.
- Root configs change only to include the folder in typecheck (`tsconfig.json` reference) and tests (`vitest.config.ts`
  include). App behaviour, `api/`, `vercel.json`, the mobile layout and `web_prod` are untouched.

## What was done

1. **Docs** in `mini-backend/`: `README.md` (purpose, status, map to the diagram, reading order, differences from the
   full contract, definition of done), `ARCHITECTURE.md` (components; chat turn, chapter, check-in and media flows;
   fallback table; Mermaid sequence diagram), `DECISIONS.md` (D1–D10 with options, recommendation, consequences and
   who decides), `SAFETY-PRIVACY.md` (consent flow and five draft texts, data-minimisation table, UU PDP 27/2022 and
   GDPR checklist, DPAs, crisis pipeline with review times, breach runbook, legal and clinical items),
   `SECURITY.md` (environment variable names only, key handling, admin and `/api/config` auth, rate limits, abuse, CSP,
   threat model), `COSTS.md` (per chapter, per user, the test and a 30-person pilot, infrastructure, caps and alerts),
   `LEARNING-LOOP.md`, `ROLLOUT.md` (phases 0–3, go/no-go, test plans, monitoring, rollback, timeline), `CHECKLIST.md`
   (57 items with owner roles and status).
2. **Contract**: `api/openapi.yaml` (OpenAPI 3.1, 24 operations: invite auth, consent, profile, plan, chat turn with
   streaming notes, chapter offer/play/complete, check-ins with the morning sleep check-in, media request/status,
   export and delete, admin review queue, safety events, costs, internal jobs) and its Zod mirror in `src/contracts/`.
3. **Database**: `db/schema.sql` (28 tables, comments, RLS on every table, indexes, retention columns, the one-chapter-a-day
   unique index, licence and deletion constraints), `db/SEED.md`, `db/MIGRATION-FROM-LOCALSTORAGE.md` (each browser key
   to its table, or why it stays local).
4. **Skeleton** (`src/`): the coach turn (`coach/turn.ts`: parse → replay → consent → rate limit → safety screen →
   brain → budget routing → bounded AI tool loop with timeouts → output validation → fallback to the virtual brain →
   store → respond), the brain tools and the virtual brain, the provider-agnostic AI client and mocks, tier pricing,
   the output validator, limits and budget caps, the learning job (practice stats, seeded Thompson sampling on the
   allowed list, versions and stage gates), the retention and deletion planners, the storage seam and an in-memory
   store.
5. **Tests**: 8 files, 84 tests, in the normal `npm test` run.

## Files and pages

`mini-backend/` (README.md, ARCHITECTURE.md, DECISIONS.md, SAFETY-PRIVACY.md, SECURITY.md, COSTS.md, LEARNING-LOOP.md,
ROLLOUT.md, CHECKLIST.md, .gitignore, tsconfig.json, api/openapi.yaml, db/schema.sql, db/SEED.md,
db/MIGRATION-FROM-LOCALSTORAGE.md, src/**), `tsconfig.json` (one reference), `vitest.config.ts` (one include),
`docs/FOR-BACKEND.md` (one link line). No page.

## Staging location

None: nothing is deployed or routed. The folder is read on GitHub (`web_app`, `mini-backend/README.md`).

## Goal / baseline / done when

Baseline: no backend; no LLM in the product (J464, J465); the coach chat artifact as the only AI + brain prototype.
Done when: the folder holds the twelve parts asked for; its tests pass inside `npm run check`; `npm run build` output is
unchanged (no new file or route); nothing in `api/`, `vercel.json`, the app or `web_prod` changes.

## Results

| Measure | Value |
| --- | --- |
| Operations in the contract | 24 (OpenAPI ⇄ Zod parity tested: routes, schema names, top-level properties) |
| Tables | 28, applied cleanly on a throwaway Postgres 16 with five constraint probes rejected as designed |
| Tests | 84 in 8 files (crisis never reaches the AI; text withheld without research consent; fallbacks on error, timeout, refusal, blocked output; budget routing; idempotency; rate limits; retention dates; safety parity with the app; tools reject unknown ids, contraindicated practices, a second chapter a day, offers in a low-mood pause; bandit determinism and the allowed-list rule; retention and deletion plans) |
| Cost per chapter (estimate) | $2.33 full at the Ultra credit price, $0.49 audio-first with library music, $0.10 text only |
| 30-chapter test | $69.90 (Ultra) / $113.30 (Plus) full; $170 = Plus + 50 % buffer |
| Build | The same 800 files with the same sizes as the build before the change (only content hashes differ, from the build stamp); no new route |

## Verification

`npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` (whole suite), `npm run build` with the `dist/`
listing compared against a build made before the change; `db/schema.sql` applied to a local Postgres 16 cluster; a scan
of the folder for model, vendor and personal names.

## Commits

U360 `c4795bd`, plus the records commit.

## Open questions

- D1–D10 in `mini-backend/DECISIONS.md` (the product owner and the business owner; Open item O87).
- Confirm the $170 reading and set the pilot cap.
- The clinical lead's review (patterns incl. the four missed set-v2 lines, O79; routes; review times; low-mood pause;
  claims list) and legal review (consent texts, retention, DPIA, DPAs, licences).
- Whether a pilot offers a follow-up contact channel after a crisis event (clinical lead).
- `.env` is not in the root `.gitignore` (only `*.local`); a one-line fix, not done here.

## Related documents

`mini-backend/README.md`; `docs/FOR-BACKEND.md`; `docs/api/API-CONTRACT.md`; `docs/reports/ai-gap-audit-2026-12-22.md`;
`docs/reports/architecture/ai-coach-architecture.html`; `docs/prototypes/coach-chat-artifact/README.md`;
`docs/pilot/REAL-CHECKIN-PILOT.md`; `docs/requests/J464-ai-gap-audit.md`, `J465`, `J466`, `J467`, `J468`, `J469`.
