# Deployment

Putting MatGuard on a server with Docker, and every setting it reads. For
backups, updates and releases once it runs, see
[operations.md](operations.md).

## What you need

- A Linux server with Docker Engine 24 or later and the Compose plugin
  (`docker compose version`).
- 1 GB of memory and a few gigabytes of disk for MySQL and the images.
- A domain name and a TLS certificate, through a reverse proxy in front of
  the stack (below). The session cookie is marked `Secure` in production:
  over plain HTTP, browsers drop it and nobody can sign in.

## The stack

`docker-compose.prod.yml` runs three containers:

| Service | Image                         | Role                                              |
| ------- | ----------------------------- | ------------------------------------------------- |
| `web`   | `frontend/Dockerfile`, nginx  | Serves the web app, passes `/api/` to the API     |
| `api`   | `backend/Dockerfile`, Node 20 | Applies pending migrations, then serves `/api/v1` |
| `db`    | `mysql:8.0`                   | The data, in the `db-data` volume                 |

Only `web` publishes a port (`HTTP_PORT`, 8080 by default). The API and the
database are reachable from inside the stack only. The API runs as an
unprivileged user and reports its health to Docker through
`/api/v1/health`.

## First installation

1. Get the code, at a release tag:

   ```sh
   git clone https://github.com/ibrahimn9/Hospital-material-tracking.git /srv/matguard
   cd /srv/matguard
   git checkout v0.2.0
   ```

2. Write the settings. Generate each secret with `openssl rand -hex 32`:

   ```sh
   cp .env.prod.example .env
   chmod 600 .env
   ```

   Fill in `DB_ROOT_PASSWORD`, `DB_PASSWORD` and `JWT_SECRET_KEY`, and set
   `PUBLIC_URL` to the address users type, such as
   `https://matguard.example.org`.

3. Build and start:

   ```sh
   docker compose -f docker-compose.prod.yml up -d --build
   docker compose -f docker-compose.prod.yml ps
   ```

   Wait until `api` shows `healthy`.

4. Create the first administrator. Without `SEED_ADMIN_PASSWORD`, a
   password is generated and printed once: note it.

   ```sh
   docker compose -f docker-compose.prod.yml run --rm api node scripts/seed.js
   ```

   Do not pass `--demo` on a real server: it adds demo accounts with known
   passwords.

5. Sign in at `PUBLIC_URL`, open the profile from the top bar and change
   the password. Then describe the facility (structures, services, offices,
   rooms), create the accounts and add the equipment.

6. Schedule the backups as described in
   [operations.md](operations.md#every-night).

## HTTPS in front

The stack listens in plain HTTP on `HTTP_PORT`. Put a reverse proxy that
holds the certificate in front of it, on the same server or a load
balancer. With [Caddy](https://caddyserver.com), which obtains and renews
certificates by itself, the whole configuration is:

```caddyfile
matguard.example.org {
    reverse_proxy 127.0.0.1:8080
}
```

Then:

- set `PUBLIC_URL` to the `https://` address, so that the API accepts calls
  from it;
- the API trusts one proxy (`TRUST_PROXY: 1`, the nginx of the stack). With
  a second proxy in front, raise it to 2 in `docker-compose.prod.yml`, or
  the limit on sign-in attempts counts every user as the same address.

## Checking it runs

```sh
curl -fsS https://matguard.example.org/api/v1/health
docker compose -f docker-compose.prod.yml logs -f api
```

The health check answers `{"status":"ok","database":"up",…}`. The API logs
one JSON line per request, with the request id that it also returns in the
`X-Request-Id` header: quote it when reporting a problem.

## Configuration reference

### The stack: `.env` next to `docker-compose.prod.yml`

| Variable           | Required | Default                 | Meaning                                              |
| ------------------ | -------- | ----------------------- | ---------------------------------------------------- |
| `DB_ROOT_PASSWORD` | Yes      |                         | Password of the MySQL root account                   |
| `DB_PASSWORD`      | Yes      |                         | Password of the `matguard` account the API uses      |
| `JWT_SECRET_KEY`   | Yes      |                         | Signs the session tokens, 32 characters or more      |
| `PUBLIC_URL`       | Yes      | `http://localhost:8080` | Address of the app as users type it, allowed by CORS |
| `HTTP_PORT`        | No       | `8080`                  | Host port nginx listens on                           |
| `SESSION_HOURS`    | No       | `24`                    | Hours before a session expires                       |
| `LOG_LEVEL`        | No       | `info`                  | `fatal`, `error`, `warn`, `info`, `debug` or `trace` |

### The API: environment of the `api` container, or `backend/.env`

The compose file sets these from the table above; outside Docker, set them
in `backend/.env` (see `backend/.env.example`).

| Variable              | Default                 | Meaning                                                          |
| --------------------- | ----------------------- | ---------------------------------------------------------------- |
| `NODE_ENV`            | `development`           | `production` in the image: secure cookie, no stack in errors     |
| `PORT`                | `3000`                  | Port the API listens on                                          |
| `DB_HOST`             |                         | MySQL host (required)                                            |
| `DB_PORT`             | `3306`                  | MySQL port                                                       |
| `DB_NAME`             |                         | Database (required)                                              |
| `DB_USER`             |                         | MySQL account (required)                                         |
| `DB_PASSWORD`         |                         | Its password                                                     |
| `DB_CONNECT_ATTEMPTS` | `10`                    | Tries to reach the database at start, with growing delays        |
| `JWT_SECRET_KEY`      |                         | Signs the session tokens (required; 32 characters in production) |
| `SESSION_HOURS`       | `24`                    | Lifetime of a session                                            |
| `CORS_ORIGINS`        | `http://localhost:5173` | Comma-separated origins allowed to call the API with the cookie  |
| `TRUST_PROXY`         | `0`                     | Proxies in front of the API, for the client address              |
| `LOGIN_ATTEMPTS`      | `10`                    | Sign-in attempts per IP address in 15 minutes                    |
| `LOG_LEVEL`           | `info`                  | Log level; `silent` in the tests                                 |
| `TEST_DB_NAME`        | `matguard_test`         | Database the tests drop and recreate; must end in `_test`        |
| `SEED_ADMIN_USERNAME` | `admin`                 | Username of the first administrator                              |
| `SEED_ADMIN_PASSWORD` | generated               | Its password; printed once when generated                        |
| `SEED_ADMIN_NOM`      | `Administrateur`        | Its last name                                                    |
| `SEED_ADMIN_PRENOM`   | `Principal`             | Its first name                                                   |
| `SEED_DEMO_PASSWORD`  | `Demo12345`             | Password of the demo accounts of `--demo`                        |

The API refuses to start, with a message naming them, when a required
setting is missing.

### The web app: build arguments, or `frontend/.env`

Read when the web app is built, not when it runs.

| Variable         | Default in the image | Meaning                                                         |
| ---------------- | -------------------- | --------------------------------------------------------------- |
| `VITE_API_URL`   | empty                | Address of the API without `/api/v1`; empty for the same origin |
| `VITE_BASE_PATH` | `/`                  | Path the app is served under, such as `/matguard/`              |
