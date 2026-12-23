# Decisions

Every decision the mini backend is waiting on. Each has options, a recommendation and its consequences. **Who decides**
is marked: **PO** = the product owner, **BO** = the business owner, **CL** = the clinical lead, **Legal** = legal
counsel, **BT** = the backend team. Nothing here is decided yet; the code keeps every option open behind an interface
or a flag.

| # | Decision | Recommendation | Decides |
| --- | --- | --- | --- |
| D1 | Hosting | Vercel functions in the existing project, staging only | PO |
| D2 | Database | Postgres (Supabase, EU or Singapore region), Upstash KV for counters | PO, BO (account) |
| D3 | Auth | Invite codes + device key (as `/api/pilot`) for the test and pilot | PO |
| D4 | AI provider and tiers | One provider, mid tier default, small tier when money is low, virtual brain as the fallback | PO, BO (account) |
| D5 | Data region | One region for database, storage and logs; the AI provider's zero-retention terms | BO, Legal |
| D6 | Keys and billing | Company accounts, company card, spend limits at every supplier | BO |
| D7 | Media provider | Higgsfield on a plan, no auto top-up; library music by default | BO, PO |
| D8 | Logging and observability | Structured logs without text, Sentry for errors, the cost dashboard from `ai_calls` | PO |
| D9 | Analytics consent | Off by default; a separate, optional consent | PO, Legal |
| D10 | Motivated test users vs app-store users | Motivated (invite-only) for the test and pilot; the app store after | PO, BO |
| D11 | Staff second factor (J475) | Staff SSO with MFA from the company's identity provider; TOTP in the app as the fallback; network allowlist only for phase 2 | PO |

---

## D1 · Hosting

| Option | For | Against |
| --- | --- | --- |
| **A. Vercel functions in this project** (already used for `/api/config`, `/api/pilot`) | No new vendor; same deploy, env vars and scoping (`scopedKey`); preview per branch; Cron built in | Function time limits (long media jobs need background or queued work); the "Hobby" plan is not for commercial use, so the project needs a paid plan for real users |
| B. A separate Vercel project for the backend | Clean blast radius; its own env vars and logs | A second project to keep in step; CORS between the two |
| C. A container host (Fly, Render, Cloud Run) | No function limits; long jobs are simple | A new vendor, a new deploy path, nobody on the team runs it yet |

**Recommendation: A for phases 1–2, revisit B for the pilot.** Handlers are thin files in `api/` that import this
folder; media jobs run as queued steps (or a background function) so no single call is long.
**Consequences:** the project moves to a paid Vercel plan before a real user; staging and production stay separate
deployments; `api/` gets the first routes that call a model, each behind auth.
**Decides:** PO.

## D2 · Database

| Option | For | Against |
| --- | --- | --- |
| **A. Supabase Postgres** | Postgres + auth + storage + RLS in one; a region choice; a free tier for phase 1 | Free projects pause after a week without traffic; a second vendor next to Vercel |
| B. Neon Postgres | Serverless Postgres, branching per preview; integrates with Vercel | No built-in auth or storage (needs Vercel Blob or S3); RLS through `app.user_id` |
| C. Upstash KV only (what `/api/pilot` uses) | Already configured; zero new vendors | No relations, constraints or RLS; deletion and export by hand; the backend team would migrate it anyway |

**Recommendation: A (Supabase) for records and private media storage; keep Upstash for rate-limit counters, spend
counters and idempotency.** **Changed by J475:** the API does **not** use the Supabase service-role key (it bypasses
row-level security); it connects as the least-privilege `aurelia_app` role with RLS forced, and jobs as `aurelia_job`
(`db/security.sql`, `security/DATABASE.md`). `db/schema.sql` runs on either A or B unchanged (only the `current_user_id()` helper
differs).
**Consequences:** a DPA with the database host; a region chosen once (D5); the paid tier before the pilot so the project
never pauses mid-pilot.
**Decides:** PO (choice), BO (account and billing).

## D3 · Auth

| Option | For | Against |
| --- | --- | --- |
| A. Supabase Auth with email | Standard; password reset and sessions done | Stores an email: personal data we do not need for a test |
| B. Magic link | No passwords | Still an email; links land in spam; deliverability work |
| **C. Invite codes + a device key** (the `/api/pilot` model) | No name, email or phone at all; codes per cohort; revocable; already built and reviewed once | Losing the device loses the account unless a recovery code is shown; no cross-device |

