-- Aurelia mini backend: roles, grants, row-level security, encrypted-column checks,
-- the append-only audit chain and the retention job (J475). Prepared, not applied anywhere.
--
-- Apply right after db/schema.sql, as the schema OWNER (the migration role), in the same
-- environment. Idempotent: safe to re-run. Tested against a throwaway Postgres 16 by
-- `npm run mb:db-test` (db/tests/rls.sql), which runs the schema as a non-superuser owner so
-- FORCE ROW LEVEL SECURITY is exercised for real.
--
-- Least privilege (security/DATABASE.md):
--   aurelia_app       the participant API. Sees and writes ONLY the acting person's rows, chosen by
--                     `app.user_id`, which the API sets per transaction (`set local app.user_id = 'usr_…'`).
--                     Unset → no rows (fail closed). Insert-only on consents, messages, check-ins, events,
--                     ai_calls, safety_events, review_items and audit_log (append-only by grant).
--   aurelia_job       retention, deletion, learning, SLA checks. Wide on purpose, run only by Vercel Cron.
--   aurelia_admin     operations: review queue (read), costs, flags, model versions. NO safety-event text,
--                     NO messages, NO check-ins.
--   aurelia_reviewer  the clinician reviewer: safety events and the review queue; may change only the review
--                     columns. NO messages, NO check-ins, NO costs.
-- Nobody gets BYPASSRLS. RLS is FORCED, so even the owner is held to the policies (the owner only runs DDL).
-- anon / authenticated / public (Supabase's exposed roles) get nothing at all.

begin;
set local search_path = aurelia, public;
set local client_min_messages = warning;

-- ------------------------------------------------------------------ roles
do $$
declare r text;
begin
  foreach r in array array['aurelia_app','aurelia_job','aurelia_admin','aurelia_reviewer'] loop
    if not exists (select 1 from pg_roles where rolname = r) then
      execute format('create role %I nologin nobypassrls', r);
    end if;
  end loop;
end $$;

-- ------------------------------------------------------- strip public access
revoke all on schema aurelia from public;
revoke all on all tables in schema aurelia from public;
revoke all on all sequences in schema aurelia from public;
revoke all on all functions in schema aurelia from public;
alter default privileges in schema aurelia revoke all on tables from public;
alter default privileges in schema aurelia revoke all on functions from public;
do $$
declare r text;
begin
  foreach r in array array['anon','authenticated','service_role'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on schema aurelia from %I', r);
      execute format('revoke all on all tables in schema aurelia from %I', r);
    end if;
  end loop;
end $$;

grant usage on schema aurelia to aurelia_app, aurelia_job, aurelia_admin, aurelia_reviewer;
grant execute on function aurelia.current_user_id() to aurelia_app, aurelia_job, aurelia_admin, aurelia_reviewer;

-- The acting person, fixed search_path (a definer-safe habit even though this is invoker).
create or replace function aurelia.current_user_id() returns text
language sql stable set search_path = '' as $$
  select nullif(current_setting('app.user_id', true), '')
$$;

-- -------------------------------------------------------- RLS on, and forced
do $$
declare t text;
begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'aurelia' and c.relkind = 'r' loop
    execute format('alter table aurelia.%I enable row level security', t);
    execute format('alter table aurelia.%I force row level security', t);
  end loop;
end $$;

-- Drop the policies this file owns so a re-run starts clean.
do $$
declare p record;
begin
  for p in select policyname, tablename from pg_policies where schemaname = 'aurelia' loop
    execute format('drop policy %I on aurelia.%I', p.policyname, p.tablename);
  end loop;
end $$;

-- ------------------------------------------------------------- aurelia_app
-- Own rows: read and write, with WITH CHECK so a row can never be written for someone else.
do $$
declare t text;
begin
  foreach t in array array['devices','sessions','plans','chapters','offers','conversations','turn_replays','media_jobs','export_jobs','coach_states'] loop
    execute format('grant select, insert, update on aurelia.%I to aurelia_app', t);
    execute format('create policy app_own on aurelia.%I for all to aurelia_app using (user_id = aurelia.current_user_id()) with check (user_id = aurelia.current_user_id())', t);
  end loop;
  -- Append-only for the person: read own, insert own, no update or delete.
  foreach t in array array['consents','checkins','messages','deletion_requests'] loop
    execute format('grant select, insert on aurelia.%I to aurelia_app', t);
    execute format('create policy app_own_read on aurelia.%I for select to aurelia_app using (user_id = aurelia.current_user_id())', t);
    execute format('create policy app_own_insert on aurelia.%I for insert to aurelia_app with check (user_id = aurelia.current_user_id())', t);
  end loop;
  -- Write-only logs: the API records them; it never reads them back.
  foreach t in array array['events','ai_calls','safety_events'] loop
    execute format('grant insert on aurelia.%I to aurelia_app', t);
    execute format('create policy app_own_insert on aurelia.%I for insert to aurelia_app with check (user_id = aurelia.current_user_id())', t);
  end loop;
  -- Read-only own rows.
  foreach t in array array['media_assets','practice_stats_user','bandit_state'] loop
    execute format('grant select on aurelia.%I to aurelia_app', t);
    execute format('create policy app_own_read on aurelia.%I for select to aurelia_app using (user_id = aurelia.current_user_id())', t);
  end loop;
end $$;
-- Identity columns need their sequence for inserts.
grant usage on all sequences in schema aurelia to aurelia_app, aurelia_job, aurelia_admin, aurelia_reviewer;

grant select, insert, update on aurelia.users to aurelia_app;
create policy app_self on aurelia.users for all to aurelia_app using (id = aurelia.current_user_id()) with check (id = aurelia.current_user_id());
grant select on aurelia.consent_texts to aurelia_app;
create policy app_published on aurelia.consent_texts for select to aurelia_app using (published_at is not null);
-- Redemption reads a code by its lookup and uses it once; the row has no person in it.
grant select, update (used) on aurelia.invite_codes to aurelia_app;
create policy app_redeem_read on aurelia.invite_codes for select to aurelia_app using (revoked_at is null and expires_at > now());
create policy app_redeem_use on aurelia.invite_codes for update to aurelia_app using (revoked_at is null and expires_at > now() and used < max_uses) with check (used <= max_uses);
grant insert on aurelia.review_items to aurelia_app;
create policy app_raise on aurelia.review_items for insert to aurelia_app with check (status = 'open');
grant insert on aurelia.audit_log to aurelia_app;
create policy app_audit on aurelia.audit_log for insert to aurelia_app with check (true);
-- Counters and alerts hold keys and numbers, never text: the API reads and writes them for every person.
grant select, insert, update, delete on aurelia.rate_hits to aurelia_app;
create policy app_hits on aurelia.rate_hits for all to aurelia_app using (true) with check (true);
grant select, insert, update on aurelia.counters to aurelia_app;
create policy app_counters on aurelia.counters for all to aurelia_app using (true) with check (true);
grant select, insert, update on aurelia.spend_daily to aurelia_app;
create policy app_spend on aurelia.spend_daily for all to aurelia_app using (true) with check (true);
grant insert on aurelia.ops_alerts to aurelia_app;
create policy app_alert on aurelia.ops_alerts for insert to aurelia_app with check (true);
grant select on aurelia.ops_alerts to aurelia_admin;
create policy admin_read on aurelia.ops_alerts for select to aurelia_admin using (true);
grant delete on aurelia.spend_daily to aurelia_job;
grant insert on aurelia.ops_alerts to aurelia_job;
create policy job_alert on aurelia.ops_alerts for insert to aurelia_job with check (true);
-- Revocations are checked before anyone is known, on every request: ids and times only.
grant select, insert, update on aurelia.revocations to aurelia_app;
create policy app_revocations on aurelia.revocations for all to aurelia_app using (true) with check (true);
grant select, delete on aurelia.revocations to aurelia_job;
create policy job_all on aurelia.revocations for all to aurelia_job using (true) with check (true);
-- Staff create invite codes (hash only; the code itself is shown once and never stored).
grant insert on aurelia.invite_codes to aurelia_admin;
create policy admin_create on aurelia.invite_codes for insert to aurelia_admin with check (used = 0 and revoked_at is null);
grant select on aurelia.feature_flags to aurelia_app;
create policy app_flags on aurelia.feature_flags for select to aurelia_app using (true);

-- ------------------------------------------------------------- aurelia_job
do $$
declare t text;
begin
  foreach t in array array['users','devices','sessions','consents','plans','chapters','checkins','conversations','messages','turn_replays',
                           'events','ai_calls','safety_events','media_jobs','media_assets','practice_stats_user','bandit_state',
                           'export_jobs','deletion_requests','review_items','invite_codes','coach_states','rate_hits','counters','offers'] loop
    execute format('grant select, update, delete on aurelia.%I to aurelia_job', t);
    execute format('create policy job_all on aurelia.%I for all to aurelia_job using (true) with check (true)', t);
  end loop;
  foreach t in array array['practice_stats','model_versions','spend_daily','budget_alerts'] loop
    execute format('grant select, insert, update on aurelia.%I to aurelia_job', t);
    execute format('create policy job_all on aurelia.%I for all to aurelia_job using (true) with check (true)', t);
  end loop;
end $$;
grant insert on aurelia.review_items to aurelia_job;
grant insert, select on aurelia.audit_log to aurelia_job;
create policy job_audit_insert on aurelia.audit_log for insert to aurelia_job with check (true);
create policy job_audit_read on aurelia.audit_log for select to aurelia_job using (true);

-- ----------------------------------------------------------- aurelia_admin
grant select on aurelia.review_items, aurelia.ai_calls, aurelia.spend_daily, aurelia.budget_alerts, aurelia.model_versions, aurelia.practice_stats to aurelia_admin;
create policy admin_read on aurelia.review_items   for select to aurelia_admin using (true);
create policy admin_read on aurelia.ai_calls       for select to aurelia_admin using (true);
create policy admin_read on aurelia.spend_daily    for select to aurelia_admin using (true);
create policy admin_read on aurelia.budget_alerts  for select to aurelia_admin using (true);
create policy admin_read on aurelia.model_versions for select to aurelia_admin using (true);
create policy admin_read on aurelia.practice_stats for select to aurelia_admin using (true);
grant update (status, activated_at, activated_by) on aurelia.model_versions to aurelia_admin;
create policy admin_activate on aurelia.model_versions for update to aurelia_admin using (true) with check (true);
grant select, insert, update on aurelia.feature_flags to aurelia_admin;
create policy admin_flags on aurelia.feature_flags for all to aurelia_admin using (true) with check (true);
grant select, insert on aurelia.audit_log to aurelia_admin;
create policy admin_audit_insert on aurelia.audit_log for insert to aurelia_admin with check (true);
create policy admin_audit_read on aurelia.audit_log for select to aurelia_admin using (true);

-- -------------------------------------------------------- aurelia_reviewer
grant select on aurelia.safety_events to aurelia_reviewer;
grant update (review_status, reviewer_role, review_action, review_note, reviewed_at, escalated_at) on aurelia.safety_events to aurelia_reviewer;
create policy reviewer_read on aurelia.safety_events for select to aurelia_reviewer using (true);
create policy reviewer_review on aurelia.safety_events for update to aurelia_reviewer using (true) with check (true);
grant select, update (status, resolved_at) on aurelia.review_items to aurelia_reviewer;
create policy reviewer_read on aurelia.review_items for select to aurelia_reviewer using (true);
create policy reviewer_resolve on aurelia.review_items for update to aurelia_reviewer using (true) with check (true);
grant select, insert on aurelia.audit_log to aurelia_reviewer;
create policy reviewer_audit_insert on aurelia.audit_log for insert to aurelia_reviewer with check (true);
create policy reviewer_audit_read on aurelia.audit_log for select to aurelia_reviewer using (true);

-- --------------------------------------------------- encrypted columns only
-- The API encrypts before writing (src/crypto/envelope.ts). Plaintext is refused, so a code path that
-- forgets to encrypt fails loudly instead of storing health text in the clear.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'messages_text_encrypted') then
    alter table aurelia.messages add constraint messages_text_encrypted check (text is null or text like 'enc1.%');
    alter table aurelia.checkins add constraint checkins_note_encrypted check (note is null or note like 'enc1.%');
    alter table aurelia.safety_events add constraint safety_events_text_encrypted check (text is null or text like 'enc1.%');
    alter table aurelia.users add constraint users_health_notes_encrypted check (health_notes_enc is null or health_notes_enc like 'enc1.%');
    -- A 280-character note becomes about 500 characters encrypted; the length checks move to the API.
    alter table aurelia.checkins drop constraint if exists checkins_note_check;
  end if;
end $$;

-- ------------------------------------------------------ audit: append-only
create or replace function aurelia.audit_refuse_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'audit_log is append-only' using errcode = 'insufficient_privilege';
end $$;

create or replace function aurelia.audit_chain_check() returns trigger
language plpgsql security definer set search_path = '' as $$
declare head record;
begin
  -- One writer at a time, so two inserts cannot both claim the same head.
  perform pg_advisory_xact_lock(hashtext('aurelia.audit_log'));
  select a.seq, a.hash into head from aurelia.audit_log a order by a.seq desc limit 1;
  if new.seq <> coalesce(head.seq, 0) + 1 then
    raise exception 'audit_log: seq % is not the next (%)', new.seq, coalesce(head.seq, 0) + 1;
  end if;
  if new.prev_hash <> coalesce(head.hash, repeat('0', 64)) then
    raise exception 'audit_log: prev_hash is not the current head';
  end if;
  return new;
end $$;
revoke all on function aurelia.audit_chain_check() from public;

drop trigger if exists audit_no_update on aurelia.audit_log;
drop trigger if exists audit_no_truncate on aurelia.audit_log;
drop trigger if exists audit_chain on aurelia.audit_log;
create trigger audit_no_update before update or delete on aurelia.audit_log for each row execute function aurelia.audit_refuse_change();
create trigger audit_no_truncate before truncate on aurelia.audit_log for each statement execute function aurelia.audit_refuse_change();
create trigger audit_chain before insert on aurelia.audit_log for each row execute function aurelia.audit_chain_check();
-- The definer function runs as the owner, which FORCE RLS also binds: give the owner read access to the
-- chain head (and nothing else; the owner has no write policy anywhere).
do $$ begin
  execute format('create policy owner_chain_head on aurelia.audit_log for select to %I using (true)', current_user);
  -- Consent texts are versioned with the schema: the migration owner may add a new version, never edit one.
  execute format('create policy owner_seed on aurelia.consent_texts for insert to %I with check (true)', current_user);
end $$;

-- ------------------------------------------------ a session, by its id
-- A refresh arrives with a session id and a secret, before the person is known, so the own-rows policy
-- cannot find the row. This function returns that one row and nothing else; the secret is still checked
-- by the API against the stored hash.
create or replace function aurelia.session_by_id(p_id text) returns setof aurelia.sessions
language sql stable security definer set search_path = '' as $$
  select * from aurelia.sessions where id = p_id
$$;
revoke all on function aurelia.session_by_id(text) from public;
grant execute on function aurelia.session_by_id(text) to aurelia_app;
do $$ begin
  execute format('create policy owner_session_lookup on aurelia.sessions for select to %I using (true)', current_user);
end $$;

-- ------------------------------------------- the admin's chapter count
-- The admin role may not read chapters (they are a person's rows). The cost page needs one number, so this
-- function returns the count and nothing else (J527).
create or replace function aurelia.chapters_started_between(p_from timestamptz, p_to timestamptz) returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from aurelia.chapters where coalesce(played_at, offered_at) >= p_from and coalesce(played_at, offered_at) <= p_to
$$;
revoke all on function aurelia.chapters_started_between(timestamptz, timestamptz) from public;
grant execute on function aurelia.chapters_started_between(timestamptz, timestamptz) to aurelia_admin;
do $$ begin
  execute format('create policy owner_chapter_count on aurelia.chapters for select to %I using (true)', current_user);
end $$;

-- How many rows still name these people: what the job checks after a deletion (expected: 0).
create or replace function aurelia.rows_naming(p_users text[]) returns bigint
language sql stable set search_path = '' as $$
  select (select count(*) from aurelia.messages where user_id = any(p_users))
       + (select count(*) from aurelia.conversations where user_id = any(p_users))
       + (select count(*) from aurelia.checkins where user_id = any(p_users))
       + (select count(*) from aurelia.media_jobs where user_id = any(p_users))
       + (select count(*) from aurelia.chapters where user_id = any(p_users))
       + (select count(*) from aurelia.offers where user_id = any(p_users))
       + (select count(*) from aurelia.plans where user_id = any(p_users))
       + (select count(*) from aurelia.consents where user_id = any(p_users))
       + (select count(*) from aurelia.turn_replays where user_id = any(p_users))
       + (select count(*) from aurelia.sessions where user_id = any(p_users))
       + (select count(*) from aurelia.devices where user_id = any(p_users))
       + (select count(*) from aurelia.export_jobs where user_id = any(p_users))
       + (select count(*) from aurelia.coach_states where user_id = any(p_users))
       + (select count(*) from aurelia.ai_calls where user_id = any(p_users))
       + (select count(*) from aurelia.safety_events where user_id = any(p_users))
       + (select count(*) from aurelia.users where id = any(p_users) and status <> 'tombstone')
$$;
revoke all on function aurelia.rows_naming(text[]) from public;
grant execute on function aurelia.rows_naming(text[]) to aurelia_job;

-- --------------------------------------------------------- retention job
-- The SQL twin of src/jobs/retention.ts + retentionExecutor.ts, run by aurelia_job nightly.
-- Periods are the same constants (RETENTION_DAYS), pending legal review.
create or replace function aurelia.run_retention(p_now timestamptz default now())
returns table(step text, affected bigint)
language plpgsql set search_path = '' as $$
declare n bigint; r record;
begin
  update aurelia.messages set text = null, redaction = 'redacted_retention'
   where text is not null and created_at <= p_now - interval '90 days';
  get diagnostics n = row_count; step := 'messages.redact_text'; affected := n; return next;
  delete from aurelia.messages where created_at <= p_now - interval '180 days';
  get diagnostics n = row_count; step := 'messages.delete'; affected := n; return next;
  delete from aurelia.events where at <= p_now - interval '180 days';
  get diagnostics n = row_count; step := 'events.delete'; affected := n; return next;
  delete from aurelia.ai_calls where created_at <= p_now - interval '400 days';
  get diagnostics n = row_count; step := 'ai_calls.delete'; affected := n; return next;
  update aurelia.safety_events set text = null where text is not null and created_at <= p_now - interval '30 days';
  get diagnostics n = row_count; step := 'safety_events.redact_text'; affected := n; return next;
  delete from aurelia.media_assets where created_at <= p_now - interval '180 days';
  get diagnostics n = row_count; step := 'media_assets.delete'; affected := n; return next;
  delete from aurelia.export_jobs where requested_at <= p_now - interval '1 day';
  get diagnostics n = row_count; step := 'export_jobs.delete'; affected := n; return next;
  delete from aurelia.turn_replays where expires_at <= p_now;
  get diagnostics n = row_count; step := 'turn_replays.delete'; affected := n; return next;
  -- An offer nobody can take any more (expired a day ago, or taken a day ago).
  delete from aurelia.offers where expires_at <= p_now - interval '1 day' or taken_at <= p_now - interval '1 day';
  get diagnostics n = row_count; step := 'offers.delete'; affected := n; return next;

  -- Deletion requests that are due: anonymise safety events, purge every user table, tombstone the user.
  for r in select d.id, d.user_id from aurelia.deletion_requests d where d.status <> 'done' and d.scheduled_for <= p_now loop
    update aurelia.safety_events set user_id = null, text = null where user_id = r.user_id;
    delete from aurelia.messages where user_id = r.user_id;
    delete from aurelia.conversations where user_id = r.user_id;
    delete from aurelia.checkins where user_id = r.user_id;
    delete from aurelia.media_jobs where user_id = r.user_id;
    delete from aurelia.chapters where user_id = r.user_id;
    delete from aurelia.offers where user_id = r.user_id;
    delete from aurelia.plans where user_id = r.user_id;
    delete from aurelia.media_assets where user_id = r.user_id;
    delete from aurelia.events where user_id = r.user_id;
    delete from aurelia.practice_stats_user where user_id = r.user_id;
    delete from aurelia.bandit_state where user_id = r.user_id;
    delete from aurelia.ai_calls where user_id = r.user_id;
    delete from aurelia.consents where user_id = r.user_id;
    delete from aurelia.turn_replays where user_id = r.user_id;
    delete from aurelia.sessions where user_id = r.user_id;
    delete from aurelia.devices where user_id = r.user_id;
    delete from aurelia.export_jobs where user_id = r.user_id;
    delete from aurelia.coach_states where user_id = r.user_id;
    delete from aurelia.rate_hits where key = 'turn:' || r.user_id;
    delete from aurelia.counters where key like 'user:' || r.user_id || ':%' or key like 'tok:user:' || r.user_id || ':%';
    delete from aurelia.spend_daily where scope = r.user_id;
    update aurelia.users set status = 'tombstone', tombstoned_at = p_now, auth_subject = null, health_notes_enc = null,
           invite_lookup = 'tombstone', timezone = 'UTC', pacing_time = '21:00', pacing_minutes = 5
     where id = r.user_id;
    update aurelia.deletion_requests set status = 'done', done_at = p_now where id = r.id;
    step := 'deletion.' || r.id; affected := 1; return next;
  end loop;
end $$;
revoke all on function aurelia.run_retention(timestamptz) from public;
grant execute on function aurelia.run_retention(timestamptz) to aurelia_job;

-- Verification the job runs after itself: every row here is a violation (expected: none).
create or replace view aurelia.retention_violations with (security_invoker = true) as
  select 'messages.text' as rule, id from aurelia.messages where text is not null and created_at <= now() - interval '90 days'
  union all select 'messages.row', id from aurelia.messages where created_at <= now() - interval '180 days'
  union all select 'safety_events.text', id from aurelia.safety_events where text is not null and created_at <= now() - interval '30 days'
  union all select 'ai_calls.row', id from aurelia.ai_calls where created_at <= now() - interval '400 days'
  union all select 'deletion.pending', d.id from aurelia.deletion_requests d where d.status <> 'done' and d.scheduled_for <= now() - interval '1 day';
revoke all on aurelia.retention_violations from public;
grant select on aurelia.retention_violations to aurelia_job;

commit;
