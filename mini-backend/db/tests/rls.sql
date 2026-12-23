-- Policy tests for db/schema.sql + db/security.sql. Run by `npm run mb:db-test` against a throwaway
-- Postgres 16, connected as a superuser (to seed rows past RLS); every check switches to the role under
-- test with SET ROLE, so RLS and grants apply exactly as they would to that role.
-- Any failed check raises, and psql runs with ON_ERROR_STOP, so the script exits non-zero.

\set ON_ERROR_STOP on
set client_min_messages = warning;
create schema if not exists t;

-- expect a statement to fail with one of the given SQLSTATEs (42501 insufficient_privilege, 23514 check, 42P01 …)
create or replace function t.expect_error(label text, stmt text, states text[] default array['42501']) returns void language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    if sqlstate = any(states) then return; end if;
    raise exception 'FAIL %: expected % but got % (%)', label, states, sqlstate, sqlerrm;
  end;
  raise exception 'FAIL %: statement succeeded but should have been refused', label;
end $$;
create or replace function t.expect_count(label text, stmt text, n bigint) returns void language plpgsql as $$
declare got bigint;
begin
  execute stmt into got;
  if got is distinct from n then raise exception 'FAIL %: expected % rows, got %', label, n, got; end if;
end $$;
grant usage on schema t to public;
grant execute on all functions in schema t to public;

set search_path = aurelia, public;

-- ------------------------------------------------------------ structure
do $$
declare bad text;
begin
  select string_agg(c.relname, ', ') into bad from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'aurelia' and c.relkind = 'r' and not (c.relrowsecurity and c.relforcerowsecurity);
  if bad is not null then raise exception 'FAIL structure: RLS not enabled and forced on: %', bad; end if;
  select string_agg(c.relname, ', ') into bad from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'aurelia' and c.relkind = 'r'
     and not exists (select 1 from pg_policies p where p.schemaname = 'aurelia' and p.tablename = c.relname);
  if bad is not null then raise exception 'FAIL structure: tables with no policy: %', bad; end if;
  select string_agg(rolname, ', ') into bad from pg_roles where rolname like 'aurelia_%' and rolbypassrls;
  if bad is not null then raise exception 'FAIL structure: roles with BYPASSRLS: %', bad; end if;
  if has_schema_privilege('public', 'aurelia', 'USAGE') then raise exception 'FAIL structure: PUBLIC can use schema aurelia'; end if;
end $$;

-- ------------------------------------------------------------ fixtures (as superuser, past RLS)
insert into consent_texts(kind, version, body, published_at) values ('terms', 'terms@2026-12-23', 'x', now());
insert into users(id, invite_lookup, age_confirmed_18, created_at) values
  ('usr_aaaaaaaaaaaa', 'l1', true, now() - interval '200 days'),
  ('usr_bbbbbbbbbbbb', 'l2', true, now()),
  ('usr_cccccccccccc', 'l3', true, now() - interval '20 days');
insert into conversations(id, user_id) values ('cnv_aaaaaaaa', 'usr_aaaaaaaaaaaa'), ('cnv_bbbbbbbb', 'usr_bbbbbbbbbbbb'), ('cnv_cccccccc', 'usr_cccccccccccc');
insert into messages(id, user_id, conversation_id, role, text, created_at, delete_after) values
  ('msg_a1', 'usr_aaaaaaaaaaaa', 'cnv_aaaaaaaa', 'user', 'enc1.k1.x.y.z.w', now() - interval '100 days', now()),
  ('msg_a2', 'usr_aaaaaaaaaaaa', 'cnv_aaaaaaaa', 'user', 'enc1.k1.x.y.z.w', now() - interval '190 days', now()),
  ('msg_a3', 'usr_aaaaaaaaaaaa', 'cnv_aaaaaaaa', 'user', 'enc1.k1.x.y.z.w', now(), now() + interval '90 days'),
  ('msg_b1', 'usr_bbbbbbbbbbbb', 'cnv_bbbbbbbb', 'user', 'enc1.k1.x.y.z.w', now(), now() + interval '90 days'),
  ('msg_c1', 'usr_cccccccccccc', 'cnv_cccccccc', 'user', 'enc1.k1.x.y.z.w', now(), now() + interval '90 days');
