# J527 · Mini backend: the app's rows on Postgres, and the first-week review

| | |
| --- | --- |
| **Date** | 2026-12-30 |
| **Requested by** | The product owner |
| **Kind** | Code (mini backend only; not deployed) |
| **Journal** | J527 in `docs/WORK-JOURNAL.md` |
| **Update** | U402 (`b4c2c44`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "…and also work with another agent on perfecting the mini backend we will build." (Asked together with the AI brain audit, J526.)

## Interpretation and assumptions

- "Perfecting" was read as: close the largest known gap first (what a restart loses), then look once for what would break with real guests, fix what is small and certain, and write the rest down.
- The standing rules hold: never deployed, never under `api/`, never imported by the app; `mini-backend/src/` imports only `node:*` and `zod`; no AI provider is called; the safety screen and clinical wording are not changed.
- What was in memory was read from the code, not taken from earlier notes.

## What was done

**Mini backend: the app’s own rows on Postgres, and one first-week review with its small fixes.** The product owner (translated): “also work with another agent on perfecting the mini backend we will build.” **Read first, from the code:** the coach’s store (J517) and sign-in and the audit log (J518) were on Postgres; people, plans, offers, chapters, check-ins, media jobs, exports, deletion requests and the review queue went through a table store in memory only (`TableStore` in `src/http/app.ts`), and so did the outer rate limiter. **Built:** one port for those rows (`mini-backend/src/store/appData.ts`) with an in-memory side (`memoryAppData.ts`) and a Postgres side (`postgresAppData.ts`, no driver import), and one contract of nine checks both pass (`appDataContract.ts`). The database gets an `offers` table, one review item per thing reviewed, a media key unique per person, rules and grants for the new table, a function that gives the admin a chapter count and no rows, a function that counts rows still naming a person, and a nightly job that also removes offers and resets the user row to a bare tombstone. A check-in note is encrypted, and one the safety screen flags is not kept. **Review (what breaks in the first week with about 20 guests), fixed:** restart; two devices pressing Play; the same request twice at the same moment (one person’s writes now run one after another inside a process); “complete” after the check-in; a full review queue (every chat turn used to list every safety event); the app’s rows of a deleted account on Postgres. **Open, written down with a recommendation each (`mini-backend/FIRST-WEEK-REVIEW.md`, O1 to O10):** several instances, a turn that is not one transaction, one account is one device, the day is the server’s (UTC), a timed-out AI step is not counted, the outer rate limiter in memory, the export is a stand-in, no server script on Postgres, no paging on the review queue, the budget check before the spend. **Measured:** `npm run mb:db-test` on a throwaway Postgres 16: all passed (8 store contract, 5 sign-in and audit contract, 9 app data contract, 21 database rules, 7 on the twin conversation, 3 on one evening through the HTTP app with a restart in the middle: 35 requests, every answer equal to the in-memory run; after the deletion date 0 rows name the person). Backend unit tests 295 passed (20 files; 289 before). `mb:security` 15 of 15, red-team 40 of 40 (4 known gaps still open, unchanged), typecheck and lint clean, `src/guides` 14 passed. **Not done or not checked:** never run against a hosted database or a real AI provider (no key); the full app test suite was not run (nothing in `src/` changed); the two tests for the write queue were seen failing without it once, by hand; `security/REPORT.md`, `RESEARCH.md` and `THREAT-MODEL.md` still say 28 tables (there are 34); the safety screen and clinical wording were not touched.

### Before and now

| Rows | Before | Now |
| --- | --- | --- |
| The coach's state, messages, consents, AI calls, safety events, counters | Postgres (J517) | unchanged |
| Invites, sessions, revocations, the audit log | Postgres (J518) | unchanged |
| People, plans, offers, chapters, check-ins | memory only | memory and Postgres, one contract |
| Media jobs, export jobs, deletion requests | memory only | memory and Postgres, one contract |
| The review queue | memory only | memory and Postgres, one contract |
| The nightly job over those rows | memory only | `aurelia.run_retention`, checked after it runs |
| The outer rate limiter (wrong invite codes) | memory only | **still memory only** (O6) |

## Files and pages

`mini-backend/src/store/appData.ts`, `memoryAppData.ts`, `postgresAppData.ts`, `appDataContract.ts`, `appDataContract.test.ts`; `mini-backend/src/http/app.ts`, `local.ts`, `app.test.ts`; `mini-backend/db/schema.sql`, `db/security.sql`; `mini-backend/scripts/store-check.ts`; `mini-backend/FIRST-WEEK-REVIEW.md`, `CHECKLIST.md`, `ROLLOUT.md`, `README.md`, `security/DATABASE.md`. No page of the app.

## Where to see it on staging

Nowhere: the mini backend is not deployed. On a machine with Postgres 16 and the repository's packages: `npm run mb:db-test`.

## Goal, baseline, done when

- **Goal:** a restart loses nothing a person did, and the first week's likely failures are either fixed or written down.
- **Baseline:** `mb:db-test` 31 checks (8 + 5 + 11 + 7), 289 backend tests; the app's rows in memory.
- **Done when:** every row the HTTP app writes goes through a port with a Postgres side; one contract passes on both; one evening through the app gives the same answers on memory and on Postgres with a restart in the middle; a review exists with each item fixed or open.

## Results

| Check | Result |
| --- | --- |
| `npm run mb:db-test` (throwaway Postgres 16) | all passed: 8 store contract, 5 sign-in and audit, 9 app data contract, 21 database rules, 7 twin conversation, 3 on the evening through the app |
| The evening through the app | 35 requests; 34 answers under 300 and 1 refusal (Play pressed twice); every answer equal on both sides; left out of the comparison: tokens, request ids, the job's count of rows touched; money compared to a millionth of a dollar |
| After the deletion date | 0 rows name the person; the user row is a bare tombstone |
| Backend unit tests | 295 passed, 20 files (289 before) |
| `mb:security` | 15 of 15 |
| Red-team pack | 40 of 40; 4 known gaps still open (unchanged) |
| Typecheck, lint | clean |
| `src/guides` | 14 passed |

The review's nine fixes and ten open items: `mini-backend/FIRST-WEEK-REVIEW.md`.

## Verification

Everything in the table above was run in this session. The two tests that depend on the write queue were run once with the queue taken out (2 failed) and again with it (11 passed in that file).

**Not checked:** a hosted database; a real AI provider (no key); several instances at once; load; the full app test suite (nothing in the app's `src/` changed); CI on this push. `security/REPORT.md`, `RESEARCH.md` and `THREAT-MODEL.md` still say 28 tables; there are 34. The review was written by the agent that built the code and read by nobody else.

## Commits

`b4c2c44` (code), then the records commit.

## Open questions

- O3: is one account on one device acceptable for the retreat?
- O4: which time zone are the guests in (the day is counted in UTC today)?
- O7: who hands a person their data if they ask during the retreat?
- Still the owner's: an AI provider key, a hosted database account, the legal review (consent texts, retention periods) and the clinical review (the safety screen, help lines).

## Related documents

`docs/requests/J517-coach-store-on-postgres.md`, `J518-sign-in-and-the-audit-log-on-postgres.md`, `mini-backend/ROLLOUT.md`, `mini-backend/CHECKLIST.md`.
