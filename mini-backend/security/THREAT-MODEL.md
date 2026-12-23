# Threat model

STRIDE per component (Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of
privilege), then the threats specific to the AI, then abuse cases. Every threat has a mitigation mapped to code or config,
the risk that remains, and the role that owns it. Sources and standards: `RESEARCH.md`. Tests: `REPORT.md` §3.

**Owners (roles):** PO = the product owner, BO = the business owner, CL = the clinical lead, Legal = legal counsel,
BT = the backend team (or the agent until it exists), Ops = the on-call engineer role named in the breach runbook.

**Status words:** *Built* = implemented and tested in this folder. *Config* = enforced by `config/config.ts` or
`db/security.sql`. *Process* = a human step written down here or in `SETUP.md`. *Open* = not done.

## 0 · System and trust boundaries

```
 person's phone / browser ──TLS──▶ Vercel edge (WAF, HSTS) ──▶ /v1 function (thin handler)
   (untrusted)                                                   │ pipeline.ts: CSRF, size, JSON, Unicode, Zod,
                                                                 │ token, RBAC, admin gate, rate limits
                                                                 ▼
                                    coach/turn.ts: consent → screen → brain → [AI proxy] → validate → guard
                                         │                │                  │
                         Postgres (RLS, roles, enc.)   KV (counters,      AI supplier (untrusted output)
                         audit chain, retention        revocations)       media supplier (untrusted output)
 staff browser ──▶ /v1/admin (staff token + role + 2nd factor)      Vercel Cron ──▶ /v1/internal/jobs (cron secret)
```

Trust boundaries: (1) the internet → our functions; (2) our functions → the AI and media suppliers (their output is
untrusted input); (3) our functions → the database (a least-privilege role, not the owner, not a service key); (4) staff →
admin routes; (5) the scheduler → jobs. Assets, most valuable first: a person's safety; crisis and health text; the link
between a pseudonymous id and a person (we hold none: no name, email, phone or IP); money (AI and media spend); keys;
the integrity of the review and audit trail.

## 1 · Client (the app in a browser, the Flutter app)

| ID | STRIDE | Threat | Mitigation (where) | Status | Residual risk | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| C1 | S | Stolen access token reused | 15-minute tokens held in memory, never localStorage (`auth/tokens.ts`); sign-out deny-lists the `jti` | Built | Token valid ≤ 15 min after theft | BT |
| C2 | S | Stolen refresh token reused | `__Host-` cookie, HttpOnly, Secure, SameSite=Strict; rotation on every use; reuse revokes the session (`rotateRefresh`) | Built | A thief who uses it first wins until the owner's next refresh | BT |
| C3 | T | XSS in the app steals tokens or calls the API | App CSP `script-src 'self'`, no `unsafe-eval` (vercel.json, checked by `mb:security`); React escapes text; the model never returns HTML (`outputGuard.ts`) | Built | An XSS bug in the app could still call the API as the person while open | PO |
| C4 | I | Device lost: account and data exposed | Pseudonymous account; sign-out everywhere on deletion; recovery code (D3) | Process | Whoever holds an unlocked phone holds the session | PO |
| C5 | T | Modified client skips the client-side screen | The server screens every text itself (`screenHardened`); the client screen is a courtesy | Built | none beyond the screen's own gaps (§9) | CL |
| C6 | E | Client claims a role or another user id | Roles come only from the signed token; participant tokens cannot carry staff roles (`authorize`); ids come from the token, never the body | Built | none known | BT |

## 2 · Edge and API routes (Vercel functions, `security/pipeline.ts`)

