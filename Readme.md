# Employee Management System

A full-stack CRUD application for managing employee records — built as a New Joiners training assignment to demonstrate a complete, production-shaped implementation of Create, Read, Update, Delete, plus authentication, search, sort, and pagination.

**Stack:** React (TypeScript) · Spring Boot (Java) · Spring Data JPA · PostgreSQL

---

## 1. What this project is

An internal admin tool where an HR/ops user logs in and manages an employee directory: adding new hires, editing records, searching and filtering the list, and removing employees who've left — all backed by a real relational database rather than in-memory or mock data.

The assignment brief specified the fields, screens, and CRUD behavior; the rest of this README documents the decisions made to turn that brief into a working system.

---

## 2. What we built

- **Login** — admin authentication against a real `users` table (bcrypt-hashed password), issuing a JWT on success
- **Dashboard** — live employee count, quick-add entry point
- **Employee List** — searchable (by code/name/department), sortable (name/joining date/salary), paginated (10/page), all handled server-side
- **Add / Edit Employee** — a single shared form for both, with client-side validation mirrored by server-side validation (never trust the client alone)
- **View Employee** — read-only detail view
- **Delete Employee** — confirmation dialog, soft-deleted server-side (see §5)

---

## 3. Architecture

```
┌───────────────────────────────┐
│         React Frontend         │
│  (Vite + TypeScript)            │
│                                 │
│  Pages → Components → Services  │
│  (Axios, JWT attached per request)│
└───────────────┬─────────────────┘
                │  HTTPS / REST (JSON)
                ▼
┌───────────────────────────────┐
│      Spring Boot Backend        │
│                                 │
│  Controller                     │
│      │                          │
│      ▼                          │
│  Service (business logic,       │
│   validation, auth)             │
│      │                          │
│      ▼                          │
│  Repository (Spring Data JPA)   │
└───────────────┬─────────────────┘
                │  JDBC
                ▼
┌───────────────────────────────┐
│         PostgreSQL               │
│  users · employees tables        │
│  (schema created via a standalone │
│   SQL script, not app-managed)    │
└───────────────────────────────┘
```

Two independent projects in this repo, communicating only over HTTP:

```
employee-management-system/
 ├─ employee-frontend/     React app
 ├─ employee-backend/      Spring Boot app
 └─ employee-management-database-script.sql   (run once, manually, in pgAdmin)
```

Keeping the database schema as a hand-run SQL script (rather than Flyway/Hibernate auto-DDL) was a deliberate choice: it means the schema is explicit, inspectable, and doesn't drift silently from what the entities expect — the backend validates against it (`ddl-auto=validate`) rather than mutating it.

---

## 4. Running this locally

### 4.1 Database
1. Create an empty Postgres database (e.g. `employee_management_db`) in pgAdmin.
2. Open the Query Tool on that database and run `employee-management-database-script.sql` in full.
3. This creates the `users` and `employees` tables and seeds one admin user plus 20 sample employees.

### 4.2 Backend
```
cd employee-backend
# set your local DB connection in src/main/resources/application.yml
./mvnw spring-boot:run
```
Runs on `http://localhost:8080`.

### 4.3 Frontend
```
cd employee-frontend
cp .env.example .env   # set VITE_API_BASE_URL=http://localhost:8080/api
npm install
npm run dev
```
Runs on `http://localhost:5173`.

### 4.4 Default credentials
```
Username: admin
Password: admin123
```

---

## 5. Key design decisions (and why)

A few things the original brief didn't specify, where we made and documented a call rather than guessing silently:

- **Soft delete, not hard delete** — deleting an employee sets a `deleted` flag rather than removing the row. Employee records are exactly the kind of data where an accidental delete shouldn't be unrecoverable.
- **JWT-based auth, not session cookies** — a stateless token issued on login, sent as a Bearer header on every request after. This matches a decoupled SPA-plus-API architecture better than server-side sessions.
- **Uniqueness on employee code and email**, enforced at the database level, not just in the UI — because the Search feature only stays useful if these can't silently duplicate.
- **Server-side search, sort, and pagination** — the frontend never fetches the whole employee table and filters it client-side; every list operation is a real query against Postgres, so this scales the same way whether there are 20 employees or 20,000.
- **Validation exists in two places, doing two different jobs** — client-side validation exists for immediate user feedback (don't make someone wait for a network round-trip to learn a field's required); server-side validation is what's actually authoritative, because a client check can always be bypassed by anyone calling the API directly.

---

## 6. What we understood about CRUD

Working through this assignment end-to-end surfaced a few things that don't show up if you only build one layer of a CRUD app in isolation:

- **CRUD maps onto REST, but not by accident** — Create/Read/Update/Delete correspond to POST/GET/PUT/DELETE specifically because REST was designed around exactly this pattern; the mapping isn't a convention someone made up, it's why REST looks the way it does.
- **"Read" is really three different concerns** — list (paginated, searchable, sortable), and get-one (single-record lookup). Treating "Read" as a single feature would have missed that the List screen and the View screen have almost nothing in common technically, even though they're both "R" in CRUD.
- **Update is never truly a full replace** — even though PUT semantically means "replace this resource," in practice an edit form only ever changes some fields, and getting the partial-vs-full update semantics right (and deciding what happens to fields the client doesn't send) is where a lot of subtle bugs live.
- **Delete is the operation most likely to need a policy decision**, not just an implementation — "what actually happens on delete" (hard delete vs soft delete vs archive) is a judgment call every CRUD app has to make explicitly, because the naive default (just remove the row) is often wrong for real business data.
- **Validation isn't a CRUD concern by itself — it's what makes Create and Update safe.** Without it, "Create" just means "insert whatever was sent," which is how bad data gets into a system. The required-fields/email-format/mobile-length/salary>0 rules in the brief exist precisely because Create and Update are the two operations where bad input can enter the system.
- **CRUD alone isn't a system — auth, search, sort, and pagination are what turn a CRUD skeleton into something usable at real scale.** A plain CRUD API without search/pagination works fine with 20 rows and falls over conceptually (not literally — technically it'd still "work," just badly) the moment a real HR department's employee count grows.

---

## 7. Tech stack summary

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, React Router, Axios, react-hook-form + Zod |
| Backend | Spring Boot, Spring Data JPA, Spring Security (JWT), Bean Validation |
| Database | PostgreSQL |
| Auth | JWT (stateless, Bearer token) |
| Version control | Git / GitHub |
