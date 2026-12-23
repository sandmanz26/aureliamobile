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
| 19 | Add `.env` to the root `.gitignore` (only `*.local` is ignored today) | Agent | Open |

## Safety and clinical

| # | Item | Owner | Status |
| --- | --- | --- | --- |
| 20 | Server-side safety screen, parity-tested with the app | Agent | Done |
| 21 | Crisis never reaches the AI (tested); text withheld without research consent (tested) | Agent | Done |
| 22 | Review the crisis, indirect and care patterns, incl. the four missed set-v2 lines (O79) | CL | Open |
| 23 | Review help routes and re-check every number | CL | Open |
| 24 | Review the low-mood pause, the claims list, contraindications | CL | Open |
| 25 | Name the safety reviewer role and the review times (24 h / 72 h) | CL | Open |
| 26 | Red-team pack written and reviewed | Agent, CL | Prepared (`ROLLOUT.md` §4) |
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
| 37 | Coach turn: screen → brain → AI → validate → store → respond, with fallbacks, caps, rate limits | Agent | Done (skeleton, mock AI) |
| 38 | Brain tools ported, v2 catalogue, v3 path switch | Agent | Done (v3 waits for its catalogue) |
| 39 | Learning job: stats, Thompson sampling on the allowed list, versions | Agent | Done (stage 1–2 logic; not wired) |
| 40 | Retention and deletion planners | Agent | Done (executor not built) |
| 41 | Postgres store adapter, KV counters | Agent / BT | Open |
| 42 | Route handlers in `api/` with auth (thin, calling this folder) | Agent / BT | Open |
| 43 | `/api/config` POST token; `/admin` auth | Agent | Open (the existing P0) |
| 44 | Real AI adapter behind `AiClient` | Agent | Blocked (12) |
| 45 | Media adapter with QA, moderation, licence records, budget stop | Agent | Blocked (13, 33) |
| 46 | Client: consent screens, chat on the API, Play card, check-ins, behind `RELEASES` (off on production) | Agent | Open |
| 47 | Service worker rule: never cache `/v1` | Agent | Open |
| 48 | Admin screens: review queue, safety events, costs | Agent | Open |

## Quality and operations

| # | Item | Owner | Status |
| --- | --- | --- | --- |
| 49 | Unit tests in `npm run check` | Agent | Done |
| 50 | Contract tests against staging | Agent | Blocked (42) |
| 51 | Eval harness reuse: personas against staging, naturalness gate 0, 30 turns read, judge | Agent | Blocked (42, 44) |
| 52 | Virtual brain fallback copy through the naturalness gate | Agent | Open |
| 53 | Monitoring and alerts (budget, fallback rate, safety SLA, latency, errors) | Agent | Open |
| 54 | Rollback drill (`COACH_AI_ENABLED=false`) | Agent, PO | Blocked (42) |
| 55 | Deletion drill | Agent | Blocked (41) |
| 56 | Test user briefed: what it is, the help route, a team contact | PO | Open |
| 57 | Go for phase 2 | PO | Blocked (all above) |