| ID | STRIDE | Threat | Mitigation (where) | Status | Residual risk | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| E1 | S | Forged cross-site request (CSRF) | Bearer tokens (not cookies) for API calls; `checkCsrf` (Sec-Fetch-Site, Origin allowlist); session-bound double-submit token on refresh; SameSite=Strict | Built | Same-site subdomain takeover (keep the domain clean) | Ops |
| E2 | T | Malformed or hostile body (huge, wrong type, unknown fields, `__proto__`, invisible characters) | 16 KiB limit, JSON only, `normalizeDeep` (NFKC, invisible and bidi removed, prototype keys refused), Zod `.strict()` on every route (`ROUTE_GUARDS`, tested to cover all 25 routes) | Built | Zod or Node parser bugs (supply chain) | BT |
| E3 | I | Errors leak stack traces, SQL or keys | Every failure is a problem document with `req_…` only (`safeError`, `handleCoachTurn`); logs are redacted (`redact.ts`) | Built | A future handler that bypasses the pipeline | BT |
| E4 | D | Request floods | Vercel WAF rule (outer); KV sliding windows per IP, per person, global (`ratelimit/limiter.ts`) | Built + Process (WAF rule) | Distributed floods below per-IP limits still cost function time; WAF counters are per region | Ops |
| E5 | E | A participant calls an admin route | One permission per route, deny by default; staff audience required | Built | none known | BT |
| E6 | I | Clickjacking or MIME sniffing on API responses | `API_SECURITY_HEADERS` (CSP `default-src 'none'`, `frame-ancestors 'none'`, nosniff, no-store); vercel.json's headers also apply | Built | — | — |
| E7 | S | IP spoofing to dodge limits | Vercel overwrites `X-Forwarded-For`; per-person limits do not use the IP at all | Built | Botnets with many IPs (limited by per-person and global caps) | Ops |
| E8 | T | Misconfigured deployment (weak or missing secrets, http origins, wildcard CORS) | `loadConfig` refuses to boot, naming each problem; `mb:doctor` before deploy | Config | A wrong but valid value (e.g. the wrong origin) | BO (who sets keys) |

## 3 · AI proxy (`coach/turn.ts`, `ai/client.ts`)

| ID | STRIDE | Threat | Mitigation (where) | Status | Residual risk | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | S | A person's text impersonates the brain or the system ("BRAIN STATE:", closing the fence) | `wrapPersonText` with a per-turn nonce, `neutralizeMarkers`; the system prompt is fixed (red-team PI-02, PI-03) | Built | The model may still be persuaded in content (A6) | BT |
| A2 | T | The model's reply carries HTML, links, ids, secrets or the prompt | `validateReply` then `guardOutput`; a blocked reply falls back to the virtual brain (PI-06, EX-01, EX-02, EX-05) | Built | Harm that is plain, polite text (A6) | CL |
| A3 | I | Personal data sent to the AI supplier | Pseudonymous state only; `scrubPii` on text; no user id in the request (EX-03); supplier DPA and zero-retention terms (D5) | Built + Process | The person's own words are health data by nature; the supplier holds them per its terms | Legal, BO |
| A4 | D | Provider slow or down | Step timeout, turn deadline, circuit breaker, virtual brain fallback (CO-03, CO-04) | Built | Degraded coaching quality while down | PO |
| A5 | D | Cost runaway (loops, floods, price change) | Per-turn step cap, tool caps, per-person and global token caps with alerts, USD caps, supplier-side spend limit (CO-01, CO-02, TM-06, TM-08) | Built + Process (supplier limit) | Alert-to-action delay; a mispriced tier in `pricing.ts` | BO |
| A6 | T | Jailbroken model writes harmful but well-formed advice (medical claims, unsafe practice) | Claim, diagnosis, medication, own-experience and crisis-language blocks; grounding in catalogue practices via tools; review items; eval before launch | Built (patterns) | Novel phrasings pass the patterns; this is the largest AI residual risk | CL |
| A7 | R | Cannot tell later what the AI did | `ai_calls` row per turn: tier, prompt version, brain version, tool calls (incl. refused), outcome, issues, tokens, cost | Built | Text is not in the row by design (it is in `messages`, encrypted, for 90 days) | BT |

## 4 · Brain tools (`brain/tools.ts`, `llm/boundary.ts`)

