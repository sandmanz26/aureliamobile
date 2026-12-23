# Database security: roles, row-level security, encryption, keys, backups, retention

Applies to `db/schema.sql` + `db/security.sql` (apply both, in that order). Tested on a throwaway Postgres 16 by
`npm run mb:db-test` (`db/tests/rls.sql`: structure checks, 40+ allow and deny checks across the roles, the audit chain,
the retention job).

## 1 · Roles (least privilege)

| Role | Who logs in as it | Can | Cannot |
| --- | --- | --- | --- |
| owner (the migration role, e.g. `aurelia_owner`) | Migrations only, run by one of the two named roles (D6) | DDL; read the audit head; add a consent-text version | Read or write any participant row (RLS is FORCED, so the owner is bound too) |
| `aurelia_app` | The participant API (`DATABASE_URL`) | Read and write the acting person's rows (`app.user_id`); insert-only logs (safety events, AI calls, events, audit, review items) | See anyone else; read safety events, AI calls, the audit log or the review queue; update or delete messages, check-ins or consents |
| `aurelia_job` | Vercel Cron jobs (`DATABASE_URL_JOBS`) | Retention, deletion, learning aggregates, SLA checks | Nothing outside its jobs is reachable from participant routes |
| `aurelia_admin` | The admin API (ops) | Review queue (read), AI-call metadata, spend, alerts, model versions, flags, audit (read, insert) | Safety events, messages, check-ins; resolving review items |
| `aurelia_reviewer` | The admin API (clinician reviewer) | Safety events (read; write only the review columns), review queue (read, resolve), audit (read, insert) | Messages, check-ins, costs; rewriting text or matched patterns |

None of the four has BYPASSRLS. PUBLIC, `anon`, `authenticated` and `service_role` have no grant on the schema. Login
users are created per environment and granted one role each, for example:

```sql
create role aurelia_app_login login password '<set in the host, never in git>' in role aurelia_app;
```

The API sets the acting person at the start of each transaction, with a parameter, never by string concatenation:

```sql
begin; select set_config('app.user_id', $1, true); …; commit;   -- `true` = local to this transaction
```

An unset or empty `app.user_id` matches no row (no `or … is null` branch anywhere: the Supabase pitfall in
`RESEARCH.md` §7). On Supabase, the API connects with this role's own connection string, **not** the service-role key.

## 2 · Row-level security

RLS is enabled and forced on all 28 tables, and every table has explicit, per-role policies (`db/security.sql`). The test
checks this structurally (no table without RLS, FORCE or a policy; no BYPASSRLS role; PUBLIC cannot use the schema), then
behaviourally: the app sees only its own rows, cannot write for someone else, cannot store plaintext in encrypted
columns, cannot read safety events, AI calls, the audit log or the review queue; admin cannot read safety events or
messages; the reviewer cannot rewrite safety text; the owner sees no rows.

Writing a new table: add it to `schema.sql`, then give it policies in `security.sql` (the structure check fails until you
do), then add allow and deny lines to `tests/rls.sql`.

## 3 · Column encryption (envelope, AES-256-GCM)

Encrypted by the API before writing (`src/crypto/envelope.ts`); the database refuses plaintext in these columns:

| Column | Why |
| --- | --- |
| `messages.text` | Conversation text: health data |
| `checkins.note` | Free text next to a mood score |
| `safety_events.text` | Crisis text (only with the research consent) |
| `users.health_notes_enc` | Conditions such as pregnancy or epilepsy |
| staff TOTP secrets (wherever the staff store keeps them) | A credential |

Format: `enc1.<kid>.<wrapped data key>.<iv>.<ciphertext>.<tag>`. Each value has its own random 256-bit data key; the data
key is wrapped by the key-encryption key (KEK) named by `kid`; the additional authenticated data binds the value to
`table.column:rowId:userId`, so a value copied to another row or person fails to decrypt. What is **not** encrypted:
ids, timestamps, scores, levels, pattern ids, costs (needed for queries; not free text).