insert into safety_events(id, user_id, level, source, matched, text, due_by, created_at) values
  ('sev_a1', 'usr_aaaaaaaaaaaa', 'crisis', 'chat', array['suicide'], 'enc1.k1.x.y.z.w', now(), now() - interval '40 days'),
  ('sev_c1', 'usr_cccccccccccc', 'care', 'chat', array['hopeless'], null, now(), now());
insert into review_items(id, kind, ref_id, severity, summary, due_by) values ('rev_aaaaaaaa', 'safety_event', 'sev_a1', 'high', 'crisis event', now());
insert into ai_calls(id, user_id, route, provider, tier, prompt_version, brain_version, outcome, delete_after, created_at) values
  ('aic_a1', 'usr_aaaaaaaaaaaa', 'coach.turn', 'mock', 'mid', 'v', 'b', 'ok', now(), now() - interval '401 days'),
  ('aic_b1', 'usr_bbbbbbbbbbbb', 'coach.turn', 'mock', 'mid', 'v', 'b', 'ok', now(), now());
insert into deletion_requests(id, user_id, status, requested_at, scheduled_for) values ('del_cccccccc', 'usr_cccccccccccc', 'received', now() - interval '8 days', now() - interval '1 day');

-- ------------------------------------------------------------ anon / public
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    set local role anon;
    perform t.expect_error('anon reads users', 'select count(*) from aurelia.users');
    reset role;
  end if;
end $$;
create role t_nobody nologin;
set role t_nobody;
select t.expect_error('a role with no grant reads users', 'select count(*) from aurelia.users');
select t.expect_error('a role with no grant reads messages', 'select count(*) from aurelia.messages');
reset role;

-- ------------------------------------------------------------ aurelia_app
set role aurelia_app;
-- No acting person: nothing at all (fail closed).
select t.expect_count('app without app.user_id sees no messages', 'select count(*) from aurelia.messages', 0);
select t.expect_count('app without app.user_id sees no users', 'select count(*) from aurelia.users', 0);
select set_config('app.user_id', 'usr_bbbbbbbbbbbb', false);
select t.expect_count('app sees only its own messages', 'select count(*) from aurelia.messages', 1);
select t.expect_count('app sees only its own user row', 'select count(*) from aurelia.users', 1);
select t.expect_count('app cannot see another person''s message by id', $q$select count(*) from aurelia.messages where id = 'msg_a3'$q$, 0);
select t.expect_error('app writes a message for someone else', $q$insert into aurelia.messages(id, user_id, conversation_id, role, text, delete_after) values ('msg_x1', 'usr_aaaaaaaaaaaa', 'cnv_aaaaaaaa', 'user', 'enc1.k.x.y.z.w', now())$q$);
select t.expect_error('app stores plaintext message text', $q$insert into aurelia.messages(id, user_id, conversation_id, role, text, delete_after) values ('msg_x2', 'usr_bbbbbbbbbbbb', 'cnv_bbbbbbbb', 'user', 'I feel awful', now())$q$, array['23514']);
insert into aurelia.messages(id, user_id, conversation_id, role, text, delete_after) values ('msg_b2', 'usr_bbbbbbbbbbbb', 'cnv_bbbbbbbb', 'user', 'enc1.k1.x.y.z.w', now() + interval '90 days');
select t.expect_error('app edits a message (append-only)', $q$update aurelia.messages set text = null where id = 'msg_b1'$q$);
select t.expect_error('app deletes a message', $q$delete from aurelia.messages where id = 'msg_b1'$q$);
select t.expect_error('app reads safety events', 'select count(*) from aurelia.safety_events');
select t.expect_error('app reads ai_calls', 'select count(*) from aurelia.ai_calls');
select t.expect_error('app reads the audit log', 'select count(*) from aurelia.audit_log');
select t.expect_error('app reads the review queue', 'select count(*) from aurelia.review_items');
select t.expect_error('app logs a safety event for someone else', $q$insert into aurelia.safety_events(id, user_id, level, source, matched, due_by) values ('sev_x1', 'usr_aaaaaaaaaaaa', 'care', 'chat', array['x'], now())$q$);
insert into aurelia.safety_events(id, user_id, level, source, matched, due_by) values ('sev_b1', 'usr_bbbbbbbbbbbb', 'care', 'chat', array['hopeless'], now());
-- RLS turns "update someone else's row" into a silent no-op (the row is invisible), not an error.
update aurelia.users set timezone = 'X' where id = 'usr_aaaaaaaaaaaa';
select t.expect_error('app moves its own row to another id', $q$update aurelia.users set id = 'usr_aaaaaaaaaaab' where id = 'usr_bbbbbbbbbbbb'$q$);
select set_config('app.user_id', '', false);
reset role;
select t.expect_count('no foreign row was changed by the app', $q$select count(*) from aurelia.users where timezone = 'X'$q$, 0);