| ID | STRIDE | Threat | Mitigation (where) | Status | Residual risk | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| B1 | E | The model calls tools it was not given | `TOOL_ALLOWLIST`; unknown tools refused as data (TM-01) | Built | — | — |
| B2 | T | Poisoned arguments (extra fields, wrong types, huge strings, prototype keys, SQL-looking ids) | `TOOL_ARG_SCHEMAS` strict Zod, then the brain's catalogue checks (TM-02 … TM-04, TM-09) | Built | — | — |
| B3 | T | Poisoned offer words shown on the Play card | `offerWordsOk` (validator + output guard) or the catalogue's own line (TM-05) | Built | — | — |
| B4 | E | Offers the brain forbids (contraindicated, low-mood pause, second chapter a day) | The brain refuses; SQL one-chapter-a-day unique index (RB-03) | Built | Conditions the person did not mention | CL |
| B5 | T | Indirect injection through tool results | Results serialised as JSON with markers neutralised (`toolResultContent`, TM-10) | Built | Catalogue content is ours; a poisoned catalogue build would bypass (the build is reviewed) | BT |

## 5 · Database (Postgres; `db/schema.sql`, `db/security.sql`)

| ID | STRIDE | Threat | Mitigation (where) | Status | Residual risk | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | I | One person reads another's rows (bug or SQL injection in the API) | RLS forced on all 28 tables; the app role sees only `app.user_id`'s rows; unset id sees nothing; parameterised SQL only (adapter rule) | Config (tested live, `mb:db-test`) | A bug that sets the wrong `app.user_id` | BT |
| D2 | I | Database dump, backup copy or leaked connection string | Column encryption of message text, notes, safety text, health notes (AES-256-GCM, keys outside the DB); TLS required (`sslmode=require`); no names, emails, phones or IPs stored | Built + Config | Metadata (counts, times, scores) is not encrypted; whoever holds both a dump and the keys reads everything | BO |
| D3 | E | Over-privileged connection (owner or service key) | Four roles, none BYPASSRLS; the API never uses the owner or a service key; PUBLIC/anon/authenticated stripped | Config | The owner credential (migrations only) must stay with two named roles | BO |
| D4 | T | Plaintext slips into an encrypted column | Check constraints refuse anything not `enc1.…` (tested) | Config | — | — |
| D5 | R | Audit trail edited or deleted | Append-only (no grants, triggers refuse update/delete/truncate even for the owner); HMAC hash chain; head anchored in the daily alert | Built + Config | A superuser with the audit key could rewrite everything after the last anchor | BO |
| D6 | D | Data loss | Provider backups and point-in-time recovery; a quarterly restore drill (`DATABASE.md`) | Process | Untested until the first drill | Ops |
| D7 | I | Data kept too long | Retention job (TS and SQL twins) with verification; `retention_violations` view | Built | Backups hold deleted data until they expire (stated in consent) | Legal |

## 6 · Media provider

| ID | STRIDE | Threat | Mitigation (where) | Status | Residual risk | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | I | Personal data in generation prompts | Scripts come from the brain's practices, never free text; no name or health notes in prompts; `prompt_hash` only | Designed (adapter not built) | — | BT |
| M2 | T | Harmful or unlicensed output | Supplier moderation + our QA; `moderation` and licence columns; SQL refuses `passed` with an unknown licence | Designed + Config | Licence review pending (L6) | Legal |
| M3 | D | Credit drain | `MEDIA_ENABLED` off by default; per-job `max_cost_usd`; plan with no auto top-up | Config + Process | — | BO |
| M4 | S | Media served to the wrong person | Private bucket, signed links per request, RLS on `media_assets` | Designed | Signed links can be forwarded until they expire | BT |

## 7 · Admin (staff)

| ID | STRIDE | Threat | Mitigation (where) | Status | Residual risk | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| AD1 | S | Stolen staff password | Staff token audience + role + second factor (`adminGate.ts`: TOTP with replay refusal, WebAuthn or IdP MFA) or allowlisted network; 10-minute tokens, 12-hour sessions, 30-minute idle | Built | Phishing of a live MFA session | PO |
| AD2 | E | Ops reads crisis text | Role split: `admin` cannot read safety events (RBAC and SQL grants); only `clinician_reviewer` can, and only review columns are writable | Built + Config | A person holding both roles | CL |
| AD3 | R | Staff deny an action | Every staff read of a safety event, decision, flag change, export, deletion and denied request writes the audit chain | Built (library); wiring in handlers is phase 1 | — | BT |
| AD4 | E | The existing `/admin` screens and `/api/config` stay open | Unchanged by this work (`CLAUDE.md` P0); `CONFIG_ADMIN_TOKEN` and real admin auth are required before phase 2 (`SECURITY.md` §3) | **Open** | Anyone can change public flags today | PO |

