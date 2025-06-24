# Architecture

How MatGuard is put together: the parts that run, the data they keep, the
life of a repair request and who may do what.

## System

```mermaid
flowchart LR
  browser["Browser<br/>React web app"]
  subgraph server["Server (docker-compose.prod.yml)"]
    nginx["nginx<br/>static files of the web app<br/>proxy of /api"]
    api["API<br/>Node 20, Express"]
    db[("MySQL 8")]
  end
  browser -- "HTTPS: pages and assets" --> nginx
  browser -- "HTTPS: /api/v1, session cookie" --> nginx
  nginx -- "/api/*" --> api
  api -- "Sequelize" --> db
```

- **Web app** (`frontend/`). A single-page app built by Vite. React Router
  gives each role its area (`/admin`, `/technicien`, `/utilisateur`);
  TanStack Query fetches and caches the data; forms are checked with
  React Hook Form and zod against the same rules as the API.
- **API** (`backend/`). Express under `/api/v1`, in layers:
  `routes/` (paths, session and role checks), `validators/`
  (express-validator), `controllers/` (the work), `models/` (Sequelize).
  Errors all go through `middlewares/errorMiddleware.js`, which turns them
  into a status and a French message. The reference is served at
  `/api/docs`.
- **Database**. MySQL 8, its schema built by the migrations of
  `backend/db/migrations/`, applied when the API starts.
- **nginx** serves the built web app and passes `/api/` to the API, so both
  share one origin in production.

### A request through the API

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as API
  participant D as MySQL
  B->>A: POST /api/v1/demandes/12/close (cookie jwt)
  A->>A: logger: request id, JSON log line
  A->>A: helmet, CORS, JSON body, hpp
  A->>D: protect: the account and its session counter
  A->>A: restrictTo("admin", "technicien")
  A->>A: validator: id and report text
  A->>D: controller: transaction, row lock, status change, report
  A-->>B: 200 the request and its report
```

### Sessions

Signing in sets a JWT in an httpOnly, SameSite cookie; page scripts never
see it. The token carries the account id and its session counter
(`tokenVersion`). `protect` checks the signature and that the counter still
matches the account: changing a password raises the counter, which ends
every other session at once. Sign-in attempts are limited per IP address.

## Data

```mermaid
erDiagram
  structures ||--o{ services : has
  services ||--o{ bureaux : has
  bureaux ||--o{ salles : has
  salles ||--o{ materials : holds
  states ||--o{ materials : "describes"
  types ||--o{ comptes : "gives the role of"
  personnes |o--o| comptes : "is held by"
  comptes ||--o{ materials : "is in charge of"
  comptes ||--o{ demandes : files
  comptes |o--o{ demandes : "handles (assignedTo)"
  materials |o--o{ demandes : "is the subject of"
  demandes ||--o| rapports : "is closed by"
  comptes ||--o{ rapports : writes

  structures {
    int structureID PK
    string structureName
  }
  services {
    int servID PK
    string serviceName
    int structureID FK
  }
  bureaux {
    int bureauID PK
    string bureauName
    int servID FK
  }
  salles {
    int salleID PK
    string salleName
    int bureauID FK
  }
  states {
    int stateID PK
    string stateName "actif, endommagé, maintenance"
  }
  materials {
    int materialID PK
    string materialName
    string model
    string type "Ordinateur, Imprimante, Autre"
    string desc
    int stateID FK
    int salleID FK
    int respID FK
  }
  types {
    int typeID PK
    string TypeName "admin, technicien, utilisateur"
  }
  personnes {
    int persID PK
    string nom
    string prenom
    date date_naissance
  }
  comptes {
    int userId PK
    string username UK
    string password "bcrypt hash"
    int typeID FK
    int persID FK
    int tokenVersion
  }
  demandes {
    int id PK
    int idCompte FK
    int materialID FK
    int assignedTo FK
    string type
    string desc
    string status
    string remarque
    datetime date
    datetime takenAt
    datetime closedAt
  }
  rapports {
    int id PK
    int idDemande FK
    int idCompte FK
    text context
    datetime date
  }
```

- The facility is a tree: a structure has services, a service offices, an
  office rooms. A name is unique among its siblings.
- A piece of equipment sits in one room, has one state and one account in
  charge of it.
- A request may name a piece of equipment, or only its type when the item
  is not in the inventory. A request has at most one report.
- Deleting a place, an account or an item that others still point at is
  refused with 409.

## The life of a repair request

```mermaid
stateDiagram-v2
  [*] --> en_attente: staff files it
  en_attente --> en_cours: take (a technician, or an administrator assigns one)
  en_attente --> rejetee: reject, with a reason
  en_cours --> rejetee: reject, with a reason
  en_cours --> terminee: close, with a report
  en_attente --> [*]: its author withdraws it
  terminee --> [*]
  rejetee --> [*]
```

The rules live in `backend/utils/requestWorkflow.js`. Each step runs in a
transaction that locks the row, so two technicians acting at once cannot
both move the same request; the second gets a 409. Once a request is taken,
only its technician or an administrator can reject or close it.

## Who may do what

| Action                                  | Administrator | Technician                | Staff                             |
| --------------------------------------- | ------------- | ------------------------- | --------------------------------- |
| Read the places of the facility         | Yes           | Yes                       | Yes                               |
| Add, change or delete a place           | Yes           | No                        | No                                |
| Read the equipment                      | Yes           | Yes                       | Yes                               |
| Add, change or delete equipment         | Yes           | No                        | No                                |
| Export the inventory, read item history | Yes           | Yes                       | No                                |
| File a repair request                   | Yes           | Yes                       | Yes                               |
| Read requests and reports               | All           | All                       | Their own                         |
| Withdraw a request                      | Any, anytime  | Their own, while it waits | Their own, while it waits         |
| Take, reject or close a request         | Yes           | Yes                       | No                                |
| Manage accounts                         | Yes           | No                        | No                                |
| Read the dashboard                      | All figures   | All figures               | Equipment, and their own requests |
| Change their own name and password      | Yes           | Yes                       | Yes                               |

The API enforces each line (`restrictTo` in the routes, and checks in the
controllers for ownership). The web app only hides what an account may not
do; it is never the guard.
