#!/usr/bin/env bash
# npm run mb:db-test — apply db/schema.sql and db/security.sql to a THROWAWAY Postgres cluster and run
# db/tests/rls.sql. Nothing touches a real database: the cluster lives in a temp folder, listens only on
# a Unix socket there, and is deleted at the end.
#
# Needs the Postgres 16 server binaries (initdb, pg_ctl). Without them it prints how to install them and
# exits 0 with "skipped", so CI on a machine without Postgres does not fail for that reason alone.
set -euo pipefail

HERE="$(cd "$(dirname "$0")/.." && pwd)"
BIN="${PG_BIN:-}"
if [ -z "$BIN" ]; then
  for d in /usr/lib/postgresql/17/bin /usr/lib/postgresql/16/bin /usr/local/opt/postgresql@16/bin /opt/homebrew/opt/postgresql@16/bin; do
    if [ -x "$d/initdb" ]; then BIN="$d"; break; fi
  done
fi
if [ -z "$BIN" ] && command -v initdb >/dev/null 2>&1; then BIN="$(dirname "$(command -v initdb)")"; fi
if [ -z "$BIN" ]; then
  echo "mb:db-test skipped: no Postgres server binaries found (install postgresql-16, or set PG_BIN)."
  exit 0
fi

RUN=()
if [ "$(id -u)" = "0" ]; then
  # initdb refuses to run as root; use the postgres system user when there is one.
  if id postgres >/dev/null 2>&1; then RUN=(runuser -u postgres --); else echo "mb:db-test: running as root and no postgres user"; exit 1; fi
fi

DIR="$(mktemp -d /tmp/aurelia-pg-XXXXXX)"
chmod 777 "$DIR"
cleanup() { "${RUN[@]}" "$BIN/pg_ctl" -D "$DIR/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DIR"; }
trap cleanup EXIT

"${RUN[@]}" "$BIN/initdb" -D "$DIR/data" -U postgres --auth=trust --no-instructions >/dev/null
"${RUN[@]}" "$BIN/pg_ctl" -D "$DIR/data" -o "-k $DIR -c listen_addresses='' -p 54329" -l "$DIR/log" -w start >/dev/null

PSQL=("${RUN[@]}" psql -X -q -v ON_ERROR_STOP=1 -h "$DIR" -p 54329)
"${PSQL[@]}" -U postgres -d postgres -c "create role aurelia_owner login createrole nosuperuser nobypassrls"
"${PSQL[@]}" -U postgres -d postgres -c "create database aurelia owner aurelia_owner"
echo "· schema.sql as the (non-superuser) owner"
"${PSQL[@]}" -U aurelia_owner -d aurelia -f "$HERE/db/schema.sql" >/dev/null
echo "· security.sql as the owner"
"${PSQL[@]}" -U aurelia_owner -d aurelia -f "$HERE/db/security.sql" >/dev/null
echo "· security.sql again (idempotent)"
"${PSQL[@]}" -U aurelia_owner -d aurelia -f "$HERE/db/security.sql" >/dev/null
echo "· tests/rls.sql"
"${PSQL[@]}" -U postgres -d aurelia -t -f "$HERE/db/tests/rls.sql" | grep -v '^\s*$' | tail -n 3

# The Postgres store (src/store/postgres.ts) against this same throwaway database: the store contract, what
# row-level security lets the API see, and one conversation compared with the in-memory store.
if command -v node >/dev/null 2>&1 && [ -d "$HERE/../node_modules/pg" ]; then
  # A second, empty database: the row-level-security tests above leave their own rows behind.
  "${PSQL[@]}" -U postgres -d postgres -c "create database aurelia_store owner aurelia_owner"
  "${PSQL[@]}" -U aurelia_owner -d aurelia_store -f "$HERE/db/schema.sql" >/dev/null
  "${PSQL[@]}" -U aurelia_owner -d aurelia_store -f "$HERE/db/security.sql" >/dev/null
  "${PSQL[@]}" -U postgres -d aurelia_store -c "create role aurelia_api login noinherit nobypassrls in role aurelia_app, aurelia_job, aurelia_admin, aurelia_reviewer"
  "${PSQL[@]}" -U postgres -d aurelia_store -c "insert into aurelia.consent_texts(kind, version, body, published_at) select k, k || '@2026-12-23', 'test wording', now() from unnest(array['terms','health_data','ai_processing','analytics','research']) k"
  echo "· the Postgres store"
  (cd "$HERE/.." && PGHOST="$DIR" PGPORT=54329 PGUSER=aurelia_api PGDATABASE=aurelia_store node --import ./mini-backend/scripts/register.mjs mini-backend/scripts/store-check.ts)
else
  echo "· the Postgres store: skipped (node or the pg driver is not installed)"
fi
