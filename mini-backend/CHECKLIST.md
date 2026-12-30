# Checklist: before the first real person

Status: **Done** (in this folder, tested), **Prepared** (designed and written down, not built or not applied),
**Open** (nobody has started), **Blocked** (waits on another line). Owner roles: PO = the product owner, BO = the
business owner, CL = the clinical lead, Legal = legal counsel, BT = the backend team, Agent = an AI agent working here.

## Decisions

| # | Item | Owner | Status |
| --- | --- | --- | --- |
| 1 | D1 hosting | PO | Open |
| 2 | D2 database | PO, BO | Open |
| 3 | D3 auth (invite codes recommended) | PO | Open |
| 4 | D4 AI provider and tiers | PO, BO | Open |
| 5 | D5 data region | BO, Legal | Open |
| 6 | D6 keys and billing ownership | BO | Open |
| 7 | D7 media provider and plan (Higgsfield, no auto top-up) | BO, PO | Open |
| 8 | D8 logging and observability | PO | Open |
| 9 | D9 analytics consent | PO, Legal | Open |
| 10 | D10 motivated vs app-store users | PO, BO | Open |
| 11 | Budget: confirm $170 for the 30-chapter test and set the pilot cap | PO, BO | Open |

## Accounts, keys, agreements

| # | Item | Owner | Status |
| --- | --- | --- | --- |
| 12 | AI provider account (company), staging key, monthly limit | BO | Blocked (D4, D6) |
| 13 | Media supplier plan, key, no automatic top-up | BO | Blocked (D7) |
| 14 | Database project in the chosen region, paid tier before the pilot | BO | Blocked (D2, D5) |
| 15 | Vercel paid plan for real users | BO | Blocked (D1) |
| 16 | Error reporting account and DSN | PO | Open |
| 17 | DPAs: AI, media, database, Vercel, Upstash, error reporting | BO, Legal | Open |
| 18 | Environment variables set on staging only (`SECURITY.md` §1) | BO (role with access) | Blocked (12–16) |
| 19 | Add `.env` to the root `.gitignore` (only `*.local` is ignored today) | Agent | Done (J475) |

## Safety and clinical

| # | Item | Owner | Status |
| --- | --- | --- | --- |
| 20 | Server-side safety screen, parity-tested with the app | Agent | Done |
| 21 | Crisis never reaches the AI (tested); text withheld without research consent (tested) | Agent | Done |
| 22 | Review the crisis, indirect and care patterns, incl. the four missed set-v2 lines (O79) | CL | Open |
| 23 | Review help routes and re-check every number | CL | Open |
| 24 | Review the low-mood pause, the claims list, contraindications | CL | Open |
| 25 | Name the safety reviewer role and the review times (24 h / 72 h) | CL | Open |
| 26 | Red-team pack written and reviewed | Agent, CL | Written and passing (J475: 40 cases against the mock AI and the guards, plus 4 known gaps, `src/security/redteam.ts`); clinical review Open |
| 27 | Crisis test set approved | CL | Open |

## Privacy and legal

| # | Item | Owner | Status |
| --- | --- | --- | --- |
| 28 | Consent texts (five, versioned) | Legal | Prepared (drafts in `SAFETY-PRIVACY.md` §1) |
| 29 | Retention periods | Legal | Prepared (`RETENTION_DAYS`) |
| 30 | DPIA | Legal | Open |
| 31 | Anonymised safety events after deletion | Legal | Open |
| 32 | Cross-border transfer basis | Legal | Blocked (D4, D5) |
| 33 | Licence terms for generated music, voice, images | Legal | Open |
| 34 | Breach runbook agreed, roles named | PO, BO | Prepared (`SAFETY-PRIVACY.md` §6) |

## Build

