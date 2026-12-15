# IMH-IT E-Service Portal Backend (ITGC-01 / 2569)

Backend REST API built with Express 5, supporting both **SQLite** (via Node 24 built-in `node:sqlite`, ready to open in **DB Browser for SQLite**) and **MariaDB / MySQL 8.0+** (`mysql2/promise`), matching [sql/schema.sql](sql/schema.sql) and [sql/schema.sqlite.sql](sql/schema.sqlite.sql) (17 tables).

## Setup

1. Copy environment config:

   ```bash
   cp .env.example .env
   ```

   - For **SQLite / DB Browser for SQLite**: keep `DB_CLIENT=sqlite` and `DB_SQLITE_PATH=./data/imh_it_portal.sqlite`.
   - For **MariaDB / MySQL 8.0+**: set `DB_CLIENT=mysql` and fill `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`.

2. Initialize schema & seed data, and verify all 17 tables:

   ```bash
   npm run db:init
   npm run db:check
   ```

   When `DB_CLIENT=sqlite`, you can open `backend/data/imh_it_portal.sqlite` directly in **DB Browser for SQLite**.

3. Start server:

   ```bash
   npm run dev
   ```

4. Run automated test suite:
   ```bash
   npm test
   ```

## Production MariaDB Setup (`mysql_native_password`)

When running in production with `DB_CLIENT=mysql`, Node.js `mysql2` requires the MariaDB user account to authenticate via **`mysql_native_password`** (instead of `auth_gssapi` or `unix_socket`, which trigger `ER_NOT_SUPPORTED_AUTH_MODE`).

- **Provision an existing MariaDB server:** edit the password placeholder in `backend/sql/mariadb-auth-setup.sql` and run as root:
  ```bash
  mariadb -u root -p < backend/sql/mariadb-auth-setup.sql
  ```
  Then set `DB_CLIENT=mysql`, `DB_USER=imh_app`, and `DB_PASSWORD=<your-password>` in `backend/.env` and verify with `npm run db:check`.
- **Docker Compose (MariaDB 11 + Portal):**
  ```bash
  docker compose -f docker-compose.mariadb.yml up -d --build
  ```
  This starts `mariadb:11` with `docker/mariadb/init/01-auth-native-password.sh` and `backend/sql/schema.sql`, waits for the MariaDB healthcheck, and connects the portal container over `DB_CLIENT=mysql`.

## Actor Context Headers

Requests can pass the acting user/role via HTTP headers (matching the frontend role switcher):

- `x-actor-role`: `REQUESTER` | `DEPT_HEAD` | `IT_OFFICER` | `IT_MANAGER`
- `x-actor-emp-code`: e.g. `IMH-5012`, `IMH-4022`, `IMH-IT-03`, `IMH-EXEC-01`
- `x-actor-emp-id`: numeric `employees.id`

## Endpoints

### Health

- `GET /api/health` — Check API and DB connectivity

### Authentication & Users (`/api/auth` & `/db`)

- `POST /api/auth/login` — Login using `username` / `empCode` / `email` + `password` -> returns JWT token & user profile (`imh_auth_token` HttpOnly cookie)
- `POST /api/auth/register` — Register a new user & password (`employees.username` + bcrypt `password_hash`)
- `GET /api/auth/me` — Get current authenticated user
- `POST /api/auth/change-password` — Change current user password (or IT Manager reset)
- `POST /api/auth/logout` — Clear auth session cookie
- Web DB Manager (`/db`) requires `IT_OFFICER` or `IT_MANAGER` login (`/db/api/auth/login`)
- Default seeded admin account for development: `admin` / `admin1234` (sample staff: `siriporn`, `somchai`, `thanakrit`, `sithiwat`, `paramaporn` with `imh1234`)

### Master Data

- `GET /api/master/bootstrap` — Departments, roles, active employees, and form catalog
- `GET /api/departments` | `POST /api/departments`
- `GET /api/roles`
- `GET /api/employees` | `GET /api/employees/:id` | `POST /api/employees` | `PUT /api/employees/:id`

### IT Assets

- `GET /api/assets` | `GET /api/assets/:id` | `POST /api/assets` | `PUT /api/assets/:id` | `DELETE /api/assets/:id`

### Service Requests & Forms (`IMH-IT-001` .. `IMH-IT-008`)

- `GET /api/requests/summary` — Dashboard & status metrics
- `GET /api/requests` — Filter by `formCode`, `status`, `department`, `departmentId`, `requesterId`, `search`, `includeDetails`
- `GET /api/requests/:id` — Full request + hydrated `formData` + `approval_workflows` + `audit_trails`
- `POST /api/requests` — Create request (`DRAFT` or `PENDING_HEAD`)
- `PUT /api/requests/:id` — Update request & form detail tables
- `DELETE /api/requests/:id` — Delete `DRAFT` request
- `POST /api/requests/:id/submit` — Submit `DRAFT` -> `PENDING_HEAD` and initialize `approval_workflows`
- `POST /api/requests/:id/approve` — Role-based workflow approval with HMAC-SHA256 `digital_signature_hash` and automatic asset status sync
- `POST /api/requests/:id/reject` — Role-based rejection with mandatory comment
- `POST /api/requests/:id/print-export` — Log `PRINT_EXPORT` into `audit_trails`

### Audit Trails

- `GET /api/audit-trails` — Query `audit_trails` by `requestId`, `actionType`, `actorEmpId`
