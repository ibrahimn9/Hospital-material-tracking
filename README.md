# MatGuard

[![CI](https://github.com/ibrahimn9/Hospital-material-tracking/actions/workflows/ci.yml/badge.svg)](https://github.com/ibrahimn9/Hospital-material-tracking/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Node 20](https://img.shields.io/badge/node-20-339933.svg)

Inventory of the IT equipment of a public health facility (EPSP): every
computer, printer, screen and server, the room it sits in, its state and the
person in charge of it, with the repair requests of the staff and the
reports of the technicians who handle them. The interface is in French.

![The administrator's dashboard](docs/images/admin-dashboard.png)

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Quick start](#quick-start)
- [Scripts](#scripts)
- [API](#api)
- [Tests](#tests)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

## Features

**Administrators**

- Describe the facility as structures, services, offices and rooms.
- Keep the inventory: search, filters and pages kept in the address,
  exports to CSV and PDF, and a page per item with its repair history.
- Manage the accounts and their roles.
- Follow everything on a dashboard of the equipment and requests.

**Technicians**

- Take the waiting repair requests, one technician per request.
- Close each one with a report, or refuse it with a reason.

**Staff**

- Report a problem about their equipment, or any other.
- Follow each request, withdraw it while it waits, and download the report
  as a PDF once it is done.

**Underneath**

- Sessions in an httpOnly cookie, roles checked on every route, rate-limited
  sign-in, passwords hashed with bcrypt.
- Every input validated, and errors in French that can be shown as is.
- Usable from the keyboard and with a screen reader, and on phones.

## Screenshots

| The inventory, filtered from the address          | An item and its repair history               |
| ------------------------------------------------- | -------------------------------------------- |
| ![Inventory](docs/images/admin-inventory.png)     | ![An item](docs/images/admin-equipment.png)  |
| **Requests by status, for technicians**           | **Closing a request with its report**        |
| ![Requests](docs/images/technician-requests.png)  | ![Closing](docs/images/technician-close.png) |
| **Filing and following requests**                 | **The rooms of the facility**                |
| ![Staff requests](docs/images/staff-requests.png) | ![Places](docs/images/admin-places.png)      |

## Quick start

With Docker:

```sh
git clone https://github.com/ibrahimn9/Hospital-material-tracking.git
cd Hospital-material-tracking
docker compose up --build
```

Open http://localhost:5173 and sign in with one of the demo accounts:

| Account       | Password     | Role          |
| ------------- | ------------ | ------------- |
| `admin`       | `Admin12345` | Administrator |
| `technicien`  | `Demo12345`  | Technician    |
| `utilisateur` | `Demo12345`  | Staff         |

Without Docker, you need Node 20 and MySQL 8: see
[CONTRIBUTING.md](CONTRIBUTING.md#without-docker).

## Scripts

Run from the root of the repository:

| Command                | What it does                                            |
| ---------------------- | ------------------------------------------------------- |
| `npm run dev`          | API and web app together, reloading on change           |
| `npm run db:migrate`   | Applies the pending migrations (`-- status`, `-- down`) |
| `npm run db:seed`      | Creates the first administrator (`-- --demo` for data)  |
| `npm test`             | API tests, on a MySQL test database                     |
| `npm test -w frontend` | Web tests                                               |
| `npm run test:e2e`     | Browser journeys with Playwright                        |
| `npm run lint`         | ESLint on every workspace                               |
| `npm run typecheck`    | TypeScript checks of the JSDoc types                    |
| `npm run format`       | Prettier                                                |
| `npm run build`        | Production build of the web app                         |

## API

The API is served under `/api/v1`. Its reference, an OpenAPI 3 document, is
browsable with Swagger UI at http://localhost:3000/api/docs once the API
runs, and kept in [backend/docs/openapi.yaml](backend/docs/openapi.yaml). A
test fails if a route is missing from it.

## Tests

- **API**: jest and Supertest against a real MySQL database, migrated
  afresh on each run, with unit tests of the validators and helpers.
- **Web app**: Vitest and Testing Library, on the forms, tables and pages.
- **Browser**: Playwright walks a repair from the room to the report, and
  checks who can open what.

CI runs them all on every push, with coverage floors on both the API and
the web app, along with lint, types, formatting, the build and the Docker
images.

## Deployment

`docker-compose.prod.yml` runs the web app behind nginx, the API and
MySQL. The [deployment guide](docs/deployment.md) covers installation,
HTTPS and every setting; [operations](docs/operations.md) covers backups,
updates and releases. Tagging a version publishes the images to the GitHub
Container Registry.

## Documentation

- [Architecture](docs/architecture.md): the parts, the data model, the
  request workflow and who may do what.
- Guides for [administrators](docs/guides/administrator.md),
  [technicians](docs/guides/technician.md) and
  [staff](docs/guides/staff.md).
- [Deployment](docs/deployment.md) and [operations](docs/operations.md).
- [Changelog](CHANGELOG.md).

## Contributing

Contributions are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains the
setup, the checks and the commit messages. Please follow the
[code of conduct](CODE_OF_CONDUCT.md), and report security problems
privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
