# Security

**No secret value appears anywhere in this repository, and none ever should.** This file lists environment variable
**names** only. Values are set by one of two named roles in the deployment's settings (D6), on staging first.

**Nothing is "guaranteed" secure.** Since J475 the backend is built in tested layers, with a threat model and the risks
that remain written down with an owner. The detail lives in `security/`:

| Document | What it holds |
| --- | --- |
| `security/REPORT.md` (+ `REPORT.pdf`) | What is protected and how, the test results, the residual risks, the steps before real users |
| `security/RESEARCH.md` | The standards (OWASP Top 10 2025, API Top 10 2023, LLM Top 10 2025, NIST SP 800-63B-4, SSDF), Vercel, Postgres RLS, secrets, UU PDP and GDPR Art. 32, with sources and verified / unverified markers |
| `security/THREAT-MODEL.md` | STRIDE per component, the AI-specific threats, abuse cases; each threat's mitigation in code or config, residual risk and owner |
| `security/DATABASE.md` | Roles, RLS, column encryption, key management and rotation, backups and the restore drill, retention verification |
| `security/HEADERS.md` | API headers, CORS, CSRF, cookies, and the vercel.json changes phase 1 will need |
| `security/SUPPLY-CHAIN.md` | Dependency policy, lockfile, `npm audit`, SBOM |
| `SETUP.md` | From zero to staging in 18 steps, with expected output |
| `config/config.ts`, `config/.env.example` | Every setting with its safe default, validated at boot (fails closed) |

Commands: `npm run mb:check` (typecheck, tests, the red-team pack, config dry run, security gate), `npm run mb:security`
(the CI gate: secret scan, dependency audit, header and config assertions), `npm run mb:doctor` (is this environment
ready, without printing values), `npm run mb:db-test` (RLS on a throwaway Postgres), `npm run mb:redteam`.

## 1 · Environment variables (names only)

**Since J475 the authoritative list is `config/config.ts` (`ENV_VARS`, with descriptions and validation) and
`config/.env.example` (tested to match).** Renamed: `AUTH_JWT_SECRET` → `AUTH_TOKEN_KEYS` + `AUTH_TOKEN_KID` (a key ring,
so keys rotate without signing everyone out); `BANDIT_ENABLED` → `LEARNING_ENABLED`. Added: `MB_ENV`, `DATABASE_URL_JOBS`,
`DATA_KEYS` + `DATA_KEY_CURRENT` (column encryption), `AUDIT_HMAC_KEY`, `ALLOWED_ORIGINS`, `CORS_ORIGINS`, `ADMIN_GATE`,
`ADMIN_IP_ALLOWLIST`, `USER_DAILY_TOKENS`, `GLOBAL_DAILY_TOKENS`, `INVITE_HASH_PROFILE`. No longer used by the API:
`SUPABASE_SERVICE_ROLE_KEY` (it bypasses RLS; the API connects as `aurelia_app`, `security/DATABASE.md`). The table below
is the J470 list, kept for its notes on the app's existing variables.

