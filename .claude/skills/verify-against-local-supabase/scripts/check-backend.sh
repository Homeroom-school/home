#!/usr/bin/env bash
# Fails unless `npm run dev` in this checkout would talk to local Supabase.
# Run from the project root. Prints no keys.
# --backend-only skips the .env.development.local check, for tests that pass
# their own settings.
set -euo pipefail
trap 'echo "FAIL: unexpected error on line $LINENO of $0" >&2' ERR

cli=(npx --yes supabase@3.6.0)
expected_url="http://127.0.0.1:54321"
fail() { echo "FAIL: $1" >&2; exit 1; }

docker info >/dev/null 2>&1 || fail "Docker is not responding. Start OrbStack: orbctl start"

status=$("${cli[@]}" status -o env 2>/dev/null) || fail "Local Supabase is not running. Run: ${cli[*]} start --network-id home-local"
grep -qx "API_URL=\"$expected_url\"" <<<"$status" || fail "Local Supabase API is not at $expected_url"
echo "ok: local Supabase API at $expected_url"

# Compare files with the database directly. `supabase migration list` prints
# JSON when it detects an AI agent and a table in a normal terminal, so its
# output is not safe to parse.
files=$(ls supabase/migrations/*.sql | xargs -n1 basename | sed -E 's/_.*//' | sort)
applied=$(docker exec supabase_db_home psql -U postgres -tAc \
  "select version from supabase_migrations.schema_migrations order by 1" 2>/dev/null) \
  || fail "Could not read migration history from the supabase_db_home container"
[[ $files == "$applied" ]] || fail "Migration files and database differ. Run: ${cli[*]} migration up
  files:    $(echo $files)
  database: $(echo $applied)"
echo "ok: $(wc -l <<<"$files" | tr -d ' ') migrations applied, local matches database: $(echo $files | tr ' ' ',')"

[[ ${1:-} == --backend-only ]] && exit 0

env_file=".env.development.local"
[[ -f $env_file ]] || fail "$env_file is missing in $(pwd). npm run dev here runs in DEMO mode. Copy it from your main checkout or follow README first-time setup step 3."
grep -qE "^VITE_SUPABASE_URL=\"?$expected_url\"?$" "$env_file" || fail "VITE_SUPABASE_URL in $env_file is not $expected_url"
grep -qE '^VITE_SUPABASE_ANON_KEY=.+' "$env_file" || fail "VITE_SUPABASE_ANON_KEY in $env_file is empty, so the app runs in DEMO mode"
for f in .env .env.local; do
  [[ -f $f ]] && grep -q '^VITE_SUPABASE_' "$f" && echo "warn: $f also sets VITE_SUPABASE_* and may override or leak into demo mode"
done
echo "ok: $env_file points the app at local Supabase (npm run dev, not npm run preview)"
