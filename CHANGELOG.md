# Changelog

All notable changes to MatGuard are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[semantic versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

The prototype, reworked into an application that can be maintained,
tested and deployed.

### Added

- Repair requests with a life cycle: waiting, taken by a technician, closed
  with a report or refused with a reason. Authors can withdraw a request
  while it waits.
- A page for each piece of equipment, with its location, the person in
  charge and its repair history.
- Inventory search, filters and pages kept in the address, with exports to
  CSV and PDF.
- A dashboard drawn from the API: equipment by state, type and structure,
  requests by status and by month.
- A profile page to change one's name and password; changing the password
  ends the other sessions.
- Database migrations (`npm run db:migrate`) and a seed script that creates
  the first administrator, with an optional demo facility (`--demo`).
- Docker images for the API and the web app, a development stack and a
  production stack behind nginx.
- A health endpoint, JSON logs with a request id, and a graceful shutdown.
- Database backup and restore scripts, and guides to run a server.
- Guides for administrators, technicians and staff, with screenshots, and
  an architecture document with diagrams.
- Tests: API integration and unit tests on jest, web tests on vitest,
  browser journeys on Playwright, with coverage floors, all run in CI.
- A release workflow that publishes images when a version is tagged.
- An OpenAPI document of every route, served with Swagger UI at
  `/api/docs`.
- A contributing guide, a security policy, a code of conduct, and issue and
  pull request templates.

### Changed

- Sessions live in an httpOnly, SameSite cookie that expires after
  `SESSION_HOURS`, and the web app restores them from `GET /auth/me`.
- Every route checks the account type, and staff only see their own
  requests and reports.
- The API validates every input and answers with consistent errors: 4xx
  for what the client can fix, and no internal details in 500s.
- The equipment and accounts are served at `/api/v1/materials` and
  `/api/v1/comptes`.
- The web app caches its data with TanStack Query, validates its forms
  against the API rules and reports outcomes in toasts.
- Pages are usable from the keyboard and with a screen reader: labelled
  fields and forms, a skip link, focus management, and a drawer menu on
  phones.
- Both apps are npm workspaces with exact dependency versions, formatted
  with Prettier and linted with ESLint, with JSDoc types checked by
  TypeScript.

### Removed

- Unused dependencies and leftovers: mailer, upload, session and CSV
  middleware, FFmpeg, Google APIs, EJS views and the permission model.
- `POST /auth/verifytoken` and `/auth/create-user`, replaced by
  `GET /auth/me` and `POST /api/v1/comptes`.

### Fixed

- An invalid session token no longer crashes the API.
- Clearing an optional field, such as a description, is no longer refused.
- Dates without a time show on the day they name, whatever the time zone.
- `npm run db:seed -- --demo` from the root now reaches the seed script.

### Security

- Passwords are hashed in one model hook and never sent back. They need 8
  characters with letters and digits.
- The session token is out of reach of page scripts.
- Security headers with helmet, a limit on sign-in attempts per IP address,
  and protection against repeated query parameters.

## [0.1.0] - 2024-09-19

The first prototype: places, equipment, accounts, repair requests and
reports, with an Express API on MySQL and a React web app.

[Unreleased]: https://github.com/ibrahimn9/Hospital-material-tracking/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/ibrahimn9/Hospital-material-tracking/releases/tag/v0.1.0
