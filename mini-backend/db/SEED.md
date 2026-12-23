# Seed data

What a fresh database needs before the first request, and what it must never contain.

## Seeded

| Table | Rows | Source |
| --- | --- | --- |
| `consent_texts` | One row per kind (`terms`, `health_data`, `ai_processing`, `analytics`, `research`) at version `*@2026-12-23`, `published_at` null until Legal approves (`approved_by` = the approving role) | `SAFETY-PRIVACY.md` §1 |
| `feature_flags` | `coach_ai_enabled` false, `media_enabled` false, `bandit_enabled` false | Kill switches start off; env vars of the same names override per deployment |
| `invite_codes` | One code per cohort, created by the admin route (hash only; the code is shown once) | `mvp-1` for the one-person test, `pilot-1` for the pilot |
| `model_versions` | None. The first learning run creates `mv_…` as `shadow` | `src/learning/job.ts` |

**Not seeded:** the brain. The catalogue stays a versioned file (`docs/prototypes/coach-chat-artifact/brain-v2/catalogue.json` for
v2, `brain-v3/catalogue.json` for v3, `catalogue.json` for v4 since J473) loaded and validated at start-up, so the brain has one
source and every reply logs the `brain` hash it used. A database copy would drift from the research tables it is
generated from.

## Never in a seed

- People. No sample users, conversations or check-ins in any shared database; tests use the in-memory store.
- The mock figures of the app (`src/lib/`): plays, "−43 %" and the rest are invented (CLAUDE.md) and must not become rows.
- Secrets. Invite codes are hashed; nothing else secret belongs in a table.

## Staging test data

Phase 1 uses accounts in cohort `staging-test`, created through the API like real ones (so the flows are exercised),
and deleted by a deletion request at the end of the phase (which also tests deletion).