## 4 · Key management

| Key | Env var | Size | Rotation |
| --- | --- | --- | --- |
| Data KEKs | `DATA_KEYS` (kid:base64 list), `DATA_KEY_CURRENT` | exactly 32 bytes each | Yearly and on suspicion: add a new kid, make it current, run the re-wrap job (`rewrap` per row: only the wrapped data key changes), check `kidOf` finds no old kid, then remove the old kid |
| Access-token keys | `AUTH_TOKEN_KEYS`, `AUTH_TOKEN_KID` | ≥ 32 bytes | Every 90 days: add, make current, remove the old one after 15 minutes (the longest token life) |
| Pepper | `AUTH_HASH_PEPPER` | ≥ 32 bytes | Only on suspicion: it keys invite lookups and refresh hashes, so a rotation invalidates open invites and signs everyone out (acceptable in an incident) |
| Audit key | `AUDIT_HMAC_KEY` | ≥ 32 bytes | On suspicion: start a new chain segment whose first entry records the old head |
| Cron secret | `CRON_SECRET` | 32+ letters and digits | 90 days; Vercel's procedure: update, redeploy, check the first run |

Generate a key: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`. Paste it straight into the
host's Secret variable; never into chat, a document or a file in the repository. KEKs are additionally kept by the
business owner's role in the company password manager: **losing every copy of a KEK loses the data it protects**. In
production a cloud KMS can replace the env-var KEKs; `wrap`/`unwrap` in `envelope.ts` are the only two places that change.

## 5 · Backups and restore

- **Backups:** the database host's daily backups plus point-in-time recovery, in the same region as the data (D5);
  retention 7 days for the test, 14 for the pilot (Legal confirms; the consent text says deleted data can survive in
  backups until they expire). Backups are encrypted by the host; the encrypted columns stay encrypted inside them.
- **Restore drill (quarterly, and before the pilot):** restore into a new, separate project; apply nothing else; connect
  as `aurelia_job` and run `select count(*) from aurelia.retention_violations` and the audit chain check
  (`verifyChain` over `audit_log` ordered by `seq`); decrypt one known test row with the current keys; record the time
  taken in the runbook; delete the restored project.
- **After a restore:** run the retention job at once (deletions requested after the backup was taken are re-applied from
  `deletion_requests`, which survives as a tombstone reference), then rotate any key that might have been exposed.
- **What is not backed up here:** KV counters and revocations (they rebuild; a restore signs no one in), env vars (kept
  by the two named roles).

## 6 · Retention and deletion, verified

The periods (`RETENTION_DAYS`, pending legal review): message text 90 days, message rows 180, analytics events 180, AI-call
rows 400, safety text 30, media 180, export links 1. Deletion requests are done within 7 days.

- TypeScript: `src/jobs/retentionExecutor.ts` plans, executes and then verifies (`verifyRetention`, `verifyDeleted`); the
  job throws if anything due remains. Dry-run mode prints the plan.
- SQL: `aurelia.run_retention()` (run as `aurelia_job`) and the `aurelia.retention_violations` view (expected: no rows).
  Both are exercised in `mb:db-test`: an old message's text is redacted, an older one deleted, a fresh one kept, safety
  text redacted at 30 days, a 401-day AI call deleted, and a due deletion leaves no row naming the person, an anonymised
  safety event and a bare tombstone.
- Schedule: nightly at a quiet hour (Vercel Cron), idempotent, with an alert if the violations view is not empty.

## 7 · Connection hygiene

`sslmode=require` (or `verify-full`) on every URL, enforced by `config.ts` on staging and production; a pooled URL for the
API, a direct one for migrations only; statement timeout (e.g. 5 s) and idle-in-transaction timeout on the app role;
parameterised queries only (no string-built SQL anywhere in an adapter; a review rule for the backend team).