**Recommendation: C for the test and the pilot**, with a one-time recovery code shown after sign-up. The access token
is a short-lived signed token (15 minutes); the refresh secret is stored hashed. **Built in J475** (`src/auth/`): codes
stored as a peppered HMAC lookup plus scrypt, single use by default, 14-day expiry, lockout; access tokens in our own
fixed HMAC format (no JWT algorithm negotiation) with a key ring for rotation; refresh secrets rotated on every use in a
`__Host-` HttpOnly SameSite=Strict cookie, with reuse revoking the session. **Admin auth is separate** (staff
accounts with a second factor; never an invite code), and closes the existing P0 for `/admin` and `/api/config`
(`SECURITY.md` §3).
**Consequences:** the export and deletion flows work by account id; a person who wants to leave can do so without
emailing anyone; moving to A later is additive (link an email to an existing `usr_`).
**Decides:** PO.

## D4 · AI provider and model tiers, with fallback

| Option | For | Against |
| --- | --- | --- |
| **A. One API provider, three tiers** (small, mid, top) | Simple; the 9b run measured the cost (about 1,900 tokens in and 30 out per reply) | Single point of failure (covered by the virtual brain) |
| B. Two providers with automatic failover | Higher availability | Two DPAs, two prompt behaviours to evaluate, twice the eval work |
| C. The backend team's own model | Control over cost and data | Not available yet |

**Recommendation: A**, the mid tier by default, the small tier when a person's day or the global budget is past 80 %,
and **the deterministic virtual brain as the fallback** (not a second provider). The top tier is not used for chat; it is
kept for offline evaluation only. The interface (`AiClient`) lets C replace A later without touching the brain.
**Consequences:** an account and a key owned by the company (D6); an eval run per prompt or tier change; the
provider's data terms decide D5.
**Decides:** PO (choice), BO (account, budget).

## D5 · Data region

| Option | For | Against |
| --- | --- | --- |
| **A. One region for everything we store** (database, storage, logs), chosen for the participants (Singapore or the EU) | Simple to explain in the consent text and the DPIA | The AI provider may process elsewhere |
| B. Indonesia-hosted | Closest to UU PDP's preference for local processing | Fewer managed options; cost |

**Recommendation: A**, with the region named in the consent text, plus the AI provider's zero-data-retention or
no-training terms in writing. Cross-border transfer under UU PDP Art. 56 needs an adequate level of protection or
appropriate safeguards; Legal confirms which applies.
**Consequences:** the consent text names where data is stored and which suppliers process it; changing region later is a
migration.
**Decides:** BO, Legal.

## D6 · Who owns the keys and the billing

| Option | For | Against |
| --- | --- | --- |
| **A. Company accounts, company card, two named roles with access** | Survives people leaving; audit; invoices | Needs the company to open accounts |
| B. A team member's personal accounts | Fast | Bus factor of one; personal data and money mixed; cannot sign a DPA |

**Recommendation: A.** Keys live only in the deployment's environment variables (`SECURITY.md` §1), set by one of two
roles, rotated every 90 days and on any departure. Every supplier gets a hard monthly spend limit at the supplier (not
only in our code).
**Consequences:** the BO opens the AI, media, database and hosting accounts and signs the DPAs; nobody pastes a key into
chat, code or a document.
**Decides:** BO.

## D7 · Media provider

| Option | For | Against |
| --- | --- | --- |
| **A. Higgsfield** (narration, music, image, video through one account; connected to the workspace) | One supplier, one contract, credits; already connected for evaluation | Credit price depends heavily on the plan (Ultra $0.015, Plus $0.025, top-up $0.0475 a credit); licence terms for music and voice to confirm |
| B. Separate best-of suppliers per medium (TTS, music, image) | Best quality per medium | Four contracts and DPAs |
| C. A licensed music library + TTS only (no generated music) | Cheapest; clear licences | Less personal |

**Recommendation: A, on a plan with no automatic top-up**, with **library music by default and fresh music only where
the plan calls for it** (chapter 1 and milestones), and no video in the test (audio-first, FOR-BACKEND §1.10). Each
asset records its provider, licence and cost (`media_assets`).
**Consequences:** the licence review for music and voice (Legal) blocks fresh music from being served; top-up pricing is
about 3.2 times the Ultra price, so running out of plan credits is a budget event, not a convenience (`COSTS.md`).
**Decides:** BO (plan and contract), PO (recipe).

## D8 · Logging and observability

| Option | For | Against |
| --- | --- | --- |
| **A. Structured logs (no text) + Sentry for errors + the cost dashboard from `ai_calls`** | Cheap; enough for one to thirty people | No traces across services |
| B. A tracing product for AI calls | Prompt-level traces | Sends prompts (personal data) to another supplier; another DPA |

