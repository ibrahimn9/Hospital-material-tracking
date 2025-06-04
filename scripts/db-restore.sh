#!/usr/bin/env bash
# Puts a dump of scripts/db-backup.sh back into the database of the
# production stack, replacing its tables. The API is stopped meanwhile.
#   scripts/db-restore.sh backups/matguard-20250601-020000.sql.gz
# COMPOSE_FILE changes where the stack is.
set -euo pipefail

COMPOSE_FILE=${COMPOSE_FILE:-docker-compose.prod.yml}
dump=${1:-}

if [ -z "$dump" ] || [ ! -f "$dump" ]; then
  echo "usage: $0 backups/matguard-YYYYmmdd-HHMMSS.sql.gz" >&2
  exit 1
fi
# A damaged archive is refused before anything is touched.
gzip -t "$dump"

read -r -p "Replace the database with $dump? Type yes to go on: " answer
[ "$answer" = yes ] || { echo "Nothing changed."; exit 1; }

compose() { docker compose -f "$COMPOSE_FILE" "$@"; }

compose stop api
# Start the API again however the restore ends.
trap 'compose start api' EXIT
gunzip -c "$dump" | compose exec -T db sh -c \
  'MYSQL_PWD="$MYSQL_PASSWORD" exec mysql -u"$MYSQL_USER" "$MYSQL_DATABASE"'
echo "Restored $dump"
