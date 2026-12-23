# J475 · Mini backend security hardening: defence in depth, tested, with a threat model and residual risks (not deployed)

| | |
| --- | --- |
| **Date** | 2026-12-23 |
| **Requested by** | The product owner |
| **Kind** | Code, research, documentation (not deployed) |
| **Journal** | J475 in `docs/WORK-JOURNAL.md` |
| **Update** | U365 (`c3eaff7`) in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated from Indonesian): "Meanwhile, I want you to perfect our mini backend. Even though it is
mini, I want it secure, easy to set up and easy to configure. Make sure the security is truly guaranteed, and do deep
research on security. Make sure it is safe. Work in the background."

## Interpretation and assumptions

- "Truly guaranteed" cannot be delivered honestly by anyone. It was read as: defence in depth, each layer tested, a
  threat model, and the risks that remain stated plainly with the role that owns each.
- The mini backend stays **prepared, not deployed**: nothing under `api/`, nothing imported by `src/`, `vercel.json`
  unchanged (the changes it will need are documented), build output unchanged, `web_prod` untouched.
- Minimal dependencies: node:crypto for all cryptography; zod at runtime; no new package.
- The safety patterns stay a byte-for-byte port of the app's (`screen.test.ts` parity); hardening against evasion is a
  separate screening-only layer that can only add a result, never remove one.
- The one root-level fixes allowed: a bare `.env` in the root `.gitignore`; `mb:*` scripts in `package.json`.

## What was done

1. **Research** (`mini-backend/security/RESEARCH.md`): sources fetched and read, each claim marked verified, secondary
   or unverified: OWASP Top 10 2025, API Security Top 10 2023, LLM Top 10 2025, the LLM prompt-injection, password-storage,
   CSRF and logging cheat sheets, NIST SP 800-63B-4, NIST SSDF, Vercel (secret env vars, request headers, WAF rate
   limiting, cron), Supabase and Postgres RLS, npm ci and npm audit, GDPR Art. 32, UU PDP Art. 35, 39 and 46 (secondary
   sources; the official text was not reachable).
2. **Threat model** (`THREAT-MODEL.md`): STRIDE for the client, edge routes, AI proxy, brain tools, database, media,
   admin and jobs; AI-specific threats; abuse cases; every mitigation mapped to code or config, with residual risk and owner.
3. **Code** (`mini-backend/src`), each part with tests: invite codes (peppered HMAC lookup plus scrypt, single use,
   expiry, per-device and per-IP limits, a global lockout); access tokens (own HMAC format, key ring), refresh rotation
   with reuse detection, revocation, cookie settings; RBAC deny by default (user, clinician reviewer, admin) and the staff
   second factor (TOTP per RFC 6238, or an allowlist); a guard table for all 25 routes (strict Zod, size and content type,
   Unicode normalisation, prototype keys, CSRF, headers, rate limits, correlation ids, no stack traces); the AI boundary
   (fenced person text with neutralised markers, tool allowlist with strict argument schemas, call caps, turn deadline,
   output guard, Play-card word check, PII masking, token caps with alerts, circuit breaker); the hardened screen; KV
   sliding-window limits with an in-memory double and a fake-Redis test; AES-256-GCM envelope encryption with key
   rotation; a hash-chained audit log; the retention executor with verification; export and deletion with verification.
4. **Bug fixed:** the J470 turn handler read consent as "any granted row", so a withdrawal was ignored; consent is now the
   newest row per kind, and withdrawing AI processing routes the person to the virtual brain.
5. **Database** (`db/security.sql`, `db/tests/rls.sql`): four roles without BYPASSRLS, RLS enabled and forced with explicit
   policies on all 28 tables, PUBLIC and Supabase's roles stripped, plaintext refused in encrypted columns, an append-only
   audit chain with triggers, the SQL retention job and its violations view. `schema.sql` updated (invite hashing,
   session rotation columns, encrypted health notes, audit chain columns).