**Recommendation: A.** Logs carry ids, levels, outcomes, tokens, cost and latency, **never message text or notes**
(enforced since J475 by `src/security/redact.ts`: sensitive keys dropped, secret-looking values masked, correlation ids).
`reportError` (`src/lib/monitoring.ts`) gets Sentry behind it on the client too.
**Consequences:** debugging a bad reply uses the stored message (inside retention) and the `ai_calls` row, not a log
line; a Sentry DSN is needed (the gap audit's quick win).
**Decides:** PO.

## D9 · Analytics consent

| Option | For | Against |
| --- | --- | --- |
| **A. Analytics off by default; an optional consent** | Matches UU PDP and GDPR for health-adjacent data; matches API-CONTRACT decision 10 | Fewer events from people who say no |
| B. On by default (as click insights are today on staging) | More data | Not acceptable for real people's health app use |

**Recommendation: A.** Product events (`events` table) are written only with the `analytics` consent. Check-ins and
chapters are not analytics: they are the service itself (covered by `health_data`). The staging click-insights flag stays
a demo tool and is off for real users.
**Consequences:** the funnel for the pilot is built from check-ins and chapters, which everyone sends; screen-level
events only from those who opt in.
**Decides:** PO, Legal.

## D10 · Motivated test users or app-store users

| Option | For | Against |
| --- | --- | --- |
| **A. Motivated, invited people** (team, friends, a recruited group; adults, not in treatment) | Safe to start; feedback is rich; the pilot plan already assumes this (`docs/pilot/REAL-CHECKIN-PILOT.md` §3) | Biased: higher motivation and retention than the market |
| B. App-store users | The real population; real drop-off | Needs the full safety, legal and support setup first; no control over who arrives |

**Recommendation: A for the one-person test and the pilot, and report every number as "motivated, invited people"**,
never as a market forecast. Plan B only after the pilot's go/no-go (ROLLOUT.md phase 3 exit).
**Consequences:** retention and engagement from the pilot overestimate the market; the simulation's calibration uses
them with that label (`LEARNING-LOOP.md` §6).
**Decides:** PO, BO.

## D11 · Staff second factor (J475)

| Option | For | Against |
| --- | --- | --- |
| **A. Staff SSO with MFA** (the company's identity provider; `amr` carries `mfa` or `webauthn`) | Phishing-resistant keys possible; offboarding in one place | Needs an identity provider account and its setup |
| B. TOTP in the app (`src/auth/totp.ts`, RFC 6238, replay refused) | No new vendor; tested against the RFC vectors | Secrets to store (encrypted) and recover; phishable |
| C. Network allowlist only (`ADMIN_GATE=allowlist`) | Simple for one reviewer | A stolen token from an allowlisted laptop passes; needs a fixed address |

**Recommendation: A for the pilot, B until A exists, C only for phase 2 with one reviewer, or as `mfa_and_allowlist`
together with A.** **Consequences:** the admin API refuses staff routes without a second factor by default
(`ADMIN_GATE=mfa`); the interim `ADMIN_API_TOKEN` works only with the allowlist. **Decides:** PO.

---

## Smaller decisions with a default

These have a sensible default in the code; change them by editing one constant.

| Decision | Default | Where |
| --- | --- | --- |
| Message text retention | 90 days, row 180 | `src/jobs/retention.ts` `RETENTION_DAYS` |
| Per-person daily AI cap (test) | $1.00 | `src/coach/limits.ts` `TEST_LIMITS` |
| Global cap (test / pilot) | $170 / $1,500 | `TEST_LIMITS`, `PILOT_LIMITS` |
| Turns per minute / day | 20 / 200 | `TEST_LIMITS` |
| Tool-loop calls per turn | 6 | `TEST_LIMITS.maxToolRounds` |
| Token caps (J475) | 300,000 per person per day, 1,000,000 per day (test); 200,000 / 6,000,000 (pilot) | `TEST_LIMITS`, `PILOT_LIMITS`; `USER_DAILY_TOKENS`, `GLOBAL_DAILY_TOKENS` |
| Tool calls per step / per turn (J475) | 4 / 8 | `TEST_LIMITS.maxToolCallsPerStep`, `maxToolCallsPerTurn` |
| Invite code lifetime and uses (J475) | 14 days, 1 use | `createInvite` |
| Admin second factor (J475) | `mfa` | `ADMIN_GATE` |
| Bandit stage gate | 10 people and 100 check-ins | `src/learning/job.ts` `STAGE_GATES` |
| Bandit priors by evidence | strong 3:2, moderate 2:2, emerging 1:1 | `src/learning/bandit.ts` `PRIORS` |
| Catalogue | brain v2 (v3 and v4 loadable since J473) | `BRAIN_VERSION` |
