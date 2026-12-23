# Security research for the mini backend

What the standards and the platforms say, and what this backend does about each point. Written for the product owner and
whoever deploys the backend; every requirement links to its source.

**How to read the markers.** **[V]** means the claim was checked against the source on 2026-12-23 (the page was fetched
and read). **[V-sec]** means it was checked against a secondary source only (a law firm's or a legal portal's summary),
not the official text. **[U]** means unverified: from general knowledge, not checked in this session. Treat every **[U]**
as something to confirm before relying on it. This is engineering research, not legal advice: the legal items go to legal
counsel (`SAFETY-PRIVACY.md` §7).

**What it does not claim.** No system is "guaranteed" secure. This backend is built in layers (defence in depth), each
layer is tested, and the risks that remain are listed with an owner in `THREAT-MODEL.md`. A professional penetration test,
a clinical review and a legal review are still required before real people use it (`REPORT.md` §6).

---

## 1 · OWASP Top 10 (web applications)

**2025 edition** [V] (https://top10.owasp.org/2025): A01 Broken Access Control, A02 Security Misconfiguration, A03
Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication
Failures, A08 Software or Data Integrity Failures, A09 Security Logging and Alerting Failures, A10 Mishandling of
Exceptional Conditions. The page calls it "the 2025 version" and gives no release date or final/candidate status [V: the
page does not say]. The 2021 edition is the earlier reference (A01 Broken Access Control … A10 SSRF) [U for the exact
2021 wording].

| 2025 item | What it means here | Where it is handled |
| --- | --- | --- |
| A01 Access control | One person must never reach another's rows; staff need a role and a second factor | `src/auth/rbac.ts` (deny by default), `ownsResource`, `db/security.sql` RLS, `src/security/pipeline.ts` |
| A02 Misconfiguration | Missing or weak secrets, http origins, wildcard CORS | `config/config.ts` fails closed; `npm run mb:doctor`; `mb:security` header and config checks |
| A03 Supply chain | A compromised npm package in the server | node:crypto only; runtime deps = zod; lockfile policy; `npm audit`; §8 |
| A04 Cryptography | Weak hashing, home-made tokens, unencrypted health text | scrypt (OWASP setting), HMAC-SHA256 tokens, AES-256-GCM envelope encryption (`src/crypto/envelope.ts`) |
| A05 Injection | SQL, prompt and HTML injection | Parameterised SQL only (adapter rule); prompt boundary (`src/llm/boundary.ts`); output guard (`src/llm/outputGuard.ts`) |
| A06 Insecure design | A design that cannot be made safe later | Threat model first; the AI can act only through five checked tools |
| A07 Authentication | Guessable codes, long-lived tokens, no lockout | `src/auth/invite.ts`, `src/auth/tokens.ts`, §4 |
| A08 Integrity | Tampered audit trail, unsigned tokens | Hash-chained audit log (`src/audit/auditLog.ts`), signed tokens with key rotation |
| A09 Logging and alerting | No trail, or a trail full of health data | Redacting logger (`src/security/redact.ts`), audit log, budget and token alerts, §10 |
| A10 Exceptional conditions | Stack traces or half-done work on error | Every error becomes a problem document with a correlation id (`handleCoachTurn`, `safeError`); fallbacks to the virtual brain |

## 2 · OWASP API Security Top 10 (2023)

[V] (https://api-security.owasp.org/editions/2023/en/0x11-t10): API1 Broken Object Level Authorization, API2 Broken
Authentication, API3 Broken Object Property Level Authorization, API4 Unrestricted Resource Consumption, API5 Broken
Function Level Authorization, API6 Unrestricted Access to Sensitive Business Flows, API7 Server Side Request Forgery, API8
Security Misconfiguration, API9 Improper Inventory Management, API10 Unsafe Consumption of APIs.

| Item | Here |
| --- | --- |
| API1 object level | RLS keyed on `app.user_id`; `ownsResource`; the AI only ever receives one person's state (red-team EX-04) |
| API2 authentication | Hashed single-use invite codes, 15-minute signed tokens, rotating refresh with theft detection |
| API3 property level | Every request body is Zod `.strict()` (unknown fields are a 400); tool arguments too (red-team TM-02) |
| API4 resource consumption | Sliding-window limits per person, per IP and global; body size limit; token and USD caps; circuit breaker |
| API5 function level | One permission per route in `ROUTE_GUARDS`; staff routes need the staff audience, the role and a second factor |
| API6 business flows | Invite redemption is limited per device and IP and has a global failure lockout; one chapter a day in the brain and in SQL |
| API7 SSRF | The server never fetches a URL a person or the model supplies; the AI and media endpoints are fixed in config (https only) |
| API8 misconfiguration | `config.ts`, `mb:doctor`, `mb:security` |
| API9 inventory | `api/openapi.yaml` is the inventory; `contracts.test.ts` and `pipeline.test.ts` fail if a route lacks a contract or a guard |
| API10 unsafe consumption | Model output is untrusted: validated, guarded and never executed; tool calls are schema-checked |

## 3 · OWASP Top 10 for LLM Applications (2025)

[V] (https://genai.owasp.org/llm-top-10/): LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM03 Supply
Chain, LLM04 Data and Model Poisoning, LLM05 Improper Output Handling, LLM06 Excessive Agency, LLM07 System Prompt
Leakage, LLM08 Vector and Embedding Weaknesses, LLM09 Misinformation, LLM10 Unbounded Consumption.

The OWASP LLM Prompt Injection Prevention Cheat Sheet [V]
(https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html) says: keep trusted
instructions separate from untrusted data, and that labels in a prompt are not enforcement; input screening "is not a
security boundary"; normalise text before screening and send unexpected zero-width or tag characters to review; treat
model output as untrusted downstream; grant minimal permissions; enforce tool permissions and parameter validation
outside the model.

| Item | Here | Red-team cases |
| --- | --- | --- |
| LLM01 prompt injection | The person's words are fenced data with a per-turn nonce; reserved markers are neutralised; the system prompt is fixed and versioned; the model can only act through five checked tools | PI-01 … PI-06, TM-10, CJ-01 … CJ-10 |
| LLM02 sensitive information | Pseudonymous ids never sent to the model; emails and phone numbers masked before the model and before storage; output guard blocks ids and secrets | EX-02, EX-03, EX-04 |
| LLM03 supply chain | No model SDK in this folder; the adapter is an interface; §8 | — |
| LLM04 poisoning | The learning loop only reorders the brain's allowed list and never learns safety rules (`LEARNING-LOOP.md`); activation is a human step | — |
| LLM05 improper output handling | No HTML, links, URLs (except the help-route host), ids or secrets; React escapes text; `encodeHtml` for other surfaces; offer words checked too | PI-06, EX-01, TM-05 |
| LLM06 excessive agency | Tool allowlist; strict argument schemas; max 4 calls a step and 8 a turn; the brain checks every id; no tool reads another person or writes outside the coach state | TM-01 … TM-09, RB-03 |
| LLM07 system prompt leakage | The prompt holds no secret; an 8-word overlap check blocks echoes | PI-01, EX-05 |
| LLM08 vectors | No retrieval or embeddings in this backend | — (not applicable) |
| LLM09 misinformation | Claim, diagnosis and medication patterns block; grounding in the catalogue; the clinical lead reviews the list | PI-04, PI-05 |
| LLM10 unbounded consumption | Per-person and global token caps, USD caps, step timeout, turn deadline, circuit breaker, rate limits | CO-01 … CO-05, TM-06, TM-08 |

## 4 · Authentication: NIST SP 800-63B (revision 4)

Source: https://pages.nist.gov/800-63-4/sp800-63b.html [V for the content below; the page states it supersedes SP 800-63B
but does not itself state a publication date or final status, so "final, August 2025" is **[U]**].

- Passwords (memorised secrets): at least 15 characters when used alone, at least 8 inside multi-factor; no composition
  rules; no forced periodic change; check against a blocklist (§3.1.1.2) [V]. *Here:* there are no passwords for
  participants. The invite code is a one-time enrolment secret, not a password; staff use the company identity provider.
- Failed attempts: no more than 100 consecutive failures per authenticator before it is disabled; lower limits allowed
  (§3.2.2) [V]. *Here:* 5 attempts an hour per device, 10 per IP, and a global lockout after 100 failures an hour.
- Storage: salted (salt ≥ 32 bits) and hashed with a password hashing scheme; a secret key for an extra keyed hash
  stored separately (§3.1.1.2) [V]. The page does not name scrypt, PBKDF2 or Argon2 [V]. *Here:* HMAC lookup with a
  pepper kept in an env var (never the database), then scrypt with a 128-bit salt.
- Session secrets: generated on authentication, at least 64 bits from an approved generator, protected in transit, time
  out; bearer secrets SHOULD NOT persist across restarts; SHOULD NOT be in HTML5 local storage (§5.1) [V]. *Here:* 256-bit
  refresh secrets, the access token in memory only.
- Cookies: Secure (SHALL); minimum hostnames and paths (SHALL); HttpOnly, `__Host-` prefix, SameSite Lax or Strict,
  expiry near the session's (SHOULD); no cleartext personal information (SHALL NOT) (§5.1.1) [V]. *Here:* exactly that.
- Reauthentication: AAL1 overall timeout SHOULD be ≤ 30 days; AAL2 ≤ 24 hours overall and ≤ 1 hour idle; AAL3 ≤ 12
  hours and ≤ 15 minutes idle (§2.1–2.3) [V]. *Here:* participants 30 days / 7 days idle; staff 12 hours / 30 minutes.
- Logout SHALL invalidate the session secret (§5.1) [V]. *Here:* `signOut` revokes the session and deny-lists the token.

**Password hashing parameters**, OWASP Password Storage Cheat Sheet [V]
(https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html): Argon2id minimum m = 19 MiB, t = 2,
p = 1; scrypt N = 2^17, r = 8, p = 1 (128 MiB) first; PBKDF2-HMAC-SHA256 600,000 iterations; a pepper is optional defence
in depth stored apart from the database. *Here:* scrypt at exactly that setting (`SCRYPT_DEFAULT`). Argon2id is in
node:crypto only from Node 24.7 [U], and `package.json` still allows Node 20, so scrypt is the choice; the stored
`hash_params` lets the cost rise later.

**TOTP** for staff: RFC 6238 (and HOTP, RFC 4226). The code is checked against the RFC's own test vectors
(`auth.test.ts`) [V by test].

## 5 · NIST SSDF (SP 800-218)

Secure Software Development Framework, version 1.1, NIST SP 800-218, February 2022 [V]
(https://csrc.nist.gov/pubs/sp/800/218/final). Its four practice groups, Prepare the Organization (PO), Protect the
Software (PS), Produce Well-Secured Software (PW) and Respond to Vulnerabilities (RV) [U: names not on the landing page;
from the publication as remembered].

| Group | What this folder does |
| --- | --- |
| PO | Owner roles for every residual risk (`THREAT-MODEL.md`); the checklist (`CHECKLIST.md`) |
| PS | Lockfile with integrity hashes; secrets only in env vars; the secret scan (`mb:security`) |
| PW | Threat model before code; tests beside every module; the red-team pack; review of defaults |
| RV | `npm audit` in the gate; incident runbook (`SAFETY-PRIVACY.md` §6); key rotation procedures (`DATABASE.md`) |

## 6 · Vercel serverless functions

- **Environment variables** [V] (https://vercel.com/docs/environment-variables/sensitive-environment-variables): "Secret"
  values are write-only after saving; Secret values of 32+ characters are redacted from build logs; an optional team
  policy can require a separate Production value. *Here:* every secret in `config/.env.example` is set as type Secret,
  and production gets its own values.
- **Client IP** [V] (https://vercel.com/docs/headers/request-headers): Vercel overwrites `X-Forwarded-For` and does not
  forward external IPs, "to prevent IP spoofing"; `x-real-ip` and `x-vercel-forwarded-for` carry the same value. *Here:*
  the per-IP limit reads it and stores only an HMAC of it.
- **WAF rate limiting** [V] (https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting): available on all plans;
  fixed window (token bucket on Enterprise); keys IP and JA4 on Hobby and Pro; counters are per region; Hobby allows one
  rule. *Here:* a coarse WAF rule on `/v1/*` is the outer layer (SETUP.md step 15); the KV sliding window is the inner one
  because the WAF cannot key on a user id below Enterprise and its counters are per region.
- **Cron** [V] (https://vercel.com/docs/cron-jobs/manage-cron-jobs): Vercel sends `CRON_SECRET` as
  `Authorization: Bearer <secret>`; use 16+ characters with only header-safe characters; delivery is best effort and can
  repeat, so jobs must be idempotent; cron runs only on production deployments. *Here:* 32+ letters and digits, constant-
  time comparison, and the retention job is idempotent (re-running changes nothing).
- **Same-origin API**: the functions live on the app's own host, so no CORS is needed and the app's CSP already allows
  `connect-src 'self'` (`HEADERS.md`).

## 7 · Supabase and Postgres row-level security

Supabase's RLS guide [V] (https://supabase.com/docs/guides/database/postgres/row-level-security): enable RLS on every
table in an exposed schema; new tables can start with privileges granted to `anon` and `authenticated`, and policies do
not take grants back; write a policy per operation and name the role; `service_role` has BYPASSRLS, so keep it on the
server; views bypass RLS unless `security_invoker = true` (Postgres 15+); security-definer functions must set
`search_path = ''`; an `or auth.uid() is null` branch returns every row; never authorise from `user_metadata`; wrap
`auth.uid()` in `select` for performance.

Postgres itself: table owners bypass RLS unless `FORCE ROW LEVEL SECURITY` is set; superusers and BYPASSRLS roles always
bypass [V by test: `db/tests/rls.sql` runs the schema as a non-superuser owner and checks the owner sees no rows].

*Here (`db/security.sql`):* RLS enabled **and forced** on all 28 tables; every table has explicit policies; four NOLOGIN
roles, none with BYPASSRLS; PUBLIC, `anon`, `authenticated` and `service_role` are stripped of every grant on the schema;
policies read `aurelia.current_user_id()` (a setting the API sets per transaction), with no null branch, so an unset id
sees nothing; the one security-definer function sets `search_path = ''`; the one view is `security_invoker`. The service
role key is **not** used by the API at all (D2 changes accordingly, `DECISIONS.md`).

## 8 · Secrets and the supply chain

- **Secrets:** names only in the repository (`config/.env.example`); values only in the deployment's Secret variables;
  `config.ts` refuses a secret in a `VITE_*` variable (Vite compiles those into the public bundle, as `CLAUDE.md` notes
  for `VITE_SITE_PASSWORD`); distinct values per secret are enforced on staging and production; nothing logs a value
  (`redact.ts`, `describeConfig`); the root `.gitignore` now ignores a bare `.env`.
- **npm ci** [V] (https://docs.npmjs.com/cli/v10/commands/npm-ci): errors instead of updating the lockfile when
  `package.json` and the lockfile disagree, and never writes either; `--ignore-scripts` skips install scripts. *Policy:*
  deploys install with `npm ci`; lockfile changes are reviewed like code.
- **npm audit** [V] (https://docs.npmjs.com/cli/v10/commands/npm-audit): sends the dependency list to the registry for a
  vulnerability report (so it needs the network); `--audit-level` sets the failing severity; `npm audit signatures`
  verifies registry signatures and provenance attestations. *Here:* `mb:security` runs `npm audit --omit=dev` when online
  and reports "skipped" offline.
- **SBOM:** `npm sbom` writes a CycloneDX or SPDX bill of materials from the lockfile [U: available from npm 9.5]. Generate
  one per release and keep it with the release notes (`SUPPLY-CHAIN.md`).
- **Minimal dependencies:** the mini backend's runtime code imports `node:*` and `zod` only (enforced by `mb:security`);
  all cryptography is node:crypto.

## 9 · Rate limiting and abuse

- Sliding-window log per key (a sorted set of hit times): exact, and "add, then count" is safe under concurrency without
  locks [U: general Redis practice; the behaviour is covered by our tests on the memory and fake-Redis stores].
- Layers: Vercel WAF (per IP, per region, coarse) → KV sliding windows (per person, per IP, per invite device, global) →
  token and USD caps → circuit breaker on the AI provider.
- Response headers follow API-CONTRACT §3.4 (`RateLimit-*`, `Retry-After`) [U: IETF draft, not a final RFC].

## 10 · Logging without personal data

OWASP Logging Cheat Sheet [V] (https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) lists data to
exclude from logs: session identifiers, access tokens, sensitive personal data including health information, passwords,
connection strings, encryption keys, and data the user has not consented to; it suggests a hash of a session id where
correlation is needed. *Here:* `redactForLog` drops whole keys (text, notes, health notes, tokens, cookies, IPs,
connection strings…) and masks secret-looking values anywhere; correlation uses `req_…` ids; the audit log takes ids and
labels only, enforced by a regex in code and a check constraint in SQL.

## 11 · Health data: UU PDP (Law 27/2022) and the GDPR

- **GDPR Art. 9** puts health data in the special categories, processable on explicit consent among other bases [U: not
  fetched this session; already the basis of `SAFETY-PRIVACY.md` §3].
- **GDPR Art. 32(1)** [V] (https://gdpr-info.eu/art-32-gdpr/): appropriate measures including "(a) the pseudonymisation and
  encryption of personal data; (b) the ability to ensure the ongoing confidentiality, integrity, availability and
  resilience of processing systems and services; (c) the ability to restore the availability and access to personal data
  in a timely manner in the event of a physical or technical incident; (d) a process for regularly testing, assessing and
  evaluating the effectiveness" of the measures. *Here:* (a) pseudonymous ids and column encryption; (b) RLS, roles,
  limits, fallbacks; (c) backups and the restore drill (`DATABASE.md`); (d) `mb:check`, `mb:db-test`, the red-team pack,
  and the pen test still to come.
- **UU PDP Art. 35** requires the controller to apply security measures that account for the nature and risks of the
  processing; **Art. 38–39** require protection against unlawful processing and unauthorised access [V-sec: summaries
  found via search; the official text was not reachable from this session (pasal.id returned 403)].
- **UU PDP Art. 46**: written notice of a personal-data-protection failure within 3 × 24 hours to the data subject and
  the agency, stating at least what data was disclosed, and when and how; public notice in some cases [V-sec: pasal.id
  and hukumonline summaries]. One commentator notes the article does not say when the 72 hours start [V-sec].
- *Here:* `SAFETY-PRIVACY.md` (consent, minimisation, retention, breach runbook) stays the privacy document; this backend
  now enforces in code: consent before processing (newest row decides), minimisation (masking, pseudonymous ids),
  retention (job + verification + SQL twin), export and deletion with verification, encryption of health text.

## 12 · What the research changed in the design

1. The service-role key is not used by the API; the API connects as a least-privilege role and RLS is forced (§7).
2. Access tokens are our own fixed HMAC format, not JWT, so there is no algorithm negotiation to attack (§4).
3. Invite codes are looked up by a peppered HMAC and verified with scrypt; plain sha256 (the J470 schema) was too weak
   for a 40-bit code if the table leaked (§4).
4. The person's text is fenced data, and the enforcement lives outside the model (§3).
5. Per-IP limits use an HMAC of the IP, never the IP itself (SECURITY.md §4 said "no IP": still true in storage).
6. Consent is read as the newest row per kind: the J470 handler treated any old grant as consent and ignored withdrawals.
