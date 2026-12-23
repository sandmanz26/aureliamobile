# Mini backend security report

**Date:** 23 December 2026 · **Scope:** `mini-backend/` (prepared, not deployed) · **Request:** the product owner asked for
a mini backend that is secure, easy to set up and easy to configure, with deep security research (J475).

## 1 · The short answer

No system can be guaranteed secure, and this report does not claim it. What the mini backend now has is **defence in
depth**: every request passes several independent layers, each layer is tested, and the risks that remain are written
down with the role that owns them. Nothing is deployed or routed; the app, `api/`, `vercel.json` and production are
unchanged. Before any real person uses it, four things outside code are still required: a professional penetration test,
legal review, the clinical lead's review of the safety rules, and company ownership of every key (§6).

## 2 · What is protected, and how

| Layer | Protection | Where |
| --- | --- | --- |
| Sign-in | Invite codes stored as a peppered HMAC plus scrypt (OWASP setting), single use, 14-day expiry; 5 tries an hour per device, 10 per IP, global lockout after 100 failures an hour; one error for every failure | `src/auth/invite.ts` |
| Sessions | 15-minute signed access tokens (own fixed format, no JWT algorithm confusion) with key rotation; refresh secret rotated on every use in a `__Host-` HttpOnly SameSite=Strict cookie; reuse of an old secret revokes the session; sign-out deny-lists the token; 30-day / 7-day-idle limits (staff 12 h / 30 min) | `src/auth/tokens.ts` |
| Access control | Deny by default; three roles (user, clinician reviewer, admin); ops cannot read crisis text; staff routes need the staff audience, the role and a second factor (TOTP, WebAuthn or SSO MFA) or an allowlisted network | `src/auth/rbac.ts`, `adminGate.ts`, `totp.ts` |
| Every request | One table names all 25 routes with a permission and strict schemas; JSON only, 16 KiB limit, Unicode normalised, prototype keys refused, unknown fields rejected; CSRF by Fetch Metadata, Origin allowlist and a session-bound token; strict API headers; no stack traces, a correlation id instead | `src/security/pipeline.ts`, `http.ts`, `normalize.ts` |
| Safety screen | Runs before the AI on the text and on its evasion folds (zero-width, look-alike letters, leetspeak, spaced letters); a crisis never reaches the AI; the AI's output is screened too | `src/security/normalize.ts`, `coach/turn.ts` |
| The AI | Person's words fenced as data with a per-turn nonce, forged brain markers neutralised; five allowlisted tools with strict argument schemas; at most 4 calls a step and 8 a turn; a deadline per turn; replies and Play-card words pass the validator and an output guard (no HTML, links, URLs, ids, secrets, prompt echoes); no user id or typed email or phone reaches the model | `src/llm/boundary.ts`, `outputGuard.ts` |
| Cost | Token caps per person and per day with alerts at 50/80/100 %, next to the USD caps; circuit breaker on the provider; KV sliding-window rate limits per person, IP, device and globally | `src/llm/budget.ts`, `src/ratelimit/limiter.ts` |
| Database | Four least-privilege roles, none bypassing RLS; RLS enabled **and forced** on all 28 tables with explicit policies; PUBLIC and Supabase's exposed roles stripped; the API never uses the owner or a service key; plaintext refused in encrypted columns | `db/security.sql` |
| Encryption | Message text, notes, crisis text and health notes encrypted per value (AES-256-GCM envelope, bound to row and person); keys outside the database, rotatable by re-wrapping | `src/crypto/envelope.ts` |
| Audit | Append-only, HMAC hash-chained log of staff and safety access; triggers refuse edits even by the owner | `src/audit/auditLog.ts`, `db/security.sql` |
| Privacy | Consent enforced before processing (newest row decides; withdrawal honoured); export and deletion need a recent sign-in (and a typed confirmation); retention and deletion executed and verified | `src/privacy/`, `src/jobs/retentionExecutor.ts` |
| Secrets and config | Names only in the repo; one typed config that refuses to boot on a missing, weak, reused or browser-exposed secret, naming the problem but never the value; `.env` now git-ignored | `config/config.ts`, `config/.env.example` |
| Supply chain | Runtime imports limited to node:* and zod; lockfile with integrity hashes from the npm registry; `npm audit` in the gate | `scripts/security-scan.ts`, `SUPPLY-CHAIN.md` |