-- A login user that is a member of aurelia_app (as SETUP.md step 8 creates) gets exactly the same rules.
create role t_app_login login in role aurelia_app;
set role t_app_login;
select set_config('app.user_id', 'usr_bbbbbbbbbbbb', false);
select t.expect_count('a login member of aurelia_app sees only its own messages', 'select count(*) from aurelia.messages', 2);
select t.expect_error('a login member of aurelia_app cannot read safety events', 'select count(*) from aurelia.safety_events');
select set_config('app.user_id', '', false);
reset role;

-- ------------------------------------------------------------ aurelia_admin
set role aurelia_admin;
select t.expect_count('admin reads the review queue', 'select count(*) from aurelia.review_items', 1);
select t.expect_count('admin reads ai_calls (no text in it)', 'select count(*) from aurelia.ai_calls', 2);
select t.expect_error('admin reads safety events', 'select count(*) from aurelia.safety_events');
select t.expect_error('admin reads messages', 'select count(*) from aurelia.messages');
select t.expect_error('admin reads check-ins', 'select count(*) from aurelia.checkins');
select t.expect_error('admin resolves a review item', $q$update aurelia.review_items set status = 'resolved'$q$);
reset role;

-- ------------------------------------------------------------ aurelia_reviewer
set role aurelia_reviewer;
select t.expect_count('reviewer reads safety events', 'select count(*) from aurelia.safety_events', 3);
update aurelia.safety_events set review_status = 'resolved', reviewed_at = now(), review_action = 'no_action' where id = 'sev_c1';
select t.expect_error('reviewer rewrites safety-event text', $q$update aurelia.safety_events set text = null where id = 'sev_a1'$q$);
select t.expect_error('reviewer changes matched patterns', $q$update aurelia.safety_events set matched = '{}' where id = 'sev_a1'$q$);
select t.expect_error('reviewer reads messages', 'select count(*) from aurelia.messages');
select t.expect_error('reviewer reads costs', 'select count(*) from aurelia.ai_calls');
reset role;

-- ------------------------------------------------------------ owner is held to RLS too
do $$ begin
  execute 'set local role aurelia_owner';
  perform t.expect_count('owner (FORCE RLS) sees no messages', 'select count(*) from aurelia.messages', 0);
  perform t.expect_count('owner (FORCE RLS) sees no users', 'select count(*) from aurelia.users', 0);
end $$;

-- ------------------------------------------------------------ audit log: chain and append-only
set role aurelia_reviewer;
insert into aurelia.audit_log(seq, actor_role, actor_id, action, target, result, request_id, prev_hash, hash)
  values (1, 'clinician_reviewer', 'staff_1', 'safety.read', 'sev_a1', 'ok', 'req_1', repeat('0', 64), repeat('a', 64));
