#!/usr/bin/env bash
# Backs up the database (content, requests, team list, change log) and the uploaded images.
# Usage:  SUPABASE_DB_URL='postgresql://...' tools/backup.sh [output folder]
# The output holds client contact details: keep it private and never inside this repository.
# Needs pg_dump 17 or newer. Restore test: see SETUP.md.
set -euo pipefail
: "${SUPABASE_DB_URL:?Set SUPABASE_DB_URL (Supabase > Connect > Session pooler)}"
umask 077
out="${1:-$HOME/alphamark-backups}/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$out"
pg_dump "$SUPABASE_DB_URL" --format=custom --no-owner --no-privileges --schema=public --schema=private --file="$out/database.dump"
pg_restore --list "$out/database.dump" >/dev/null
psql "$SUPABASE_DB_URL" -Atc "select name from storage.objects where bucket_id='media'" > "$out/images.txt"
base=$(grep -o "https://[a-z0-9]*\.supabase\.co" "$(dirname "$0")/../config.js" | head -1)
while IFS= read -r f; do
  [[ -z "$f" || "$f" == *..* || "$f" == /* ]] && continue
  mkdir -p "$out/media/$(dirname "$f")"
  curl -fsS "$base/storage/v1/object/public/media/$f" -o "$out/media/$f"
done < "$out/images.txt"
echo "Backup saved: $out"
