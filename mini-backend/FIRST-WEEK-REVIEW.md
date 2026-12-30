# The first week, reviewed (J527)

One review of the whole mini backend, read as a senior backend engineer and a security reviewer would, with one question:
**what breaks in the first week with about 20 retreat guests?** Written by the agent that built it, from reading the code
and running the checks named below. It is not a penetration test and no person other than the author has read it.
Nothing here was run against a hosted database or a real AI provider.

"Fixed" means: changed in J527, with a test that fails without the change or a check on a throwaway Postgres.

## Fixed in J527

| # | Case | What happened before | Now | Proof |
| --- | --- | --- | --- | --- |
| 1 | **Restart** | People, plans, offers, chapters, check-ins, media jobs, exports, deletion requests and the review queue lived in a table store in memory. A restart lost all of them, while the coach's state survived on Postgres. | All of them are behind one port (`src/store/appData.ts`) with a Postgres side. | `npm run mb:db-test`: one evening through the HTTP app, the app rebuilt from nothing after Play; all 35 answers equal the in-memory run. |
| 2 | **Two devices, a double tap: Play** | Two requests could both read the offer and both start a chapter. | Taking the offer and creating the chapter are one transaction; the plan's chapter number is unique. The second request is refused. | Contract check "chapters"; `app.test.ts` "two devices press Play". |
| 3 | **The same request twice at the same moment** | Two copies of one chat turn both missed the replay store: answered twice, billed twice, two pairs of messages. A check-in sent twice could add two entries to the coach's state. | One person's writes run one after another inside a process; the second copy finds the first one's stored answer. | `app.test.ts`: both tests fail with the queue taken out (run once by hand), pass with it. |
| 4 | **"Complete" after the check-in** | A late "complete" set the chapter back from `checked_in` to `played`. | It keeps `checked_in`. | `app.test.ts`. |
| 5 | **A flagged check-in note** | The note was stored in the clear even when the safety screen said crisis or care. | Only the flag is kept; an ok note is encrypted; the database refuses a plain one. | Contract check "check-ins"; two database rules; `app.test.ts`. |
| 6 | **A full review queue** | Every chat turn listed every safety event ever stored and looked each one up in the queue. | Only a turn that raised an event sweeps, and only open events; the queue has one item per event by a unique index. The queue read and the SLA job still sweep. | Contract check "the review queue"; `app.test.ts`. |
| 7 | **A deleted account** | On Postgres nothing removed the app's rows: only the coach's store was erased. | The nightly job removes the person from every table, resets the user row to a bare tombstone and counts what is left (`aurelia.rows_naming`); a count above 0 raises an alert. | Contract check "the nightly job"; two checks in `mb:db-test`. |
| 8 | **Media job key** | The idempotency key was unique across all people: one person's key could collide with another's and fail the request. | Unique per person. | Schema; contract check "media jobs". |
| 9 | **The admin's chapter count** | Read every chapter row. On Postgres the admin role may not read chapters at all. | One database function returns the number and no rows. | Database rule "the admin role cannot read chapters, only count them". |

## Open, with a recommendation each

| # | Case | What can happen | Recommendation | Needs |
| --- | --- | --- | --- | --- |
| O1 | **Several instances** | Fix 3 holds inside one process. On serverless hosting two instances can still answer the same turn twice. | A lock per person in the database (an advisory lock for the turn, or a version column on `coach_states`). | Agent, 2–3 h, before phase 1 |
| O2 | **A turn is not one transaction** | State, messages and the stored answer are saved in three steps. A database error between them, then a retry, answers again from the already-changed state. | One `Db.run` around the three saves (a port change in `CoachStore`). | Agent, 2–3 h |
| O3 | **One account is one device** | An invite code makes a new person. A guest who opens the app on a second phone starts from nothing; a lost phone loses the account. | Decide: accept it for the retreat and say so, or add "continue on another device" (a second code tied to the account). | The product owner |
| O4 | **The day is the server's (UTC)** | "One chapter a day" and the check-in day use the UTC date, not the person's. East of UTC a morning and an evening chapter can count as two days; west, as one. | Use the stored time zone for the day everywhere (app and coach). Until then: tell guests chapters are for the evening. | Agent, 2–4 h; the retreat's time zone |
| O5 | **A timed-out AI step is not counted** | The provider may bill a step that we stopped waiting for; the budget counts only steps that answered. | Count a timed-out step at its worst-case cost. | Agent, 1 h; never measured (no key) |
| O6 | **The outer rate limiter is in memory** | The limit on wrong invite codes resets on restart and is per instance. | A window store over `rate_hits` (the table exists). | Agent, 1–2 h |
| O7 | **The export is a stand-in** | A person who asks for their data gets a job that stays "queued". `AppData.exportOf` and the coach's store can produce it, but nothing delivers it. | For the retreat: a staff script that writes the file, handed over by the host. Later: signed storage. | The business owner (who hands it over), legal |
| O8 | **No server script on Postgres** | `npm run mb:dev` is in memory with keys made at start. Nothing starts the app on a database with keys from the environment. | Write it when the database account exists; the pieces are tested one by one and together in `mb:db-test`. | A hosted database |
| O9 | **The review queue has no pages** | `GET /v1/admin/review-queue` returns every item. Fine for 20 people. | Cursor paging before a larger cohort. | Later |
| O10 | **Budget check, then spend** | Several turns at once can each pass the cap check before any of them is counted. The overshoot is at most one turn's worst case per turn in flight. | Accept for 20 people; reserve before the call for more. | Later |

## Not looked at in this review

The AI provider adapter against a real provider (no key); behaviour under load; the hosted database's own settings
(connection limits, backups, region); the safety screen's patterns and any clinical wording (not changed, and not this
review's to judge: the clinical lead's); the consent texts (legal).