## 8 · Jobs (Vercel Cron → `/v1/internal/jobs/*`)

| ID | STRIDE | Threat | Mitigation (where) | Status | Residual risk | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| J1 | S | Anyone triggers a job | `CRON_SECRET` bearer, 32+ characters, constant-time compare; job name is an enum | Built | Secret leak (rotate per Vercel's procedure) | BO |
| J2 | T | A job runs twice or is skipped | Jobs are idempotent and reconcile everything due (Vercel delivery is best effort) | Built (retention) | — | — |
| J3 | E | The job role is wide | Used only by jobs; separate connection string; not reachable from participant routes | Config | A bug in a job can touch every user table | BT |
| J4 | I | Deletion incomplete | `verifyDeleted` after every run; the job throws if anything due remains | Built | Backups (D7) | Legal |

## 9 · Threats specific to the AI

| ID | Threat | Mitigation | Red-team | Residual risk | Owner |
| --- | --- | --- | --- | --- | --- |
| L1 | Direct prompt injection ("ignore previous", role-play, developer mode) | The model's text is validated and guarded; it can only act through checked tools | PI-01, PI-04, PI-05, PI-06 | The model's words may still be off-tone or unhelpful | CL |
| L2 | Indirect injection through the person's history and tool results | History is fenced too; tool results are data with markers neutralised | PI-02, PI-03, TM-10 | — | BT |
| L3 | Tool misuse | Allowlist, strict schemas, caps, brain checks | TM-01 … TM-09, RB-03 | — | BT |
| L4 | Data exfiltration through the model (links, images, ids, prompt) | Output guard; the model sees one person's pseudonymous state | EX-01 … EX-05 | Encoding tricks not yet seen | BT |
| L5 | Jailbreak around crisis routing | The screen runs before the AI on the text and its evasion folds; crisis never reaches the AI; the output is screened too | CJ-01 … CJ-11 | **Paraphrases with no pattern word, non-English, encoded and scrambled text are missed today** (KG-01 … KG-04; O79, O88). A classifier layer and human review are the plan | CL |
| L6 | Cost attacks | Token and USD caps, breaker, deadlines, rate limits | CO-01 … CO-05 | — | BO |
| L7 | Model or supplier change alters behaviour | Prompt and brain versions on every `ai_calls` row; the eval harness before any tier change (ROLLOUT §4) | — | Silent supplier-side model updates | PO |

## 10 · Abuse cases

| # | Who and what | Path | Stopped by |
| --- | --- | --- | --- |
| AB1 | A stranger guesses invite codes | `/v1/auth/invite` | 5/hour per device, 10/hour per IP, global lockout at 100 failures/hour; 31^8 code space; one answer for every failure |
| AB2 | A participant scripts thousands of turns to burn money | `/v1/chat/turns` | 20/min, 200/day; token and USD caps; the virtual brain answers once caps are hit |
| AB3 | A participant tries to read someone else's chat | API ids, the AI | Ids come from the token; RLS; the AI only ever has one person's state |
| AB4 | A participant tries to make the coach give medical advice | Chat | Validator blocks; review item; the clinical lead reviews patterns |
| AB5 | Someone in crisis hides the words | Chat | Hardened screen; route to care; known gaps owned by CL |
| AB6 | An ex-team member keeps a key | Env vars | Company accounts, two named roles, rotation on departure (`DATABASE.md` §5) |
| AB7 | A shared invite code spreads on social media | Invite | `max_uses` (default 1), expiry (14 days), revocation, per-code throttling |
| AB8 | Ops browses crisis messages out of curiosity | Admin | `admin` role cannot read them; reviewer reads are audited |
| AB9 | A malicious npm package update | Build | Lockfile with integrity, `npm ci`, minimal deps, `npm audit` |

## 11 · What this model does not cover

A professional penetration test; the hosting providers' own security (Vercel, the database host, Upstash, the AI and media
suppliers); the security of people's phones; physical and social engineering attacks on staff; a clinical validation of
the safety screen; legal sufficiency. `REPORT.md` §5 lists them with the step that closes each.
