# Contributing to MatGuard

Thank you for taking the time to help. This guide covers setting up the
project, the checks a change has to pass and how to propose it.

## Setting up

You need Node 20 (see `.nvmrc`), npm 10 and either Docker or a MySQL 8
server.

### With Docker

```sh
docker compose up --build
```

This starts MySQL, the API on http://localhost:3000 and the web app on
http://localhost:5173, migrated and seeded with demo data: `admin` /
`Admin12345`, `technicien` and `utilisateur` / `Demo12345`.

### Without Docker

```sh
npm ci
cp backend/.env.example backend/.env     # then fill in DB_* and JWT_SECRET_KEY
cp frontend/.env.example frontend/.env
npm run db:migrate
SEED_ADMIN_PASSWORD=Admin12345 npm run db:seed -- --demo
npm run dev
```

`npm run dev` starts the API and the web app together and restarts the API
when its files change.

## Project layout

| Folder      | What it holds                                                |
| ----------- | ------------------------------------------------------------ |
| `backend/`  | Express API on MySQL through Sequelize, with its jest tests  |
| `frontend/` | React web app (Vite, Tailwind, TanStack Query), vitest tests |
| `e2e/`      | Browser journeys with Playwright                             |
| `docs/`     | Guides for running the application                           |
| `scripts/`  | Database backup and restore for servers                      |

## Checks

`npm ci` installs two git hooks with husky. Before each commit, the staged
files are formatted with Prettier and linted with ESLint; the commit message
is then checked against the rules below. A hook that fails stops the commit
and says why.

CI runs these on every push and pull request; run them before you push:

```sh
npm run lint
npm run typecheck
npm run format:check            # npm run format fixes it
npm test                        # API tests, needs MySQL (below)
npm test -w frontend            # web tests
npm run build
```

The API tests drop and recreate the database named in `TEST_DB_NAME`
(`matguard_test` by default) on every run, so the account in `DB_USER` must
be allowed to create databases. The name has to end in `_test`: the tests
refuse to touch any other.

Coverage has a floor on both sides (`npm run test:coverage -w backend` and
`-w frontend`). A change that adds code adds the tests that go with it.

### Browser journeys

```sh
npx playwright install chromium
npm run test:e2e
```

They start the API and a build of the web app on a database migrated and
seeded with `--demo`. To run them against servers you already have, set
`E2E_BASE_URL`, for example `E2E_BASE_URL=http://localhost:5173`.

## Making a change

- Keep each change to one purpose. A fix and a refactoring are two pull
  requests.
- Follow the code around you. Prettier and ESLint settle the style.
- The interface is in French; the code, comments and commit messages are in
  English.
- A new setting goes in `backend/.env.example` or `frontend/.env.example`
  with a line saying what it does.
- A change to the database is a new migration in `backend/db/migrations/`,
  never an edit to an applied one.

### Commit messages

- The subject is one imperative sentence, 72 characters at most, with no
  trailing period: `Refuse a second open request on the same item`.
- No prefix such as `feat:` or `fix(api):`.
- A body, after a blank line, when the reason is not obvious from the
  subject.

### Pull requests

Open the pull request against `master` and fill in its template. It is
ready for review when:

- the checks pass;
- new behaviour has tests, and fixed bugs have a test that failed before;
- screenshots show what changed on screen, if anything did;
- the guides in `docs/` and the README still say what is true.

## Reporting a problem

Bugs and ideas go in the issues, through the templates. A security problem
does not: follow [SECURITY.md](SECURITY.md).

Everyone taking part is expected to follow the
[code of conduct](CODE_OF_CONDUCT.md).
