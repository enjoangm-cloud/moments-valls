#!/usr/bin/env bash
# Prova les migracions i les polítiques RLS en un Postgres local temporal, amb dades fictícies.
# Requisits: PostgreSQL (initdb, pg_ctl, psql). No toca cap projecte de Supabase.
# Ús: PG_BIN=/usr/lib/postgresql/16/bin ./supabase/tests/run-local.sh
# (a Supabase real, les mateixes polítiques es poden provar amb `supabase test db`)
set -euo pipefail
cd "$(dirname "$0")/../.."
PG_BIN="${PG_BIN:-$(dirname "$(command -v initdb || echo /usr/lib/postgresql/16/bin/initdb)")}"
PORT="${PGPORT_TEST:-5544}"
SOCK="$(mktemp -d)"; DATA="$(mktemp -d)"
RUN_AS=()
if [ "$(id -u)" = "0" ]; then # postgres no s'executa com a root
  id pgtest >/dev/null 2>&1 || useradd -m pgtest
  chown pgtest "$SOCK" "$DATA"; RUN_AS=(runuser -u pgtest --)
  chmod 755 "$(dirname "$PG_BIN")" 2>/dev/null || true
fi
cleanup() { "${RUN_AS[@]}" "$PG_BIN/pg_ctl" -D "$DATA" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$SOCK" "$DATA"; }
trap cleanup EXIT
"${RUN_AS[@]}" "$PG_BIN/initdb" -D "$DATA" -A trust -U postgres >/dev/null
"${RUN_AS[@]}" "$PG_BIN/pg_ctl" -D "$DATA" -o "-p $PORT -k $SOCK -c listen_addresses=''" -l "$DATA/log" -w start >/dev/null
P=(psql -h "$SOCK" -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 -q)
"${P[@]}" -f supabase/tests/00_stub_supabase.sql
for f in supabase/migrations/*.sql; do echo "migració: $f"; "${P[@]}" -f "$f"; done
"${P[@]}" -f supabase/tests/01_rls.test.sql 2>&1
# Esborrany del mòdul SEO multi-client (no és a migrations/): s'aplica només en aquest clúster temporal.
echo "esborrany: supabase/drafts/seo_module.sql"; "${P[@]}" -f supabase/drafts/seo_module.sql
"${P[@]}" -f supabase/tests/02_seo_module.test.sql 2>&1
# Catàleg i encàrrecs: la migració ja s'ha aplicat; la prova hi carrega l'esborrany del formulari públic dins d'una transacció.
"${P[@]}" -f supabase/tests/03_orders.test.sql 2>&1
