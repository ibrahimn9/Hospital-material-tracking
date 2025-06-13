# Operations

Day-to-day care of a MatGuard server that runs `docker-compose.prod.yml`.
Commands are run from the folder of the compose file.

## Backups

Everything the application knows is in its MySQL database: the facility,
the equipment, the accounts, the requests and their reports. The containers
themselves hold nothing worth saving.

### Taking a dump

```sh
scripts/db-backup.sh
```

The script writes `backups/matguard-YYYYmmdd-HHMMSS.sql.gz` and deletes the
dumps older than 14 days. A dump is consistent without stopping the
application (`mysqldump --single-transaction` on InnoDB tables), so it can
run at any hour.

| Variable       | Default                   | Meaning                       |
| -------------- | ------------------------- | ----------------------------- |
| `BACKUP_DIR`   | `backups`                 | Where the dumps are written   |
| `KEEP_DAYS`    | `14`                      | Age after which a dump is cut |
| `COMPOSE_FILE` | `docker-compose.prod.yml` | The stack to dump             |

### Every night

Add a line to the crontab of the account that runs Docker (`crontab -e`),
with the folder of the deployment:

```cron
0 2 * * * cd /srv/matguard && scripts/db-backup.sh >> backups/backup.log 2>&1
```

### Off the server

A dump on the same disk as the database is lost with it. Copy `backups/` to
another machine or to object storage after each run, for example:

```sh
rsync -a backups/ backup-host:/srv/backups/matguard/
```

Keep at least one copy a month for a year: a mistake can go unnoticed for
weeks.

### Restoring

```sh
scripts/db-restore.sh backups/matguard-20250601-020000.sql.gz
```

The script checks that the archive is whole, asks for confirmation, stops
the API, replaces the tables with those of the dump and starts the API
again.

Try a restore on a spare machine from time to time. A backup that has never
been restored is a hope, not a backup.

### After a restore

The dump carries the list of migrations applied when it was taken. The API
applies the pending ones each time it starts, so a dump taken before an
update is brought up to date when the script starts the API again. To see
where the database stands:

```sh
docker compose -f docker-compose.prod.yml exec api node scripts/migrate.js status
```

## Releases

Versions follow [semantic versioning](https://semver.org): `0.y.z` while the
application settles, a new `y` for changes that need care when updating (a
setting renamed, a migration that takes time), a new `z` for fixes.

### Cutting a release

From an up-to-date `master` with green checks:

1. In `CHANGELOG.md`, rename `## [Unreleased]` to `## [0.2.0] - <date>`,
   start a new empty `## [Unreleased]` above it, and update the links at
   the bottom. Commit it.
2. Tag that commit and push the tag:

   ```sh
   git tag -a v0.2.0 -m "MatGuard 0.2.0"
   git push origin v0.2.0
   ```

The tag starts the release workflow (`.github/workflows/release.yml`). It
runs every check of CI again, the browser journeys included. Only if they
pass does it publish two images to the GitHub Container Registry, each
tagged `0.2.0`, `0.2` and `latest`:

- `ghcr.io/<owner>/matguard-api`
- `ghcr.io/<owner>/matguard-web`

It then opens a GitHub release for the tag, with the section of the
changelog as its notes. A tag with no section in the changelog fails at
that step.

### Updating a server

Take a dump first, then move to the new version and rebuild:

```sh
scripts/db-backup.sh
git fetch --tags
git checkout v0.2.0
docker compose -f docker-compose.prod.yml up -d --build
```

The API applies the new migrations as it starts. If the update goes wrong,
check out the previous tag, rebuild, and restore the dump taken just before.
