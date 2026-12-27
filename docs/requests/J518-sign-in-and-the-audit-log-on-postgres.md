# J518 · Sign-in and the audit log on Postgres

| | |
| --- | --- |
| **Date** | 2026-12-27 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J518 in `docs/WORK-JOURNAL.md` |
| **Update** | U397 (`f256d83`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Wrong, just ignore it and go on with your process." (about a message sent a moment earlier asking for a breadcrumb in the results of a "duplicate finder")

## Interpretation and assumptions

- The "duplicate finder" message was sent to this session by mistake. Nothing was done for it; no feature of that name exists in this repository.
- "Go on with your process" is taken as the go-ahead for the next step offered at the end of J517: more of the backend's data on Postgres.
- Sign-in and the audit log come before the app's own tables because their interfaces are small and already asynchronous.

## What was done

**Sign-in and the audit log on Postgres** (asked: “ignore that and go on with your process”, after a message about a “duplicate finder” that the product owner said was sent by mistake; nothing was done for it, and no such feature exists in this repository). The next step of J517’s list: `mini-backend/src/store/postgresAuth.ts` keeps invite codes, refresh sessions, revocations and the hash-chained audit log in Postgres behind the same `Db` port. `src/store/authContract.ts` drives the real functions (redeem an invite, refresh, sign out, append to the audit log) on memory and on Postgres: 5 of 5 on both. `npm run mb:db-test` now reports 8 store checks, 5 sign-in and audit checks, 11 database rules and the twin conversation, all passed. **Found by doing it and fixed:** a refresh arrives before the person is known, so the own-rows rule could not find the session (now one narrow function returns that one row); the sessions table required a device the app does not send yet and had no place for roles or the sign-in method; no table held revocations; no role could create an invite; two requests writing the audit log at the same moment made the second fail (the append now reads the head again and retries, proven with two writers at once). **Not done:** the app’s own tables (users, plans, chapters, check-ins, offers, reviews, jobs, deletion requests) and the outer rate limiter are still in memory, so the backend cannot yet run whole on Postgres; staff sessions are not in this table; never run against a hosted database. Backend tests 289 passed, `mb:security` 15/15, red-team 40/40.

## Files and pages

`mini-backend/src/store/postgresAuth.ts`, `authContract.ts`, `authContract.test.ts`, `src/audit/auditLog.ts`, `src/security/security.test.ts`, `scripts/store-check.ts`, `db/schema.sql`, `db/security.sql`, `CHECKLIST.md` (row 41).

## Where to see it on staging

Nowhere: local only. `npm run mb:db-test` prints every check.

## Goal, baseline, done when

- **Goal:** a person can sign in with an invite, stay signed in and sign out with the data in Postgres, and every staff action is in a log that cannot be edited.
- **Baseline:** all four were in memory only.
- **Done when:** the same checks pass on memory and on Postgres, driving the real sign-in functions.

## Results

| Check | Before | Now |
| --- | --- | --- |
| Sign-in and audit contract on Postgres | not possible | 5 of 5 |
| Database rules under the stores | 9 | 11 |
| Two audit writers at the same moment | the second failed | both land, chain verifies |
| Schema gaps found | unknown | 5 found, 5 fixed |

## Verification

`npm run mb:db-test` (all passed), `npm run mb:check` (289 tests, security 15/15), `npm run mb:redteam` (40/40), `npm run lint`.

## Commits

`f256d83` (code), then the records commit.

## Open questions

- The app's own tables on Postgres: next. The table helper the routes use is synchronous and has to become asynchronous first.
- Where staff sessions live once staff sign in through the organisation's sign-in.

## Related documents

`docs/requests/J517-the-coach-store-on-postgres.md`, `mini-backend/CHECKLIST.md` row 41.
