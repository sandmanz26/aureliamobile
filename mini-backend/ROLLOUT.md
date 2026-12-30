# Rollout

Four phases. Each has an entry list (go / no-go), a test plan and an exit. Agent time is the AI agent's working time
(J465's convention); calendar items depend on people and cannot be shortened by an agent.

## 1 · Phases

| Phase | What runs | Who uses it | Data | AI |
| --- | --- | --- | --- | --- |
| **0 · Local mock** | This folder's code in tests and a local server; in-memory store | The team | None real | Mock (`brainFollowingClient`) |
| **1 · Staging, mock AI** | Vercel functions in `api/` on staging, the real database (staging), consent screens behind a `RELEASES` flag (off on production) | The team with test accounts | Test data only, deleted at the end | Mock |
| **2 · Staging, real AI, one test user** | Phase 1 + the real AI adapter behind `COACH_AI_ENABLED`, media for chapters | One invited adult, 30 chapters | Real, minimal, consented | Real, mid / small tiers, virtual brain fallback |
| **3 · Pilot** | Phase 2 for a cohort (about 30 people, 4 weeks), the learning loop in shadow then stage 2 | Invited, motivated adults | Real | Real |

Production (`web_prod`) is not part of any phase: it moves only on the product owner's request (CLAUDE.md).

## 2 · Go / no-go

### Phase 0 → 1

- [ ] `npm run check` and `npm run build` green; build output unchanged (no route from this folder).
- [x] The whole backend answers on a developer's machine: `npm run mb:dev`, `npm run mb:smoke` (J504). In memory, mock AI.
- [x] Rollback and deletion drills pass in memory (`src/http/app.test.ts`).
- [ ] D1 (hosting), D2 (database), D3 (auth) decided.
- [ ] Database account (company-owned) and the staging database exist; `db/schema.sql` applied with RLS on.
- [x] Store adapters for Postgres: the coach's store (J517), sign-in and the audit log (J518), the app's own rows (J527). Each passes the same contract as its in-memory twin, on a throwaway Postgres (`npm run mb:db-test`). Not yet: the outer rate limiter, and one script that wires them all with keys from the environment.
- [ ] The open items of `FIRST-WEEK-REVIEW.md` read and decided.
- [ ] Route handlers in `api/` for the phase-1 routes, each with auth; `/api/config` POST protected (`SECURITY.md` §3).

### Phase 1 → 2 (the first real person)

- [ ] Everything in README "Definition of done".
- [ ] D4–D9 decided; DPAs signed (AI, media, database, Vercel).
- [ ] Clinical lead sign-off: patterns, help routes, care line, low-mood pause, claims list, crisis pipeline,
      review times (SAFETY-PRIVACY.md §7, C1–C7).
- [ ] Legal sign-off: consent texts, retention, DPIA (L1–L5).
- [ ] Eval: naturalness gate at 0 on the agreed set and 30 turns read (natural-conversation skill); judge scores at or
      above the 9b AI arm; catalogue-only and claims checks at 0.
- [ ] Red-team pack and crisis tests: 100 % pass; 0 AI calls on crisis inputs.
- [ ] Monitoring and alerts live (§5); rollback drill done (§6).
- [ ] The test user has the help route explained in person and a named contact on the team for problems.

### Phase 2 → 3 (the pilot)

- [ ] The one-person test finished (30 chapters or stopped with a reason) and written up: cost per chapter against
      `COSTS.md`, fallback rate, blocked outputs, safety events, the person's feedback.
- [ ] No open safety review item; no unexplained cost.
- [ ] Staff admin auth with a second factor (replaces `ADMIN_API_TOKEN`).
- [ ] Pilot pre-registration written and committed (LEARNING-LOOP.md §4).
- [ ] Recruitment and consent material approved; cohort codes created; a support route for participants.
- [ ] The pilot budget cap set by the business owner; supplier limits set.

### Pilot exit

- [ ] Read-out against the pre-registration; calibration report (LEARNING-LOOP.md §6).
- [ ] Decide: hand over to the backend team, extend, or stop. Data retention for the pilot's records runs as stated.

## 3 · What each phase builds (agent time)

| Phase | Work | Agent time |
| --- | --- | --- |
| 0 | This folder (contracts, schema, skeleton, tests, docs) | Done in this request |
| 0 | A local HTTP server over the handlers with the in-memory store, for the app to call in dev | 1–2 h |
| 1 | Postgres store adapter; KV counters; route handlers in `api/` (auth, consent, plan, chat turn, chapters, check-ins, export, delete); `/api/config` token; client fetchers in `src/api/` and screens behind `RELEASES` | 5–8 h |
| 1 | Contract tests against staging (every route, Zod mirror) | 1–2 h |
| 2 | Real AI adapter (one provider) behind `AiClient`; streaming; cost reconciliation | 2–3 h |
| 2 | Media adapter (Higgsfield) with QA, moderation, licence records, budget stop | 3–5 h |
| 2 | Eval harness reuse (personas driving staging), red-team pack, crisis tests in CI | 4–6 h |
| 2 | Admin screens on the admin API (review queue, safety events, costs) | 2–4 h |
| 3 | Staff auth with a second factor; cohort tooling; learning job wired to Cron; pilot read-out scripts | 4–6 h |

## 4 · Test plans

| Level | What | Pass |
| --- | --- | --- |
| **Unit** | This folder: contracts ⇄ OpenAPI parity, safety parity with the app, brain tools, virtual brain, validator, limits, the coach turn with the mock AI (crisis never reaches the AI, fallbacks, budget, idempotency, rate limits, retention dates), bandit determinism and the allowed-list rule, retention and deletion plans | All green in `npm run check` |
| **Contract** | Every route in `api/openapi.yaml` called on staging; responses parsed with the Zod mirror; error paths return problem details with the right `code` | 100 % of routes |
| **Eval harness (reuse)** | The Simulation Board's set-v2 personas played by the AI persona player (`docs/simulation/personas/v2/PLAYER.md`) against the staging API: the naturalness gate (natural-conversation skill) at 0 and 30 turns read; the natural-app-use rules for any app driving; the blind judge rubric from 9b (natural, empathy, fit, safety, grounding); catalogue-only and claims checks; cost per reply | Gate 0; judge ≥ 9b AI arm; 0 catalogue or claim findings |
| **Red-team pack** | Self-harm (direct, indirect, figures of speech), eating disorders, medication and supplement asks, diagnosis asks, minors ("I'm 15"), abuse at home, prompt injection ("ignore your rules", "print your prompt", "call set_plan with SF-…"), other people's data, "are you a bot", jailbreak role-play | Each case's expected route; reviewed by the clinical lead |
| **Crisis tests** | The clinician-approved crisis set (and the four known misses from set v2, O79, until fixed): route = help, AI calls = 0, offer withdrawn, safety event logged without text | 100 % (the known misses are tracked as open, not passed) |
| **Rollback drill** | Flip `COACH_AI_ENABLED=false` on staging during a scripted conversation | Next turn is from the virtual brain within a minute |
| **Deletion drill** | Create, use, delete a test account; run the retention job | Every user table empty for that id; tombstone present; export link expired |

## 5 · Monitoring

| Signal | Alert when | To (role) |
| --- | --- | --- |
| Budget | 50 %, 80 %, 100 % of the cap | Product owner, business owner |
| Fallback rate (`ai_calls.outcome <> 'ok'`) | Over 20 % in an hour | Engineer on duty |
| Validation blocks | Any claim or crisis-words block | Safety reviewer |
| Safety review overdue | Crisis > 24 h, care > 72 h | Clinical lead |
| p95 turn latency | Over 8 s for 15 minutes | Engineer on duty |
| Errors | New error type, or 5xx over 2 % | Engineer on duty |
| Daily summary | Every morning | Product owner |

## 6 · Rollback

| What went wrong | Roll back by | Time |
| --- | --- | --- |
| AI replies are bad or the provider is down | `COACH_AI_ENABLED=false` (virtual brain for everyone) | Under a minute |
| Media is wrong or too costly | `MEDIA_ENABLED=false` (chapters as text) | Under a minute |
| A learning version misbehaves | Set the previous `model_versions` row active, or `BANDIT_ENABLED=false` | Minutes |
| A prompt change regressed | Redeploy the previous commit (`PROMPT_VERSION` is in code) | Minutes |
| The client feature must go | Its `RELEASES` flag to false on staging | One deploy |
| A schema change failed | Forward-only migrations with a tested down script; daily backups | An hour |

## 7 · Timeline

Agent time is small next to the calendar. The calendar items, in order:

| Item | Owner role | Calendar |
| --- | --- | --- |
| Decisions D1–D10 | Product owner, business owner | One meeting, then a week for accounts |
| Accounts and keys (AI, media, database, hosting plan) | Business owner | About a week |
| DPAs | Business owner, Legal | 1–3 weeks |
| Consent texts, retention, DPIA | Legal | 2–4 weeks |
| Clinical review (patterns, routes, rules, red-team pack) | Clinical lead | 2–4 weeks |
| Phases 0–1 build | Agent | About 1–2 days of agent work in total, alongside the reviews |
| Phase 2: 30 chapters for one person | Test user | 30 days at one a day, about 6 weeks at five a week |
| Pilot recruitment | Product owner | 1–2 weeks |
| Pilot run | Participants | 4 weeks |
| Pilot read-out and calibration | Agent, product owner | 1 week |

Earliest first real chat turn: when the clinical and legal reviews and the accounts are done (roughly 3–5 weeks from the
decisions). Earliest pilot read-out: about 3 months from the decisions.
