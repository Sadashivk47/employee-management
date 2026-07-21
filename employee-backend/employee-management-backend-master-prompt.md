# Employee Management System — Backend PRD + Master Build Prompt

**Scope:** Spring Boot (Java) + Spring Data JPA + PostgreSQL backend, to sit behind the React frontend already built. This picks up exactly where the frontend master prompt left off — the `Employee` interface and `employeeService` method signatures defined there are the contract this backend must satisfy.

**Tool note:** AI Studio/Stitch are frontend-design tools — for this phase you'll get better results from a code-focused assistant (Claude Code, Cursor, etc.) that can scaffold a real Maven/Gradle project, run builds, and talk to a real Postgres instance. The prompt at the bottom is written for that kind of tool.

---

## 1. Gaps in the original brief — decisions made explicit

The original spec covers fields and screens well but leaves several backend-specific things unstated. Flagging what I assumed, so you can override before generating:

| # | Gap | Assumption made |
|---|---|---|
| 1 | Brief says "authentication" but only gives one hardcoded admin/admin123 pair — no mention of JWT, sessions, or a users table | Store the admin as a real row in a `users` table (bcrypt-hashed password), seeded on startup, and issue a **JWT** on login. This is the standard for a React SPA talking to a Spring Boot API, and it means auth isn't hardcoded logic sitting in the controller |
| 2 | Departments/Designations are called "static values" — table or enum? | Java **enums**, not DB tables — the brief gives fixed, closed lists with no "manage departments" screen anywhere in the spec, so a lookup table would be unused complexity |
| 3 | Delete Employee — brief only specifies the confirmation dialog (a frontend concern), not whether records are hard-deleted or soft-deleted | **Soft delete** (a `deleted` flag, excluded from all queries) — an HR/employee system is exactly the kind of data where "oops, undo that" matters, and it costs one column now vs. a painful migration later |
| 4 | Employee Code and Email — brief marks both required but doesn't say if they must be unique | Assume both **unique** (enforced at the DB level with a constraint, not just app-level validation) — duplicate employee codes or emails would break the Search feature's usefulness |
| 5 | Photo column — flagged in the frontend PRD as a gap (List shows it, form doesn't collect it); still unresolved | No photo storage in this backend phase — `photoUrl` stays a nullable string column, wire up real upload/storage only if you decide to build that later |
| 6 | Mobile field brief says "Number" type, but phone numbers with leading zeros/country codes aren't real numbers | Store as **VARCHAR**, validate format at the application layer (matches the frontend's `^[6-9]\d{9}$` assumption from the PRD) |
| 7 | "Also use GitHub to manage your code and share the repo link" | This is a **process** requirement, not a code deliverable — make sure the repo is actually pushed with commit history (not one squashed commit) and the README has the repo link, setup steps, and default admin credentials for whoever's grading this |

---

## 2. Entity ↔ database mapping

Matches the `Employee` TypeScript interface already locked in on the frontend — field names below use the same camelCase the frontend expects in JSON, mapped to snake_case columns via JPA's default naming strategy.

| Field | Java type | Column | Constraints |
|---|---|---|---|
| id | Long | id | PK, auto-generated |
| employeeCode | String | employee_code | NOT NULL, UNIQUE |
| firstName | String | first_name | NOT NULL |
| lastName | String | last_name | NOT NULL |
| email | String | email | NOT NULL, UNIQUE, email format |
| mobile | String | mobile | NOT NULL, 10-digit pattern |
| gender | enum (MALE, FEMALE) | gender | NOT NULL |
| dob | LocalDate | dob | NOT NULL |
| department | enum (IT, HR, FINANCE, MARKETING, OPERATIONS) | department | NOT NULL |
| designation | enum (SOFTWARE_ENGINEER, SENIOR_ENGINEER, MANAGER, HR_EXECUTIVE, ACCOUNTANT) | designation | NOT NULL |
| salary | BigDecimal | salary | NOT NULL, > 0 |
| joiningDate | LocalDate | joining_date | NOT NULL |
| active | boolean | active | NOT NULL, default true |
| address | String (TEXT) | address | nullable |
| photoUrl | String | photo_url | nullable |
| deleted | boolean | deleted | NOT NULL, default false — soft-delete flag, not exposed to frontend |
| createdAt / updatedAt | Instant | created_at / updated_at | auto-managed audit timestamps |

