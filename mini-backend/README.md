# Mini backend (prepared, not deployed)

The thin backend Aurelia needs to put the coach in front of real people: first **one person for 30 chapters** (the
MVP test), then **a pilot of about 30 people**. It is the "Mini backend" box in the architecture diagram
(`docs/reports/architecture/ai-coach-architecture.html`, section 2 "Real users"): a secure AI proxy with the key on the
server, rate limits, the safety screen before the AI, the deterministic virtual brain as the fallback, accounts and
consent, the crisis log, the event and check-in store, media through one supplier, and the learning loop.

**Status: runs on your own machine, not deployed (J504).** `npm run mb:dev` starts the whole backend on `127.0.0.1`, in memory, with the mock AI; `npm run mb:smoke -- <code>` walks a first evening against it (see "Run it locally" below). Nothing in this folder is built, routed or served by Vercel. It is not under `api/` (Vercel
turns every file there into an endpoint), it is not imported by `src/`, and `vite build` never sees it. Its tests run
in the repository's normal `npm test` and its TypeScript is checked by `npm run typecheck` (`tsconfig.json` here is a
project reference of the root one). No key, secret or real network call exists anywhere in it: the AI client is an
interface with a mock.

**Security (J475).** Built in tested layers, not "guaranteed": hashed single-use invite codes with lockout, short-lived
signed tokens with rotating refresh and theft detection, deny-by-default roles with a second factor for staff, strict
validation and Unicode normalisation on every route, a hardened safety screen, a prompt boundary and tool allowlist for
the AI, an output guard, token and money caps with a circuit breaker, KV rate limits, forced row-level security with
least-privilege database roles, column encryption, a hash-chained audit log, verified retention and deletion, and a
config that refuses to boot when a secret is missing or weak. Start with `security/REPORT.md`; set it up with
`SETUP.md`; check it with `npm run mb:check`.

**Why it is shaped this way.** The full backend comes later from a backend team that may run its own model. So every
wire shape follows the existing contracts (`docs/FOR-BACKEND.md`, `docs/api/API-CONTRACT.md`) and every vendor sits
behind an interface. The backend team takes the contract, the schema and the tested rules, and replaces the adapters.

## Run it locally (phase 0)

```bash
npm run mb:dev            # http://127.0.0.1:8787/v1 · prints one invite code · add `-- 8790 --no-ai` for another port or the virtual brain
npm run mb:smoke -- CODE  # invite → consent → chat turn → play → check-in → plan → a crisis message
```

All 25 routes of `api/openapi.yaml` answer (`src/http/app.ts`: one function, a raw request in, a response out, behind
the guard). It keeps everything in memory and makes its secrets at start, so there is no key, no database and nothing
on disk; a restart forgets everything. **Real:** invite codes, tokens, refresh and sign-out, consent, profile, plan,
the coach turn with the safety screen first and the virtual brain as fallback, offers, chapters, check-ins, the
low-mood pause, the review queue with its 24 h and 72 h deadlines, safety events, costs, the retention job and account
deletion, the audit chain. **Stand-ins that say so:** media (no supplier: the job fails with `media_disabled`) and the
export link (the job stays `queued`). **Not there:** a real AI adapter, a database adapter, files in `api/`. Those
wait for decisions D1 to D7 and for J465 to be reopened.

`src/http/app.test.ts` calls every route and parses every answer with the contract's schema, then runs the drills:
AI switched off (rollback), an account deleted after seven days, a crisis message, the low-mood pause, wrong invite
codes.

## How it maps to the architecture diagram