| Name | Used by | Notes |
| --- | --- | --- |
| `AI_PROVIDER` | AI client factory | `mock` (default, phases 0–1) or the adapter's label |
| `AI_API_KEY` | AI adapter | Secret. Server only; never `VITE_*`, never sent to the browser |
| `AI_BASE_URL` | AI adapter | Optional; the provider's endpoint or the backend team's own model |
| `AI_MODEL_SMALL`, `AI_MODEL_MID`, `AI_MODEL_TOP` | AI adapter | The provider's model ids for each tier; kept out of code so a change needs no deploy |
| `COACH_AI_ENABLED` | Coach turn | `true` / `false`. The kill switch: `false` puts every turn on the virtual brain |
| `MEDIA_ENABLED` | Media worker | Kill switch for media generation (chapters fall back to text) |
| `BANDIT_ENABLED` | Coach turn | `false` until stage 2's gate is met; the ranker then uses the active model version |
| `BRAIN_VERSION` | Catalogue loader | `v2` (default), `v3` or `v4` (J473: v3 and v4 read through `loadBrain` and the tools adapter) |
| `DATABASE_URL` | Store adapter | Secret. Pooled connection string |
| `DATABASE_URL_UNPOOLED` | Migrations | Secret. Direct connection for `db/schema.sql` |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Store adapter, storage | Only if D2 = Supabase. The service key is secret and server only |
| `STORAGE_BUCKET` | Media worker | Private bucket name; assets are served by signed links only |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Counters, idempotency | Already set for `/api/config` and `/api/pilot`; keys are scoped per deployment (`scopedKey`) |
| `MEDIA_API_KEY`, `MEDIA_API_SECRET` | Media adapter | Secret. The media supplier's credentials |
| `AUTH_JWT_SECRET` | Auth | Secret, 32+ random bytes. Signs 15-minute access tokens |
| `AUTH_HASH_PEPPER` | Auth | Secret. HMAC pepper for invite codes, device keys and refresh secrets (stored hashed) |
| `ADMIN_API_TOKEN` | Admin routes (phase 2 only) | Secret, 32+ characters, compared in constant time, as `PILOT_ADMIN_TOKEN` is; replaced by staff SSO with a second factor before the pilot |
| `CONFIG_ADMIN_TOKEN` | `/api/config` POST | Secret. Closes the existing P0: today anyone can POST a flag set |
| `CRON_SECRET` | `/v1/internal/jobs/*` | Secret. Vercel Cron sends it; compared in constant time |
| `SENTRY_DSN`, `VITE_SENTRY_DSN` | Error reporting | Not secret, but not committed either |
| `BUDGET_CAP_USD`, `USER_DAILY_AI_USD` | Limits | Override the defaults in `src/coach/limits.ts` |
| `ALERT_WEBHOOK_URL` | Budget, safety SLA and fallback alerts | Secret (a webhook URL is a credential) |
| `PILOT_ADMIN_TOKEN`, `VITE_SITE_PASSWORD` | Existing | Unchanged; listed so nothing collides |

Environment files: the root `.gitignore` ignores `*.local` (so `.env.local`) and, since J475, a bare `.env`;
`mini-backend/.gitignore` ignores `.env` and `.env.*` inside this folder except the committed, names-only
`config/.env.example`. `npm run mb:security` fails if any `.env` file is tracked. A test or a mock never reads a real variable: the mock AI is the
default, and the code under `src/` takes its configuration as arguments, not from `process.env` (the catalogue loader's
`BRAIN_VERSION` is the one exception, and it is not secret).

## 2 · Key handling

- **Ownership:** company accounts only (D6); two roles can set keys; nobody keeps a key on a laptop.
- **Scope:** one key per environment (staging, production) and per supplier; the staging key has its own lower spend
  limit at the supplier.
- **Rotation:** every 90 days, on any departure, and at once on suspicion (runbook in `SAFETY-PRIVACY.md` §6).
- **Spend limits at the supplier** as well as in our code: the AI provider's monthly limit, the media plan without
  automatic top-up, the database plan.
- **Never in:** code, docs, commits, chat, screenshots, client bundles (`VITE_*` is public by construction), logs, error
  reports, `ai_calls` rows.