Separate `users` table for auth (not the Employee table):

| Field | Type | Notes |
|---|---|---|
| id | Long | PK |
| username | String | UNIQUE, e.g. "admin" |
| passwordHash | String | bcrypt |
| role | String | e.g. "ADMIN" — future-proofs for more roles even though only one exists now |

---

## 3. API surface

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Body `{username, password}` → returns JWT + basic user info, or 401 |
| GET | `/api/employees` | Query params: `search`, `sortBy`, `sortDir`, `page`, `size` (default size=10 per brief) → paginated result + total count |
| GET | `/api/employees/{id}` | Single employee |
| POST | `/api/employees` | Create — validates all required fields, email format, mobile pattern, salary > 0 |
| PUT | `/api/employees/{id}` | Update — same validation |
| DELETE | `/api/employees/{id}` | Soft delete |

All `/api/employees/**` routes require a valid JWT (Spring Security filter); `/api/auth/login` is the only public route.

---

## 4. Master Build Prompt

Paste this into your code-focused AI assistant:

```
You are building the backend for an Employee Management System — a full-stack CRUD app whose React frontend already exists and expects the exact API contract below. Build a Spring Boot (Java) + Spring Data JPA + PostgreSQL backend that satisfies it precisely — do not redesign the field names or response shapes, since the frontend is already coded against this contract.

STACK
- Spring Boot (latest stable), Maven
- Spring Data JPA + PostgreSQL
- Spring Security + JWT for authentication (jjwt or spring-security-oauth2-resource-server, your choice)
- Bean Validation (jakarta.validation) for request validation
- Lombok to cut boilerplate on entities/DTOs

DATABASE SCHEMA
Two tables:

users
- id (PK, auto)
- username (unique, not null)
- password_hash (not null — bcrypt)
- role (not null, e.g. "ADMIN")

employees
- id (PK, auto)
- employee_code (unique, not null)
- first_name (not null)
- last_name (not null)
- email (unique, not null)
- mobile (not null, varchar, 10-digit pattern validated at the app layer)
- gender (enum: MALE, FEMALE — not null)
- dob (date, not null)
- department (enum: IT, HR, FINANCE, MARKETING, OPERATIONS — not null)
- designation (enum: SOFTWARE_ENGINEER, SENIOR_ENGINEER, MANAGER, HR_EXECUTIVE, ACCOUNTANT — not null)
- salary (numeric, not null, must be > 0)
- joining_date (date, not null)
- active (boolean, not null, default true)
- address (text, nullable)
- photo_url (varchar, nullable)
- deleted (boolean, not null, default false) — soft-delete flag, every query must exclude deleted=true rows by default
- created_at, updated_at (timestamp, auto-managed)

The schema and seed data (admin user + ~20 sample employees) are created separately by running a standalone SQL script directly in pgAdmin — NOT by Flyway/Liquibase and NOT by Hibernate ddl-auto=update/create. Do not generate a migration tool or auto-DDL for this. Instead:
- Set `spring.jpa.hibernate.ddl-auto=validate` in application.yml, so Spring only checks that your @Entity classes match the tables that already exist — it will fail loudly at startup if an entity doesn't match the real schema, which is the correct safety net here
- Build the JPA entities to match this exact schema (already created via the SQL script): tables `users` and `employees`, with Postgres native enum types `gender_type`, `department_type`, `designation_type` for the enum columns — map these with `@Enumerated(EnumType.STRING)` plus a `columnDefinition` that matches the Postgres enum type name, or use a Hibernate user type, since Postgres enums need explicit type handling from JPA (a plain VARCHAR mapping will fail against a native enum column)

AUTHENTICATION
- POST /api/auth/login accepts { username, password }, verifies against the users table (bcrypt compare), and returns a signed JWT (include username and role in the claims) plus a 200, or a 401 with a generic "Invalid username or password" message on failure — never reveal whether the username or password specifically was wrong
- All /api/employees/** endpoints must require a valid JWT via a Spring Security filter chain; /api/auth/login is the only endpoint that stays public
- Return 401 (not 403) for missing/invalid/expired tokens, so the frontend can distinguish "not logged in" from "logged in but forbidden"

EMPLOYEE ENDPOINTS
GET /api/employees
  - Query params: search (matches against employee_code, first_name+last_name, or department, case-insensitive partial match), sortBy (name|joiningDate|salary), sortDir (asc|desc), page (0-indexed), size (default 10)
  - Must exclude soft-deleted rows
  - Response: { content: Employee[], totalElements: number, totalPages: number, page: number, size: number }

GET /api/employees/{id}
  - 404 if not found or soft-deleted

POST /api/employees
  - Validate: all fields required except address and photoUrl; email format; mobile matches ^[6-9]\d{9}$; salary > 0; employeeCode and email unique (return 409 Conflict with a clear message if violated, not a raw DB constraint error)
  - Return the created employee with its generated id, 201 status

PUT /api/employees/{id}
  - Same validation as create, excluding uniqueness checks against itself (i.e. don't reject the update because the employee's own existing code/email "already exists")
  - 404 if the employee doesn't exist or is soft-deleted

DELETE /api/employees/{id}
  - Soft delete: set deleted = true, don't remove the row
  - 404 if already deleted or doesn't exist
  - Return 204 on success

ERROR HANDLING
- Global exception handler (@ControllerAdvice) that converts:
  - Bean Validation failures → 400 with a field-level error map (e.g. { "email": "must be a valid email", "salary": "must be greater than 0" }) — the frontend's form expects to map errors back to specific fields
  - Unique constraint violations → 409 with a clear message identifying which field conflicted
  - Not-found lookups → 404 with a simple message
  - Anything unexpected → 500 with a generic message, logged server-side with full detail (don't leak stack traces to the client)

CORS
- Configure CORS to allow the frontend's dev origin (e.g. http://localhost:5173 for Vite) and whatever production origin you deploy to — allow credentials if you're sending the JWT via an Authorization header (standard), not needed if using cookies

CONFIGURATION
- Externalize DB connection, JWT secret, and JWT expiry via application.yml + environment variables — do not hardcode secrets in source, and .gitignore any local application-local.yml with real credentials before this goes to GitHub

PROJECT STRUCTURE
com.example.ems/
 ├─ config/          (SecurityConfig, CorsConfig)
 ├─ controller/      (AuthController, EmployeeController)
 ├─ service/          (AuthService, EmployeeService)
 ├─ repository/       (UserRepository, EmployeeRepository — Spring Data JPA, use Specification or @Query for the search/sort/paginate logic)
 ├─ entity/           (User, Employee)
 ├─ dto/              (LoginRequest, LoginResponse, EmployeeRequest, EmployeeResponse, PageResponse<T>)
 ├─ exception/         (GlobalExceptionHandler, custom exceptions like DuplicateFieldException, ResourceNotFoundException)
 └─ security/          (JwtUtil, JwtAuthFilter)

BUILD ORDER
The database already exists — schema and seed data (admin user + 20 sample employees) were created by running a separate SQL script directly in pgAdmin before this backend build starts. Do not attempt to create tables or seed data yourself.
1. Project scaffold + application.yml + Postgres connection (point it at the already-existing database; ddl-auto=validate)
2. Entities + repositories, matching the existing schema exactly (table names, column names, enum types)
3. JWT utility + Spring Security config + auth endpoint (verify against the existing seeded admin row)
4. Employee CRUD endpoints (start with GET list + search/sort/pagination, since that's the highest-value endpoint to get right)
5. Validation + global exception handling
6. CORS config
7. Manual test pass with Postman/curl against every endpoint and error case (invalid login, duplicate email on create, invalid mobile format, deleting a non-existent id, etc.) — login should succeed with admin/admin123 against the seeded row
8. README with setup steps and default admin credentials — then push to GitHub with real incremental commit history, not one final commit
```

---

## 5. What's left after this

Once the backend passes a manual Postman pass against every endpoint and error case in step 8 above, the remaining work is purely **integration**: swap the frontend's mock `employeeService.ts` for real Axios calls against these endpoints (per the frontend PRD's §5 data contract), and wire the login flow to store the real JWT instead of the mock auth flag. Both sides were designed against the same contract from the start, so that swap should be close to mechanical rather than a rebuild.