| Diagram box (section 2) | Here |
| --- | --- |
| Real user · consent first · English only | `api/openapi.yaml` auth and consent routes; `SAFETY-PRIVACY.md` consent texts; `db/schema.sql` `consent_texts`, `consents` |
| Mini backend · secure AI proxy (key on server, rate limits, fallback to virtual brain) | `src/coach/turn.ts` (the turn), `src/ai/client.ts` (provider-agnostic), `src/ai/messagesClient.ts` (the adapter for a real provider, J516; the SDK and the key only in `scripts/provider.ts`), `src/coach/limits.ts` (rate limits, budget caps), `src/brain/virtualBrain.ts` (fallback) |
| Safety screen · runs before any AI | `src/safety/screen.ts` (the app's v11 patterns, parity-tested against `src/admin/data/safetyScreen.ts`) |
| Aurelia brain · tools · rejects any id not in the catalogue | `src/brain/catalogue.ts` (v2, v3, v4, and **v6**: the pack the app's design v19 to v21 read), `src/brain/v6.ts` (the plan's lists per stage, length and health note, and the arc; held equal to the app's by a test), `src/brain/tools.ts` (six tools: five from the coach chat artifact, and `flag_risk`, J515) |
| Judge + checks (automatic gates) | `src/coach/validate.ts` (ids, catalogue only, claims, length, one question) |
| Accounts, consent, crisis log, event and check-in store | `db/schema.sql` |
| Media: voice, music, image, video | `api/openapi.yaml` media routes, `src/contracts/media.ts`, `db/schema.sql` `media_jobs`, `media_assets`; `COSTS.md` |
| Learning loop 1–4 · safety rules are never learned | `src/learning/` (stats, Thompson sampling on the allowed list), `LEARNING-LOOP.md` |
| Calibration · real data tunes the personas | `LEARNING-LOOP.md` §6 |

## How to read this folder

Read in this order; each file stands alone.

| File | What it answers |
| --- | --- |
| `README.md` | This page: purpose, status, map, definition of done |
| `ARCHITECTURE.md` | Components; the flows for a chat turn, a chapter, a check-in and media; fallbacks; a sequence diagram |
| `DECISIONS.md` | Every open decision with options, a recommendation and consequences, and who decides |
| `SAFETY-PRIVACY.md` | Consent flow and draft texts, data minimisation, UU PDP and GDPR checklist, supplier DPAs, crisis pipeline, breach runbook, what waits for legal and the clinical lead |
| `SECURITY.md` | Environment variable names, key handling, admin and `/api/config` auth, rate limits, abuse, CSP, threat model |
| `COSTS.md` | Per chapter, per user, the one-person test and the 30-person pilot; infrastructure; caps and alerts |
| `LEARNING-LOOP.md` | Data, stages 1–4 with minimum users, guardrails, A/B and versioning, calibrating the simulation |
| `ROLLOUT.md` | Phases 0–3, go/no-go lists, test plans, monitoring, rollback, timeline |
| `CHECKLIST.md` | Everything before the first real person, with an owner role and a status |
| `SETUP.md` | From zero to staging in 18 steps, each with its expected output |
| `security/` | `REPORT.md` (+ PDF), `RESEARCH.md`, `THREAT-MODEL.md`, `DATABASE.md`, `HEADERS.md`, `SUPPLY-CHAIN.md`, `redteam-results.json` |
| `config/` | `config.ts` (every setting, safe defaults, feature flags and budget caps in one place; fails closed) and `.env.example` (names only) |
| `scripts/` | `mb:doctor`, `mb:security`, `mb:redteam`, `mb:db-test`, the config dry run and the report PDF |
| `api/openapi.yaml` | The HTTP contract (OpenAPI 3.1) |
| `db/schema.sql` | The Postgres schema, with RLS, indexes and retention columns (applies cleanly on Postgres 16) |
| `db/security.sql`, `db/tests/rls.sql` | Roles, forced RLS policies on every table, encrypted-column checks, the audit chain, the retention job; and their tests |
| `db/SEED.md`, `db/MIGRATION-FROM-LOCALSTORAGE.md` | Seed data, and which browser keys move to which tables |
| `src/` | The skeleton: contracts (Zod), safety, brain, AI client, coach turn, learning, retention; tests beside each file |

### The code, file by file

```
src/
  contracts/   Zod mirror of api/openapi.yaml (common, account, coach, media, admin) + contracts.test.ts (YAML ⇄ Zod parity)
  safety/      screen.ts: crisis / care / ok, help routes, health notes; screen.test.ts compares with the app's screen
  brain/       catalogue.ts (load + validate, v2 / v3 switch), tools.ts (5 tools, pure), virtualBrain.ts (fallback coach)
  ai/          client.ts (interface, timeout), mockClient.ts (scripted + brain-following mocks), pricing.ts (tiers)
  coach/       turn.ts (the handler), validate.ts (output rules), limits.ts (rate, budget, tier routing), prompt.ts (versioned)
  learning/    stats.ts (stage 1), bandit.ts (Thompson sampling, seeded), job.ts (versions, stage gates, ranker)
  jobs/        retention.ts (retention periods and deletion requests, as dry-runnable plans)
  store/       types.ts + memory.ts + postgres.ts (the coach's store), postgresAuth.ts (sign-in, audit),
               appData.ts + memoryAppData.ts + postgresAppData.ts (the app's own rows); *Contract.ts are the checks
               the in-memory and the Postgres side both pass
  testing/     fixtures.ts (test helpers only)
  security/    primitives, normalize (Unicode, screen folds), redact (logs, PII), http (headers, CORS, CSRF, bodies),
               pipeline (the per-route guard table), redteam (the attack pack)
  auth/        invite (hashed single-use codes, lockout), tokens (signed access, rotating refresh, revocation, cookies),
               rbac (deny by default), adminGate (second factor or allowlist), totp (RFC 6238)
  llm/         boundary (fenced person text, tool allowlist and schemas, caps), outputGuard, budget (token caps)
  ratelimit/   limiter (KV sliding windows, in-memory double, circuit breaker)
  crypto/      envelope (AES-256-GCM column encryption, key rotation)
  audit/       auditLog (append-only HMAC hash chain)
  privacy/     consent (newest row decides, per purpose), rights (export and deletion with verification)
  jobs/        retentionExecutor (runs and verifies the retention and deletion plans)
```

Run only these tests: `npx vitest run --maxWorkers=2 mini-backend` (or `npm run mb:check` for tests plus the security
gate). They run inside the repo's normal suite as well.

## Differences from the full contract

The full contract (`docs/api/API-CONTRACT.md`) describes the whole product; this backend serves only the coach loop for
a test and a pilot. Where the two differ, on purpose:

| Topic | Full contract | Mini backend | Why |
| --- | --- | --- | --- |
| Sign-in | Email/password and OAuth, persistent | Invite code + device key, pseudonymous | No email or name is needed for a test; the pilot already works this way (`/api/pilot`) |
| Check-in scale | `mood` 1–5 | `score` 0–10 before/after, plus a morning sleep check-in | Matches the pilot, design v10 and FOR-BACKEND §1.10; 1–5 is `round(score / 2.5) + 1` (`toDailyMood`) |
| Unit of work | Sessions, builds, versions | Plans (one StateFlip), chapters, offers | The coach loop the brain and the artifact already run |
| Model | Names one provider | Tiers only (`small`, `mid`, `top`) behind an interface | The backend team may bring its own model |
| Streaming | Token deltas | Deltas only after validation | The output validator needs the whole reply |

Everything else (prefixed ids, problem details and codes, idempotency, rate-limit headers, SSE events ending in a
terminal event, safety before generation, consent as versioned text) is the same.

## Definition of done: "ready to deploy"

The folder is ready to deploy for phase 2 (one real test user) when every line is true. `CHECKLIST.md` tracks each with
an owner.

1. The product owner and the business owner have decided D1–D10 in `DECISIONS.md` (those marked for them).
2. The clinical lead has reviewed the crisis and care patterns, the help routes, the care line, the low-mood pause rule
   and the claims list, and signed the crisis pipeline in `SAFETY-PRIVACY.md`.
3. Legal review has approved the consent texts, the retention table and the DPIA; DPAs are signed with the AI supplier,
   the media supplier, the database host and Vercel.
4. Keys and accounts exist, owned by the company (not a person), with spend limits set at the supplier; the
   environment variables in `SECURITY.md` are set on staging only.
5. A real AI adapter implements `AiClient`; a store adapter implements `CoachStore` on `db/schema.sql`; the schema is
   applied to the staging database with RLS on.
6. The routes in `api/openapi.yaml` that phase 2 needs are implemented as Vercel functions in `api/` (thin handlers
   calling this folder's code), each with an auth check, and `/api/config` and `/admin` have auth (the existing P0).
7. Tests: these unit tests and `npm run mb:check` pass; `npm run mb:db-test` passes against a throwaway Postgres and the
   step-9 checks of `SETUP.md` pass on the staging database; contract tests against the running staging API pass; the
   eval harness (ROLLOUT.md §4) is at 0 gate findings on the agreed set; the red-team pack (`src/security/redteam.ts`,
   40 cases, mock AI) and the crisis tests pass 100 % and the clinical lead has reviewed them; a professional
   penetration test of staging has no open high finding (`security/REPORT.md` §6).
8. Monitoring and alerts are live: error reporting, the cost dashboard, budget alerts at 50 / 80 / 100 %, the safety
   review queue with its response times, and the fallback-rate alert.
9. Rollback is rehearsed once: `COACH_AI_ENABLED=false` puts every turn on the virtual brain within a minute.
10. `RELEASES` keeps the client side off on production; nothing here reaches `web_prod` without the product owner's
    request.