6. **Easy to set up and configure:** `config/config.ts` (every setting, safe defaults, feature flags and budget caps in one
   place; refuses to boot on a missing, weak, reused or browser-exposed secret, naming it but never printing it),
   `config/.env.example` (names only, tested), `SETUP.md` (18 steps from zero to staging, expected output for each).
7. **Scripts:** `mb:check`, `mb:doctor`, `mb:security` (secret scan, env files, lockfile policy, imports, npm audit,
   header and config assertions), `mb:redteam`, `mb:db-test`, `mb:report-pdf`.
8. **Docs:** README, SECURITY (links the new files), CHECKLIST (items 19, 26 updated; 58–78 added), DECISIONS (D11 staff
   second factor; D2, D3, D8 notes), ARCHITECTURE §9; `security/DATABASE.md`, `HEADERS.md`, `SUPPLY-CHAIN.md`, `REPORT.md`
   and `REPORT.pdf`.

## Files and pages

`mini-backend/**` (see U365 in `docs/UPDATE-LOG.md` for the full list), root `.gitignore`, `package.json` (new `mb:*`
scripts only). No page, no route.

## Staging location

None: nothing is deployed or routed. Read on GitHub: `mini-backend/security/REPORT.md` and `REPORT.pdf` on `web_app`.

## Goal / baseline / done when

Baseline (J470): a tested skeleton with RLS enabled but policies on 6 tables, sha256 invite hashing, no token, RBAC,
CSRF, rate-limit store, encryption, audit or config code, and 86 tests. Done when: every item of the request exists and is
tested; the red-team pack passes against the mock AI; `npm run check` and `npm run build` pass; the build output is
unchanged; the residual risks are written down.

## Results

| Measure | Value |
| --- | --- |
| Mini backend tests | 248 in 14 files (86 before; 162 new) |
| Red-team pack | 40 / 40 (prompt injection 6, tool misuse 10, exfiltration 5, crisis jailbreaks 11, cost 5, robustness 3); 4 known gaps asserted as open |
| RLS on Postgres 16 | 4 structural checks and 53 behavioural checks, all passing; schema applied by a non-superuser owner; `security.sql` idempotent |
| `npm run mb:security` | 15 / 15 (secret scan of 3,463 files; `npm audit` shows 3 high findings in the app's own dependencies, outside the mini backend) |
| Build | Same 802 files and sizes as before apart from the build stamp |
| Setup time | About 60 to 90 minutes the first time for a non-expert, about 20 on a repeat (steps 13 to 18 wait for the phase-1 handlers) |

## Verification

`npm run check` (typecheck, lint, the whole test suite), `npm run build` compared file by file with a build of the base
commit (`517dfa0`), `npm run mb:check`, `npm run mb:db-test` on a throwaway Postgres 16 cluster, `npm run mb:redteam`, a
probe file to confirm the secret scan fires, and `npm run mb:report-pdf` (3 pages).

## Commits

U365 `c3eaff7`, the merge of `origin/web_app`, and the records commit.

## Open questions

- O87 (extended): D11 staff second factor; a professional penetration test of staging; data keys backed up by two
  named roles; the restore drill; `mb:security` in CI; the Vercel WAF rule (`mini-backend/CHECKLIST.md` 71–78).
- The crisis screen's known gaps (paraphrase, Indonesian, encoded, scrambled text): the clinical lead (O79, O88).
- The app's own `npm audit` findings (dompurify via mermaid, react-router): a separate task.

## Related documents

`mini-backend/security/REPORT.md`, `RESEARCH.md`, `THREAT-MODEL.md`, `DATABASE.md`, `HEADERS.md`, `SUPPLY-CHAIN.md`;
`mini-backend/SETUP.md`; `docs/requests/J470-mini-backend-prep.md`; `docs/reports/ai-gap-audit-2026-12-22.md`.
