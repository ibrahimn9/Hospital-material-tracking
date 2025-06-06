# Security policy

MatGuard holds the inventory of a health facility and the accounts of its
staff. Problems that could expose them are taken seriously.

## Supported versions

Fixes go into the latest release. Update to it before reporting, in case
the problem is already solved.

| Version        | Supported |
| -------------- | --------- |
| Latest `0.x`   | Yes       |
| Older releases | No        |

## Reporting a vulnerability

Do not open a public issue, pull request or discussion for it.

Report it privately through GitHub: on the repository, open the
**Security** tab and choose **Report a vulnerability**. Say:

- what an attacker can do, and with which role, if any;
- the steps to reproduce it, with the requests or screens involved;
- the version or commit you tested.

You can expect an answer within a week. Once the problem is confirmed, a fix
is prepared in a private fork and released, then the advisory is published,
crediting you unless you would rather not be named.

## Scope

In scope: the API, the web app, and the Docker and nginx setup of this
repository.

Out of scope: servers someone else runs with this code, attacks that need
physical access or a stolen administrator account, denial of service by
volume, and reports from automated scanners with no demonstrated impact.

## For those running it

- Set long random values for `JWT_SECRET_KEY` and the database passwords
  (`openssl rand -hex 32`), and never reuse the ones of the examples.
- Serve the application over HTTPS only: the session cookie is marked
  `Secure` in production.
- Change the demo passwords, or do not seed the demo accounts at all, on a
  real server.
- Keep the dumps of `scripts/db-backup.sh` as private as the database
  itself: they contain the password hashes of every account.