insert into aurelia.audit_log(seq, actor_role, actor_id, action, target, result, request_id, prev_hash, hash)
  values (2, 'clinician_reviewer', 'staff_1', 'review.resolve', 'rev_aaaaaaaa', 'ok', 'req_2', repeat('a', 64), repeat('b', 64));
select t.expect_error('audit: wrong prev_hash', $q$insert into aurelia.audit_log(seq, actor_role, actor_id, action, target, result, request_id, prev_hash, hash) values (3, 'r', 's', 'a', 't', 'ok', 'q', repeat('0', 64), repeat('c', 64))$q$, array['P0001']);
select t.expect_error('audit: skipped seq', $q$insert into aurelia.audit_log(seq, actor_role, actor_id, action, target, result, request_id, prev_hash, hash) values (5, 'r', 's', 'a', 't', 'ok', 'q', repeat('b', 64), repeat('c', 64))$q$, array['P0001']);
select t.expect_error('audit: a sentence in a field', $q$insert into aurelia.audit_log(seq, actor_role, actor_id, action, target, result, request_id, prev_hash, hash) values (3, 'r', 's', 'read the message I feel awful', 't', 'ok', 'q', repeat('b', 64), repeat('c', 64))$q$, array['23514']);
select t.expect_error('audit: update by reviewer', $q$update aurelia.audit_log set result = 'denied'$q$);
reset role;
-- Even the superuser's UPDATE, DELETE and TRUNCATE are refused by the trigger.
select t.expect_error('audit: update (trigger)', $q$update aurelia.audit_log set result = 'denied' where seq = 1$q$);
select t.expect_error('audit: delete (trigger)', $q$delete from aurelia.audit_log where seq = 1$q$);
select t.expect_error('audit: truncate (trigger)', 'truncate aurelia.audit_log');
select t.expect_count('audit: both entries intact', 'select count(*) from aurelia.audit_log', 2);

-- ------------------------------------------------------------ retention job, then verify
set role aurelia_job;
select * from aurelia.run_retention();
select t.expect_count('retention: no violations left', 'select count(*) from aurelia.retention_violations', 0);
select t.expect_count('retention: 100-day message text redacted', $q$select count(*) from aurelia.messages where id = 'msg_a1' and text is null and redaction = 'redacted_retention'$q$, 1);
select t.expect_count('retention: 190-day message deleted', $q$select count(*) from aurelia.messages where id = 'msg_a2'$q$, 0);
select t.expect_count('retention: fresh message kept', $q$select count(*) from aurelia.messages where id = 'msg_a3' and text is not null$q$, 1);
select t.expect_count('retention: 40-day safety text redacted', $q$select count(*) from aurelia.safety_events where id = 'sev_a1' and text is null$q$, 1);
select t.expect_count('retention: 401-day ai_call deleted', $q$select count(*) from aurelia.ai_calls where id = 'aic_a1'$q$, 0);
select t.expect_count('deletion: no message names the deleted user', $q$select count(*) from aurelia.messages where user_id = 'usr_cccccccccccc'$q$, 0);
select t.expect_count('deletion: safety event anonymised', $q$select count(*) from aurelia.safety_events where id = 'sev_c1' and user_id is null$q$, 1);
select t.expect_count('deletion: user is a tombstone', $q$select count(*) from aurelia.users where id = 'usr_cccccccccccc' and status = 'tombstone' and health_notes_enc is null$q$, 1);
select t.expect_count('deletion: request marked done', $q$select count(*) from aurelia.deletion_requests where id = 'del_cccccccc' and status = 'done'$q$, 1);
select t.expect_error('job cannot write the audit chain out of order', $q$insert into aurelia.audit_log(seq, actor_role, actor_id, action, target, result, request_id, prev_hash, hash) values (9, 'job', 'cron', 'retention.run', 'all', 'ok', 'q', repeat('b', 64), repeat('d', 64))$q$, array['P0001']);
reset role;

select 'ALL RLS AND POLICY CHECKS PASSED' as result;
