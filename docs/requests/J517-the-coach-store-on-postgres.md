# J517 · The coach’s store on Postgres

| | |
| --- | --- |
| **Date** | 2026-12-27 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J517 in `docs/WORK-JOURNAL.md` |
| **Update** | U396 (`5be2e92`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "OK, prepare it so it is more mature." (after a list of what still has to be prepared, which proposed starting with the database adapter)

## Interpretation and assumptions

- "More mature" is taken as: go on down that list in the order proposed, starting with the database.
- No hosted database exists, so the store is proven on a throwaway Postgres on the build machine, which is deleted at the end.
- This request covers the coach's store. The app's own tables are the next step and are named as not done.

## What was done

**The coach’s store on Postgres, proven on a throwaway database** (asked: “prepare it so it is more mature”; the database was the first item of the list given in the reply before). `mini-backend/src/store/postgres.ts` keeps what the coach keeps (state, consents, messages, replays, the AI call log, safety events, counters, alerts) in Postgres, behind a `Db` port; the driver is imported only in `scripts/db.ts`. Every statement runs under row-level security as one working role for one person; message text, safety-event text and the coach’s state (it holds the health notes) are encrypted before they leave the process. One list of checks (`src/store/contract.ts`) is run by both stores. `npm run mb:db-test` now also runs, on a second empty database in its throwaway cluster: the 8 contract checks, 9 database rules (another person sees nothing, no person named sees nothing, the API cannot write for someone else, read the AI log back or delete messages, the admin role cannot read messages, plain text is refused, stored text is not words, the wrong key cannot read) and one conversation of five turns plus a replay run on memory and on Postgres with the same replies, messages, state, cost rows and safety event: all passed. **Found by doing it and fixed:** the AI call log’s table refused the `safety_escalation` outcome added in J515; no table held the coach’s state, the rate hits, the cap counters or the alerts; messages had no order inside one moment; the API role could not read or write spend; the SQL removal job left the new tables. The HTTP app reads the store through an interface (`AppStore`) instead of the in-memory fields. **Not done:** the app’s own tables (users, plans, chapters, check-ins, offers, reviews, jobs, deletion requests), invites, sessions, the audit log and the outer rate limiter are still in memory, so the whole backend cannot yet run on Postgres; never run against a hosted database; no load test. Backend tests 288 passed, `mb:security` 15/15, red-team 40/40.

## Files and pages

`mini-backend/src/store/postgres.ts`, `contract.ts`, `contract.test.ts`, `types.ts`, `memory.ts`, `src/http/app.ts`, `src/http/local.ts`, `scripts/db.ts`, `scripts/store-check.ts`, `scripts/db-test.sh`, `scripts/security-scan.ts`, `db/schema.sql`, `db/security.sql`, `SETUP.md`, `CHECKLIST.md` (row 41), `package.json`, `package-lock.json`.

## Where to see it on staging

Nowhere: local only. `npm run mb:db-test` prints every check.

## Goal, baseline, done when

- **Goal:** the day a database exists, the coach's data goes into it with the rules already proven.
- **Baseline:** an in-memory store only; the schema had never been written to by the backend's own code.
- **Done when:** both stores pass one contract, the database rules hold under the store, and a conversation gives the same result on both.

## Results

| Check | Before | Now |
| --- | --- | --- |
| Store contract on Postgres | not possible | 8 of 8 |
| Database rules under the store | not tested with the store | 9 of 9 |
| One conversation, memory against Postgres | not possible | the same replies, messages, state, cost rows, safety event |
| Schema gaps found | unknown | 5 found, 5 fixed |

## Verification

`npm run mb:db-test` (all passed), `npm run mb:check` (288 tests, security 15/15), `npm run mb:redteam` (40/40), `npm run typecheck`, `npm run lint`.

## Commits

`5be2e92` (code), then the records commit.

## Open questions

- Which database host and region (decision D5), and who owns the account.
- The app's own tables, invites, sessions and the audit log on Postgres: next.

## Related documents

`mini-backend/SETUP.md` step 4, `mini-backend/CHECKLIST.md` row 41, `docs/requests/J516-the-adapter-for-a-real-ai-provider.md`.
