#!/usr/bin/env bash
# Dumps the database of the production stack to backups/, compressed, and
# removes the dumps older than KEEP_DAYS (14 by default).
#   scripts/db-backup.sh
#   0 2 * * * cd /srv/matguard && scripts/db-backup.sh >> backups/backup.log 2>&1
# COMPOSE_FILE and BACKUP_DIR change where the stack and the dumps are.
set -euo pipefail

COMPOSE_FILE=${COMPOSE_FILE:-docker-compose.prod.yml}
BACKUP_DIR=${BACKUP_DIR:-backups}
KEEP_DAYS=${KEEP_DAYS:-14}

mkdir -p "$BACKUP_DIR"
file="$BACKUP_DIR/matguard-$(date +%Y%m%d-%H%M%S).sql.gz"
trap 'rm -f "$file.part"' EXIT

# The password stays inside the container: MYSQL_PWD rather than the command line.
# --single-transaction: a consistent dump without locking the tables (InnoDB).
docker compose -f "$COMPOSE_FILE" exec -T db sh -c \
  'MYSQL_PWD="$MYSQL_PASSWORD" exec mysqldump -u"$MYSQL_USER" --single-transaction --no-tablespaces --routines --triggers "$MYSQL_DATABASE"' \
  | gzip > "$file.part"
# A dump cut short never takes the name of a good one.
mv "$file.part" "$file"
echo "$(date '+%F %T') saved $file ($(du -h "$file" | cut -f1))"

find "$BACKUP_DIR" -name 'matguard-*.sql.gz' -mtime +"$KEEP_DAYS" -print -delete
