# Hospital material tracking

Inventory of the IT equipment of a public health facility (EPSP): every
computer, printer, screen and server, the room it sits in, its state and the
person responsible for it, with the repair requests of the staff and the
reports of the technicians who handle them.

The platform has three roles:

- **Administrators** describe the facility (structures, services, offices and
  rooms), manage the equipment and the accounts.
- **Technicians** follow the equipment and handle the repair requests, closing
  each one with a report.
- **Staff** see the equipment of their rooms and file repair requests.

It is made of an Express API on MySQL (`backend/`) and a React web app
(`frontend/`). The interface is in French.

## Status

A working prototype, being reworked into a maintainable and deployable
application. Setup instructions follow with that work.

## License

[MIT](LICENSE)