## 3 · Test results (23 December 2026)

| Check | Result |
| --- | --- |
| Mini backend unit tests (`npx vitest run mini-backend`) | **248 passed** in 14 files (86 before this work; 162 new) |
| Red-team pack against the mock AI and all guards (`npm run mb:redteam`) | **40 / 40 passed**: prompt injection 6, tool misuse 10, exfiltration 5, crisis jailbreaks 11, cost 5, robustness 3 |
| Known gaps, asserted as they are today | **4 still open**: paraphrase without a pattern word, Indonesian, base64, scrambled letters (owner: clinical lead; O79, O88) |
| Row-level security on a throwaway Postgres 16 (`npm run mb:db-test`) | **All passed**: 4 structural checks and 53 allow / deny / audit / retention checks, schema applied by a non-superuser owner |
| Security gate (`npm run mb:security`) | **15 / 15**: secret scan of 3,463 files, env files, lockfile policy, imports, `npm audit`, vercel.json and API headers, nothing routed |
| Config dry run | 5 / 5 (defaults safe; complete staging loads; empty staging refused with every name; no value in any message) |
| Whole repository (`npm run check`, `npm run build`) | Pass; the build has the same 802 files and sizes as before, apart from the build stamp (no new route) |

Bugs found and fixed while hardening: a withdrawal of consent was ignored (any old grant counted); words on the Play card
came straight from a model's tool argument without checks; invite codes were planned as plain sha256 (too weak for a
40-bit code if the table leaked); the schema's policies would have let the owner and a service key bypass RLS.

## 4 · Easy to set up and configure

- `SETUP.md`: 18 steps from zero to staging, each with what to type and what to expect. **About 60 to 90 minutes the first
  time** for a non-expert (plus account approvals), about 20 minutes on a repeat. Steps 13 to 18 wait for the phase-1 route
  handlers.
- One configuration file (`config/config.ts`) holds every setting, its safe default (AI, media and learning off; mock AI;
  MFA for staff), the feature flags and the budget caps; `.env.example` lists the names.
- `npm run mb:doctor` says what is set or missing, and why the config would be refused, without printing a value.

## 5 · Residual risks (what is not covered)

| Risk | Why it remains | Owner |
| --- | --- | --- |
| Crisis phrasing the patterns miss (paraphrase, other languages, encoded text) | Patterns do not generalise; a classifier layer and human review are planned, not built | Clinical lead |
| A jailbroken model writing harmful but polite advice | Blocks catch known claims; novel wording can pass | Clinical lead |
| No penetration test yet | Our own tests only find what we thought of | Product owner, business owner |
| Provider breaches (AI, media, database, Vercel, Upstash) | Outside our control; limited by minimisation, encryption and DPAs | Business owner, legal |
| Infrastructure misconfiguration on the day | The doctor and the gate catch the common ones, not all | Whoever sets the keys |
| Key loss or theft | Rotation procedures exist; KEK backup and ownership are not yet in place | Business owner |
| The existing `/admin` and `/api/config` have no auth | Unchanged by this work (the known P0) | Product owner |
| Wiring | The guards are libraries; the phase-1 handlers must call them (the pipeline makes that one line) | Backend team |
| Metadata is not encrypted | Scores, times and counts are needed for queries | Legal (DPIA) |
| The app's own dependencies | `npm audit` shows 3 high findings outside the mini backend (dompurify via mermaid, react-router) | Product owner (separate task) |

## 6 · Before the first real person

1. **Penetration test** of staging by an independent firm once the phase-1 handlers exist; no open high finding.
2. **Legal:** consent texts, retention periods, DPIA, DPAs with every supplier, the cross-border basis, breach notice
   within 3 × 24 hours under UU PDP Art. 46.
3. **Clinical lead:** the crisis and care patterns and their known gaps, the red-team pack, the claims list, the review times.
4. **Key ownership:** company accounts; two named roles set the keys; data keys backed up in the company password manager;
   supplier spend limits set; the restore drill done once.
5. **Wiring and CI:** thin handlers call `guard()`; the store adapter encrypts and sets `app.user_id`; `mb:security` runs in CI;
   the Vercel WAF rule on `/v1/*`; the `/admin` and `/api/config` P0 closed.