| # | Item | Owner | Status |
| --- | --- | --- | --- |
| 35 | OpenAPI contract and Zod mirror (parity-tested) | Agent | Done |
| 36 | Postgres schema with RLS, indexes, retention columns (applies on Postgres 16) | Agent | Done (not applied to any hosted database) |
| 37 | Coach turn: screen → brain → AI → validate → store → respond, with fallbacks, caps, rate limits | Agent | Done (mock AI; runs end to end in the local server, J504) |
| 38 | Brain tools ported, v2 catalogue, v3 path switch | Agent | Done (v3 waits for its catalogue) |
| 38a | Brain v6 (the app's own, design v19 to v21) as a catalogue: lists per stage, length and health note, the arc, twelve health notes, a record of earlier chapters for the AI | Agent | Done (J515: `src/brain/v6.ts`, held equal to the app's on every list and along made-up plans) |
| 38b | The model as a second reader for risk: `flag_risk`, and crisis language in the model's output answered by the safety script | Agent | Done (J515, three tests; found by the rehearsal) |
| 38c | A dress rehearsal with a real model in the AI's place (`npm run mb:rehearsal`, `REHEARSAL.md`) | Agent | Done locally (J515): through an isolated agent process, not the provider's API |
| 39 | Learning job: stats, Thompson sampling on the allowed list, versions | Agent | Done (stage 1–2 logic; not wired) |
| 40 | Retention and deletion planners | Agent | Done (executor not built) |
| 41 | Postgres store adapter, KV counters | Agent / BT | Coach store Done and proven on a throwaway Postgres (J517: `src/store/postgres.ts` behind the `Db` port, driver only in `scripts/db.ts`; `npm run mb:db-test` runs the store contract, nine database rules and one conversation compared with the in-memory store). Sign-in and the audit log too (J518: `src/store/postgresAuth.ts`: invites, refresh sessions, revocations, the audit chain; `authContract.ts`). The app's own rows too (J527: `src/store/appData.ts` is the port, `postgresAppData.ts` the Postgres side, `appDataContract.ts` the nine checks both pass: people, plans, offers, chapters, check-ins, media jobs, exports, deletion requests, the review queue, the nightly job). `npm run mb:db-test` now also runs one evening through the HTTP app on memory and on Postgres, with a restart in the middle. Still in memory: the outer rate limiter (`SlidingWindowLimiter` over `MemoryWindowStore`). No script yet starts a server with every Postgres piece and keys from the environment. Never run against a hosted database. |
| 42 | Route handlers in `api/` with auth (thin, calling this folder) | Agent / BT | Handlers Done for all 25 routes (`src/http/app.ts`, J504), served only by the local server; the files in `api/` stay Open until phase 1 (the guard they call is built: `src/security/pipeline.ts`, J475) |
| 43 | `/api/config` POST token; `/admin` auth | Agent | Open (the existing P0) |
| 44 | Real AI adapter behind `AiClient` | Agent | Written and tested against made-up answers (J516: `src/ai/messagesClient.ts`, 22 tests; its request and response fit the official SDK's types, `scripts/provider-shape.ts`). **Never run against a provider**: no key exists (12). First run: `SETUP.md` step 3c |
| 45 | Media adapter with QA, moderation, licence records, budget stop | Agent | Blocked (13, 33) |
| 46 | Client: consent screens, chat on the API, Play card, check-ins, behind `RELEASES` (off on production) | Agent | Open |
| 47 | Service worker rule: never cache `/v1` | Agent | Open |
| 48 | Admin screens: review queue, safety events, costs | Agent | Open |

## Quality and operations

| # | Item | Owner | Status |
| --- | --- | --- | --- |
| 49 | Unit tests in `npm run check` | Agent | Done |
| 50 | Contract tests against staging | Agent | Done against the in-memory app: every route called, every answer parsed with its schema (J504); against staging Blocked (42) |
| 51 | Eval harness reuse: personas against staging, naturalness gate 0, 30 turns read, judge | Agent | Blocked (42, 44) |
| 52 | Virtual brain fallback copy through the naturalness gate | Agent | Open |
| 53 | Monitoring and alerts (budget, fallback rate, safety SLA, latency, errors) | Agent | Open |
| 54 | Rollback drill (`COACH_AI_ENABLED=false`) | Agent, PO | Done locally as a test and with `mb:dev -- --no-ai` (J504); on staging Blocked (42) |
| 55 | Deletion drill | Agent | Done in memory as a test: seven days after the request only a bare tombstone and anonymised cost and safety rows stay (J504). On a throwaway Postgres too (J527): after the date `aurelia.rows_naming()` counts 0 rows for the person and the user row is a bare tombstone. Against a hosted database: not run |
| 56 | Test user briefed: what it is, the help route, a team contact | PO | Open |
| 57 | Go for phase 2 | PO | Blocked (all above) |

## Security (J475)

| # | Item | Owner | Status |
| --- | --- | --- | --- |
| 58 | Invite codes hashed (HMAC lookup + scrypt), single use, expiry, per-device / per-IP limits, global lockout | Agent | Done |
| 59 | Short-lived signed access tokens with key rotation; rotating refresh with theft detection; revocation; `__Host-` cookie | Agent | Done |
| 60 | RBAC deny by default (user, clinician_reviewer, admin); staff second factor or allowlist | Agent | Done (library; wiring with the handlers, item 42) |
| 61 | Every route: content type, size, Unicode normalisation, prototype keys, strict Zod, auth, RBAC, rate limits (`ROUTE_GUARDS`) | Agent | Done |
| 62 | AI boundary: fenced person text, marker neutralising, tool allowlist and schemas, call caps, turn deadline, output guard, offer-word check | Agent | Done |
| 63 | Token caps per person and global with alerts; circuit breaker on the AI provider | Agent | Done |
| 64 | Consent read as the newest row per kind (withdrawals honoured); AI-consent withdrawal routes to the virtual brain | Agent | Done (a J470 bug fixed) |
| 65 | Roles, forced RLS and policies on all 34 tables, encrypted-column checks (`db/security.sql`), tested on a throwaway Postgres | Agent | Done (not applied to any hosted database) |
| 66 | Column encryption library (AES-256-GCM envelope, key rotation) | Agent | Done (store-adapter wiring with item 41) |
| 67 | Append-only, hash-chained audit log (code + SQL triggers) | Agent | Done (wiring in admin handlers with item 48) |
| 68 | Retention and deletion executed and verified (TypeScript and SQL twins) | Agent | Done |
| 69 | Config loader that fails closed; `mb:doctor`, `mb:check`, `mb:security`, `mb:db-test`, `mb:redteam` | Agent | Done |
| 70 | `SETUP.md` from zero to staging | Agent | Done |
| 71 | Add `npm run mb:security` (and `mb:db-test` where Postgres is available) to CI | Agent, PO | Open |
| 72 | Professional penetration test of staging before the pilot; no open high finding | PO, BO | Open |
| 73 | Data keys (KEKs) backed up in the company password manager by two named roles | BO | Open |
| 74 | Restore drill (`security/DATABASE.md` §5) before the pilot | Ops | Open |
| 75 | Vercel WAF rate-limit rule on `/v1/*` | Ops | Open (phase 1) |
| 76 | Staff identity provider with MFA chosen (D11) | PO | Open |
| 77 | The app's production dependencies: 3 high `npm audit` findings (dompurify via mermaid, react-router) | Agent | Open (outside the mini backend; separate task) |
| 78 | Classifier layer for the crisis screen's known gaps (paraphrase, non-English, encoded, scrambled) | CL, Agent | Open (O79, O88) |