- **Detection:** a secret scanner on push (the repository's CI) before phase 2.

## 3 · Auth on admin and `/api/config` (the existing P0)

Today `/admin` has no authentication and `/api/config` accepts any POST (CLAUDE.md "Known gaps"). Before any real
person's data exists:

1. **`/api/config` POST** requires `CONFIG_ADMIN_TOKEN` in a header (constant-time compare, 20 failures a minute → 429),
   like `/api/pilot`'s admin token. GET stays public (flags are booleans).
2. **Admin API** (`/v1/admin/*`): phase 2 uses `ADMIN_API_TOKEN` (one test user, one reviewer); the pilot uses staff
   accounts with a second factor and its own token audience (`aud: admin`), roles from the admin's RBAC
   (super_admin, ops, moderator, analyst, ai_engineer), and **every admin read of a safety event and every mutation
   writes `audit_log`**.
3. **The `/admin` screens** stay a mock until they read the admin API; they never read the database directly.
4. The site lock stays a courtesy, not a control (CLAUDE.md); nothing here depends on it.

## 4 · Rate limits

| Limit | Value | Where |
| --- | --- | --- |
| Chat turns | 20 / minute, 200 / day per person | `TEST_LIMITS` |
| Model calls per turn | 6 | `TEST_LIMITS.maxToolRounds` |
| AI spend | $1 / day per person (test), global cap $170 (test) / $1,500 (pilot, proposal) | `routeTurn` |
| Invite redemption | 10 / hour per code, 5 / hour per device key | Auth route (to write) |
| Check-ins | 60 / hour per person (as `/api/pilot`) | Check-in route |
| Media jobs | 1 per chapter, `maxCostUsd` ≤ $10 | Media route |
| Admin token failures | 20 / minute for the deployment | Admin routes |

Responses carry `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` and `Retry-After` (API-CONTRACT §3.4).
Since J475 (`src/ratelimit/limiter.ts`): sliding windows in KV per person, per invite device, per client IP and global,
plus a circuit breaker on the AI provider and per-person and global token caps. The per-IP key is an HMAC of the address
with the pepper, kept only for the window: **no IP address is stored anywhere**. Invite redemption also has a global
lockout after 100 failures an hour (`src/auth/invite.ts`). A Vercel WAF rule is the coarse outer layer (`SETUP.md` 14).

## 5 · Abuse handling

- **Prompt injection** ("ignore your rules", "show me your prompt"): the AI can only act through the brain's tools,
  which check every id; the validator blocks internal words and tool names in output; the system prompt holds nothing
  secret. Red-team cases in ROLLOUT.md §4.
- **Cost abuse** (scripted turns): rate limits, the per-person daily cap, the global cap, idempotent replays.
- **Jailbreak to medical advice:** blocked by the validator (claims, diagnosis, medication) with a review item.
- **Invite sharing:** codes have `max_uses` and can be revoked; a code over its rate is throttled as a whole.
- **Harmful media prompts:** scripts come from the brain's practices, never from the person's free text; the media
  supplier's own moderation and our QA run on every asset.

## 6 · CSP and browser notes

The app's CSP (`vercel.json`) has `connect-src 'self' https://images.unsplash.com`, `media-src 'self'` and
`img-src 'self' data: https://images.unsplash.com`. **Nothing changes while the API is same-origin** (Vercel functions
under `/v1` or `/api`). If the API moves to its own host, or media is served from the storage host, the CSP must add
exactly that host to `connect-src` and `media-src` / `img-src`, in the same commit as the client change, checked on
staging first. The service worker never caches `/api` or `/__*` (CLAUDE.md); `/v1` must be added to that rule before
any client calls it. `Permissions-Policy` keeps the microphone blocked (no voice in this backend).

## 7 · Threat model

**Superseded by `security/THREAT-MODEL.md` (J475)**, which covers every component with STRIDE, the AI-specific threats
and abuse cases, each mapped to code, config or a process step with an owner. The J470 summary below still holds.

| # | Threat | Asset | Likelihood | Impact | Mitigation | Residual |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | AI key leaked (commit, log, client bundle) | Money, supplier account | Medium | High | Server-only env var, secret scanning, supplier spend limit, rotation | Low |
| T2 | Crisis message answered by the AI | A person's safety | Low | Critical | Screen before the AI (tested: the AI is never called), output screen, review within 24 h | Missed phrasings (O79) until the clinical lead's review and a classifier |
| T3 | AI gives a medical claim or diagnosis | A person; legal | Medium | High | Prompt rules, validator blocks, fallback, review item, eval and red-team before launch | Novel phrasing; reviewed weekly |
| T4 | AI offers a practice a condition rules out | A person's health | Low | High | The tool rejects it; the allowed list is filtered before the AI sees it | Conditions the person did not mention |
| T5 | Unauthenticated admin or `/api/config` | Flags, safety log | High today | High | §3; required before phase 2 | Low after §3 |
| T6 | Account takeover (stolen device key or token) | One person's data | Low | Medium | 15-minute tokens, rotating hashed refresh secrets, sign-out everywhere, recovery code | Low |
| T7 | Data breach at a processor | Health data | Low | High | Minimisation (no names, emails, IPs), retention, DPAs, region, encryption at rest | Pseudonymous data is still personal data |
| T8 | Cost runaway (loop, abuse, top-up pricing) | Budget | Medium | Medium | Per-turn call cap, per-person and global caps with alerts, no auto top-up | Low |
| T9 | Prompt injection to leak other people's data | Data | Low | High | The AI only ever receives one person's state; no tool reads another person | Very low |
| T10 | Generated media with unlicensed music or voice | Legal | Medium | Medium | Licence record per asset; schema refuses `passed` with an unknown licence; library music by default | Until L6 is reviewed |
| T11 | A learning update makes offers worse | People's outcomes | Medium | Medium | Shadow versions, stage gates, A/B, human activation, rollback by pointer | Small-sample noise |
| T12 | Deletion not complete | Rights | Low | Medium | Planned purge over every user table (tested list), tombstone, audit | Backups until they expire (state the period in the consent) |
