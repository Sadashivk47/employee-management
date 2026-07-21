# Employee Management System — Complete Project Analysis

> **Who is this for?**  
> Everyone. Beginners will find plain-English explanations and analogies. Experienced developers will find architecture decisions, tradeoff discussions, and implementation specifics — all grounded in the actual code of this project.

---

## Table of Contents

1. [What Is This Project?](#1-what-is-this-project)
2. [What Is CRUD?](#2-what-is-crud)
3. [The Big Picture — Architecture Overview](#3-the-big-picture--architecture-overview)
4. [The Database — PostgreSQL](#4-the-database--postgresql)
5. [The Backend — Spring Boot (Java)](#5-the-backend--spring-boot-java)
6. [The Frontend — React + TypeScript](#6-the-frontend--react--typescript)
7. [How the Two Sides Talk — REST API](#7-how-the-two-sides-talk--rest-api)
8. [Security — JWT Authentication](#8-security--jwt-authentication)
9. [Data Validation — Two Layers](#9-data-validation--two-layers)
10. [Soft Delete — Why We Don't Really Delete](#10-soft-delete--why-we-dont-really-delete)
11. [Auto-Generated Employee IDs](#11-auto-generated-employee-ids)
12. [The Mock Fallback System](#12-the-mock-fallback-system)
13. [Common Bugs and Lessons Learned](#13-common-bugs-and-lessons-learned)
14. [Folder Structure Explained](#14-folder-structure-explained)
15. [Glossary](#15-glossary)

---

## 1. What Is This Project?

This is an **Employee Management System (EMS)** — a web application that lets a company:

- **Add** new employees to a database
- **View** a list of all employees, search and filter them
- **Edit** employee information (name, salary, department, active status, etc.)
- **Delete** employees (actually a *soft delete* — more on that later)

Think of it like a digital version of an HR filing cabinet. Instead of paper forms in folders, everything lives in a database, accessible through a clean web interface.

### Real-world analogy

Imagine a company of 50 people. HR used to manage Excel sheets. Now they have this app instead:
- New hire joins? HR clicks "Add Employee", fills the form, clicks Save.
- Someone gets promoted? HR finds them in the list, clicks Edit, changes their designation.
- Someone leaves? HR clicks Delete — their record is hidden but kept for audit purposes.

---

## 2. What Is CRUD?

**CRUD** stands for the four fundamental database operations every data-driven application needs:

| Letter | Operation | SQL Equivalent | HTTP Method | This Project Example |
|--------|-----------|----------------|-------------|----------------------|
| **C** | Create | `INSERT` | `POST` | Adding a new employee |
| **R** | Read | `SELECT` | `GET` | Viewing the employee list or profile |
| **U** | Update | `UPDATE` | `PUT` | Editing an employee's details |
| **D** | Delete | `DELETE` | `DELETE` | Removing an employee |

### In this project's backend (EmployeeController.java):

```java
// CREATE — POST /api/employees
@PostMapping
public ResponseEntity<EmployeeResponse> createEmployee(@Valid @RequestBody EmployeeRequest request) { ... }

// READ all — GET /api/employees
@GetMapping
public ResponseEntity<PageResponse<EmployeeResponse>> getAllEmployees(...) { ... }

// READ one — GET /api/employees/5
@GetMapping("/{id}")
public ResponseEntity<EmployeeResponse> getEmployeeById(@PathVariable Long id) { ... }

// UPDATE — PUT /api/employees/5
@PutMapping("/{id}")
public ResponseEntity<EmployeeResponse> updateEmployee(@PathVariable Long id, ...) { ... }

// DELETE — DELETE /api/employees/5
@DeleteMapping("/{id}")
public ResponseEntity<Void> deleteEmployee(@PathVariable Long id) { ... }
```

Every real-world app — from Twitter to Gmail to your banking app — is built on top of CRUD operations. The complexity lives in *what you do around them* (security, validation, business rules, UI).

---

## 3. The Big Picture — Architecture Overview

This project uses a **3-tier architecture**, which is the most common pattern for web applications:

```
+-------------------------------------------------------------+
|                    USER'S BROWSER                           |
|                                                             |
|   React + TypeScript Frontend  (employee-frontend/)         |
|   - What the user sees and clicks                           |
|   - Sends HTTP requests, renders responses                  |
+----------------------+-----------------------------------------+
                       |  HTTP/REST API (JSON)
                       |  Port 5173 -> Port 8080
                       v
+-------------------------------------------------------------+
|                   APPLICATION SERVER                        |
|                                                             |
|   Spring Boot Backend  (employee-backend/)                  |
|   - Business logic, validation, security                    |
|   - Translates between HTTP and database                    |
+----------------------+-----------------------------------------+
                       |  JDBC (Java Database Connectivity)
                       v
+-------------------------------------------------------------+
|                      DATABASE                               |
|                                                             |
|   PostgreSQL  (employee_db)                                 |
|   - Permanent storage of all employee data                  |
|   - Enforces data integrity (unique emails, etc.)           |
+-------------------------------------------------------------+
```

**Why 3 tiers?**

- **Separation of concerns** — The database doesn't need to know what the UI looks like. The UI doesn't need to know SQL. Each layer has one job.
- **Security** — The database is never directly accessible from the browser. All access goes through the backend which enforces authentication.
- **Flexibility** — You could replace the React frontend with a mobile app and the backend + database stay identical.

---

## 4. The Database — PostgreSQL

### Why PostgreSQL?

PostgreSQL (often called "Postgres") is a **relational database** — data is stored in tables with rows and columns, similar to a spreadsheet, but with strict rules and powerful querying.

We chose PostgreSQL specifically because this project uses **custom enum types** (e.g., `gender_type`, `department_type`) which PostgreSQL supports natively. MySQL or SQLite don't handle this as elegantly.

### The `employees` Table

Every employee is one row in this table:

| Column | Type | Example | Why |
|--------|------|---------|-----|
| `id` | BIGINT (auto) | 1, 2, 3... | Unique number to identify each row |
| `employee_code` | VARCHAR unique | EMP001 | Human-readable ID for HR staff |
| `first_name` | VARCHAR | "Ravi" | Part of the full name |
| `last_name` | VARCHAR | "Kumar" | Part of the full name |
| `email` | VARCHAR unique | ravi@co.com | Unique — no two employees share one |
| `mobile` | VARCHAR(10) | 9876543210 | Contact number |
| `gender` | gender_type enum | MALE / FEMALE | Restricted to valid values only |
| `dob` | DATE | 1995-06-15 | Date of Birth |
| `department` | department_type enum | IT / HR / FINANCE... | Which team they belong to |
| `designation` | designation_type enum | SOFTWARE_ENGINEER | Their job title |
| `salary` | DECIMAL | 75000.00 | Annual salary |
| `joining_date` | DATE | 2022-01-10 | When they started |
| `active` | BOOLEAN | true / false | Currently working or on leave |
| `address` | TEXT | "123 MG Road..." | Optional free-text address |
| `photo_url` | VARCHAR | "/photos/emp1.jpg" | Profile picture link |
| `deleted` | BOOLEAN | false | Soft delete flag |
| `created_at` | TIMESTAMP | auto | When the row was created |
| `updated_at` | TIMESTAMP | auto | Last time it was modified |

### Why Use Enums?

Instead of storing `"IT"` as plain text (where someone could accidentally store `"it"` or `"Information Technology"` and break filters), **enums restrict a column to a fixed list of values**.

```sql
-- PostgreSQL enforces this at the database level:
CREATE TYPE department_type AS ENUM ('IT', 'HR', 'FINANCE', 'MARKETING', 'OPERATIONS');
```

If you try to insert `'ENGINEERING'` into a `department_type` column, the database itself rejects it — no Java code needed.

---

## 5. The Backend — Spring Boot (Java)

### Why Spring Boot?

**Spring Boot** is a Java framework that dramatically reduces boilerplate code for building web services. Without it, you'd write hundreds of lines just to set up an HTTP server. With Spring Boot, the entire server starts with:

```java
@SpringBootApplication
public class EmsApplication {
    public static void main(String[] args) {
        SpringApplication.run(EmsApplication.class, args);
    }
}
```

That's it. Spring Boot handles: HTTP server (Tomcat embedded), dependency injection, database connection pooling, JSON serialization, and more.

### The Layered Architecture (Backend)

The backend is organized into distinct layers. Think of it like a restaurant:

```
HTTP Request arrives
       |
       v
 Controller  <- Like the waiter: receives orders, returns results
       |
       v
  Service    <- Like the chef: applies business logic and rules
       |
       v
 Repository  <- Like the pantry: fetches/stores data
       |
       v
  Database   <- The actual food storage
```

#### Layer 1: Controller (EmployeeController.java)

Receives HTTP requests and sends back HTTP responses. Nothing more.

```java
@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEmployee(@PathVariable Long id) {
        employeeService.deleteEmployee(id);
        return ResponseEntity.noContent().build(); // Returns HTTP 204
    }
}
```

The controller says "delete employee with this ID" and returns a 204 No Content response. The actual *how* of deleting is in the Service.

#### Layer 2: Service (EmployeeService.java)

Contains all the **business logic** — rules that define how the application behaves.

```java
@Transactional
public void deleteEmployee(Long id) {
    // Business rule: Employee must exist before deleting
    if (!employeeRepository.existsById(id)) {
        throw new ResourceNotFoundException("Employee not found with id: " + id);
    }
    // Business rule: Use soft delete, not hard delete
    employeeRepository.softDelete(id);
}
```

Why separate the controller from the service? Because business rules change. If tomorrow you need to also send a farewell email when deleting, you add it to the service — the controller doesn't change.

#### Layer 3: Repository (EmployeeRepository.java)

Handles all database communication. Spring Data JPA generates the SQL automatically from method names:

```java
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    // Spring generates: SELECT * FROM employees WHERE email = ?
    boolean existsByEmail(String email);

    // Spring generates: SELECT * FROM employees WHERE email = ? AND id != ?
    boolean existsByEmailAndIdNot(String email, Long id);

    // Custom JPQL query for soft delete
    @Modifying
    @Query("UPDATE Employee e SET e.deleted = true WHERE e.id = :id")
    int softDelete(Long id);
}
```

#### DTOs — Data Transfer Objects

The backend uses two types of objects:

| Object | Purpose | Example |
|--------|---------|---------|
| `EmployeeRequest` | Data coming **in** from the frontend | The form submission payload |
| `EmployeeResponse` | Data going **out** to the frontend | What the API returns |
| `Employee` (Entity) | The database row object | Never sent directly to clients |

**Why not just use the Entity everywhere?**

The `Employee` entity has fields like `deleted`, `createdAt`, `updatedAt` that the frontend doesn't need or shouldn't be able to set directly. DTOs act as a controlled interface between the external world and your internal data model.

```java
// Request DTO — what the form sends
@Data
public class EmployeeRequest {
    @NotBlank(message = "First name is required")
    private String firstName;

    @Email(message = "Must be a valid email format")
    private String email;

    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Must be valid 10-digit mobile")
    private String mobile;
    // ...
}

// Response DTO — what the API returns (note: no 'deleted' field exposed)
@Data
public class EmployeeResponse {
    private Long id;
    private String employeeCode;
    private String firstName;
    private Boolean active;
    // ...
}
```

#### Lombok Annotations

Throughout the Java code you'll see `@Data`, `@Builder`, `@NoArgsConstructor`, etc. These are **Lombok** annotations — they auto-generate boilerplate Java code at compile time.

```java
@Data          // generates getters, setters, equals, hashCode, toString
@Builder       // generates a builder pattern for object creation
@NoArgsConstructor  // generates an empty constructor
@AllArgsConstructor // generates a constructor with all fields
public class Employee {
    private String firstName;
    // No need to write getFirstName(), setFirstName(), etc.
}
```

Without Lombok, each Java class would be 2-3x longer. Every `employee.getFirstName()` call relies on these generated methods.

---

## 6. The Frontend — React + TypeScript

### Why React?

**React** is a JavaScript library for building user interfaces. The key idea is **components** — reusable, self-contained pieces of UI.

Instead of writing one giant HTML page, you build small components and compose them:

```
App
+-- Layout (sidebar + topbar)
    +-- Dashboard
    +-- EmployeeList (the table)
    |   +-- DeleteModal (the popup)
    +-- EmployeeForm (add/edit form)
    +-- EmployeeProfile (view details)
```

Each component manages its own data (state) and renders its own HTML. When state changes, React automatically re-renders only the affected part of the page — no full page reload needed.

### Why TypeScript?

**TypeScript** adds static types to JavaScript. Without it:

```javascript
// JavaScript — no error until runtime
const emp = { firstName: "Ravi" };
console.log(emp.fistName); // Typo! Returns undefined, no warning
```

With TypeScript:

```typescript
// TypeScript — error caught at compile time
const emp: Employee = { firstName: "Ravi" };
console.log(emp.fistName); // Error: Property 'fistName' does not exist
```

In this project, the `types.ts` file defines the `Employee` interface. Every component that uses an employee object has compile-time safety.

### Why React Hook Form + Zod?

The employee form (`EmployeeForm.tsx`) uses two libraries for form handling:

**React Hook Form** — manages form state efficiently without unnecessary re-renders.

**Zod** — defines the validation rules as a typed schema:

```typescript
const employeeFormSchema = z.object({
  firstName: z.string().min(2, 'First Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  mobile: z.string().min(10, 'Mobile number must be at least 10 digits'),
  dateOfBirth: z.string().refine((val) => {
    const age = /* calculate age */;
    return age >= 18; // Business rule: must be 18+
  }, 'Employee must be at least 18 years old'),
  salary: z.coerce.number().positive('Salary must be greater than 0'),
  active: z.boolean().default(true),
});
```

**Why not just use HTML `required` attributes?**
HTML validation is basic and inconsistent across browsers. Zod + React Hook Form gives you:
- Complex rules (age calculation, regex for mobile numbers)
- Custom error messages
- TypeScript types inferred automatically from the schema
- Consistent behavior across all browsers

### Why Axios (not `fetch`)?

Both `axios` and the built-in `fetch` make HTTP requests. Axios was chosen because:

1. **Automatic JSON parsing** — `fetch` requires you to call `.json()` manually; axios does it automatically
2. **Request/Response Interceptors** — This project uses interceptors to:
   - Automatically attach the JWT token to every request
   - Catch 401 errors globally and redirect to login
   - Detect when the backend is offline and switch to demo mode

```typescript
// In api.ts — automatically adds Bearer token to EVERY request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('employee_portal_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
```

Without this interceptor, you'd have to manually add the auth header to every single API call.

---

## 7. How the Two Sides Talk — REST API

**REST** (Representational State Transfer) is a convention for how clients and servers communicate over HTTP. It uses standard HTTP methods and returns JSON.

### A Full Round-Trip: Editing an Employee

Here's exactly what happens when an HR person edits an employee's salary:

**Step 1 — Load the form**
```
Browser -> GET http://localhost:8080/api/employees/5
Server  <- { "id": 5, "firstName": "Ravi", "salary": 50000, ... }
Form is pre-filled with current data
```

**Step 2 — User changes salary from 50000 to 75000 and clicks Save**
```
Browser -> PUT http://localhost:8080/api/employees/5
           Body: {
             "firstName": "Ravi",
             "lastName": "Kumar",
             "email": "ravi@co.com",
             "salary": 75000,       <- changed
             "active": true,
             ...all other fields
           }
```

**Step 3 — Backend processes it**
```java
// EmployeeService.updateEmployee():
Employee employee = employeeRepository.findById(5); // Load from DB
employee.setSalary(new BigDecimal("75000")); // Apply change
employeeRepository.save(employee); // Save to DB
return mapToResponse(employee); // Return updated data
```

**Step 4 — Response**
```
Server  <- HTTP 200 OK
           { "id": 5, "firstName": "Ravi", "salary": 75000, "active": true, ... }
Browser <- Shows success toast, redirects to employee list
```

### HTTP Status Codes Used

| Code | Meaning | When Used in This Project |
|------|---------|--------------------------|
| 200 | OK | Successful GET, PUT |
| 201 | Created | Successful POST (new employee) |
| 204 | No Content | Successful DELETE |
| 400 | Bad Request | Validation failed (invalid email, etc.) |
| 401 | Unauthorized | Not logged in / expired token |
| 404 | Not Found | Employee with given ID doesn't exist |
| 409 | Conflict | Duplicate email or employee code |
| 500 | Internal Server Error | Unexpected backend crash |

---

## 8. Security — JWT Authentication

### Why Authentication?

Without security, anyone who knows the URL `localhost:8080/api/employees` could read all employee data, or delete every employee. Authentication ensures only authorized users can access the system.

### What Is JWT?

**JWT** (JSON Web Token) is a string of encoded data that the server gives you after login. It proves your identity on every subsequent request.

```
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiIsImlhdCI6MTcyMT...
```

This token has three parts (separated by dots):
1. **Header** — algorithm used to sign it
2. **Payload** — who you are, when it was issued, when it expires
3. **Signature** — cryptographic proof it wasn't tampered with

### The Login Flow

```
1. User enters admin / password123
2. POST /api/auth/login -> server verifies credentials
3. Server creates a JWT signed with a secret key
4. Token returned in response
5. Frontend saves token in localStorage
6. Every future request includes: Authorization: Bearer <token>
7. Server verifies the token signature on every request
8. If token is expired or invalid -> 401 -> redirect to login
```

### Where Is the Secret Key?

In `application.yml`:
```yaml
jwt:
  secret: ${JWT_SECRET:8a4a7b9e023e9a5c8849312389148d90...}
```

The `${JWT_SECRET:...}` syntax means: use the environment variable `JWT_SECRET` if it exists, otherwise use the default value. In production, you'd always set `JWT_SECRET` as a secure environment variable — never hardcode secrets.

---

## 9. Data Validation — Two Layers

Good applications validate data in **two places**: frontend and backend. This project does both.

### Why Validate in Both Places?

| | Frontend (React/Zod) | Backend (Spring/Jakarta) |
|--|---------------------|--------------------------|
| **Purpose** | Instant user feedback | Security and data integrity |
| **Can be bypassed?** | Yes (open browser console) | No |
| **Speed** | Immediate | Requires a network round-trip |

A malicious user can bypass frontend validation entirely (just use `curl` or Postman). Backend validation is the real safety net.

### Frontend — Zod Schema

```typescript
mobile: z.string().min(10, 'Mobile number must be at least 10 digits'),
```

As soon as the user moves away from the mobile field, they see the error message immediately.

### Backend — Jakarta Bean Validation

```java
@NotBlank(message = "First name is required")
@Email(message = "Must be a valid email format")
@Pattern(regexp = "^[6-9]\\d{9}$", message = "Must be valid 10-digit mobile")
@Positive(message = "Salary must be greater than 0")
```

These annotations are on the `EmployeeRequest` DTO. When the controller receives a request with `@Valid`, Spring runs all these checks before any business logic runs.

---

## 10. Soft Delete — Why We Don't Really Delete

### The Problem with Hard Delete

When you do `DELETE FROM employees WHERE id = 5`, that row is **gone forever**. In a real HR system, this is dangerous:

- Legal compliance (many countries require employee records to be kept for years)
- Audit trails (who was employed when?)
- Accidental deletion recovery

### What Is Soft Delete?

Instead of deleting the row, we **mark it as deleted** using a boolean flag:

```java
// In EmployeeRepository.java
@Modifying
@Query("UPDATE Employee e SET e.deleted = true WHERE e.id = :id")
int softDelete(Long id);
```

```java
// In Employee.java entity
@Column(nullable = false)
@Builder.Default
private Boolean deleted = false; // Default: not deleted
```

The row stays in the database. The frontend never sees it because the list query filters out `deleted = true` records.

**Result:**
- User thinks the employee is deleted
- Data is preserved in database
- Can be restored if needed
- Appears in audit logs

### The `active` Flag (Different from `deleted`)

There are two separate booleans in this system:

| Flag | Meaning | Effect |
|------|---------|--------|
| `deleted = true` | Employee has been terminated/removed | Completely hidden from all lists |
| `active = false` | Employee is on leave or temporarily inactive | Still appears but shown as "On Leave" status |

This is how the `normalizeEmployee()` function in the frontend maps them:

```typescript
// api.ts
if (emp.active === true && emp.deleted === false)  -> status = 'ACTIVE'
if (emp.active === false && emp.deleted === false) -> status = 'ON_LEAVE'
if (emp.active === false && emp.deleted === true)  -> status = 'TERMINATED'
```

---

## 11. Auto-Generated Employee IDs

### The Business Requirement

Every employee needs a unique, human-readable ID like `EMP001`, `EMP002`, `EMP021`. HR staff refer to employees by these codes in emails and documents.

### How It Works

```java
// EmployeeService.java
private String generateNextEmployeeCode() {
    // 1. Get the highest existing code from the database
    Optional<String> latestCode = employeeRepository.findLatestEmployeeCode();

    int nextNumber = 1; // Default for first employee

    if (latestCode.isPresent()) {
        // 2. Parse the number out of "EMP021" -> 21
        Pattern pattern = Pattern.compile("^EMP(\\d+)$");
        Matcher matcher = pattern.matcher(latestCode.get());

        if (matcher.matches()) {
            nextNumber = Integer.parseInt(matcher.group(1)) + 1; // 21 + 1 = 22
        }
    }

    // 3. Format as EMP022 (zero-padded to 3 digits minimum)
    return String.format("EMP%03d", nextNumber); // -> "EMP022"
}
```

**The Database Query:**
```java
@Query("SELECT e.employeeCode FROM Employee e ORDER BY e.id DESC LIMIT 1")
Optional<String> findLatestEmployeeCode();
```

### On the Frontend

The form fetches the next code when loading in create mode, and shows it as a **read-only** field:

```typescript
// EmployeeForm.tsx
useEffect(() => {
    if (!isEditMode) {
        const fetchNextCode = async () => {
            const nextCode = await employeeService.getNextCode(); // GET /api/employees/next-code
            setValue('employeeCode', nextCode); // Pre-fill the read-only field
        };
        fetchNextCode();
    }
}, [isEditMode]);
```

```tsx
<input
    {...register('employeeCode')}
    readOnly  // User cannot change it
    className="... cursor-not-allowed"
/>
```

---

## 12. The Mock Fallback System

### The Problem

While developing the frontend, the backend might not be running (e.g., you haven't set up PostgreSQL yet, or you're just working on UI design). Without a backend, every API call fails and the entire app is unusable.

### The Solution: Mock Mode

In `api.ts`, there's a complete in-memory "fake database" with sample employees:

```typescript
// When the backend is unreachable, use this data instead:
const INITIAL_MOCK_EMPLOYEES: Employee[] = [
    { id: 16, employeeCode: 'EMP016', firstName: 'Siddharth', ... },
    { id: 1, employeeCode: 'EMP-2022-042', firstName: 'Sarah', ... },
    // ...
];
```

Every service method checks if the backend is reachable before making a real API call:

```typescript
getAll: async (params) => {
    if (isUsingMockFallback()) {
        // Return mock data immediately, no network call
        return { content: mockEmployees, totalPages: 1, ... };
    }
    // Real API call
    const res = await api.get('/employees', { params });
    return res.data;
}
```

The detection works via an Axios response interceptor. When a network error occurs (backend not running), all subsequent calls automatically use mock data. The mock data is also persisted in `localStorage`, so additions/edits in demo mode survive page refreshes.

---

## 13. Common Bugs and Lessons Learned

### Bug #1: The Designation Round-Trip Problem (The 500 Error)

**What happened:** Editing any employee threw a 500 Internal Server Error.

**Root cause:** The `normalizeEmployee()` function in the frontend was transforming the designation enum:
```typescript
// Before (broken): SOFTWARE_ENGINEER -> "SOFTWARE ENGINEER"
designation: emp.designation ? String(emp.designation).replace(/_/g, ' ') : 'Employee',
```

When the edit form loaded, it pre-filled the designation dropdown with `"SOFTWARE ENGINEER"`. The dropdown options were `"SOFTWARE_ENGINEER"` (with underscores). React Hook Form then submitted `"SOFTWARE ENGINEER"` to the backend.

Spring Boot tried to deserialize `"SOFTWARE ENGINEER"` into the `DesignationType` Java enum — which has a value `SOFTWARE_ENGINEER`. No match -> `IllegalArgumentException` -> 500.

**The fix:**
```typescript
// After: keep the raw enum value for data, only transform for display
designation: emp.designation ? String(emp.designation).toUpperCase() : 'SOFTWARE_ENGINEER',
```

Then add the human-readable transform only at the **render callsite**:
```tsx
{emp.designation.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
// SOFTWARE_ENGINEER -> "Software Engineer"
```

**Lesson:** Data transformation for display must never mutate the actual data value stored in state. Keep raw values in state; transform only when rendering.

### Bug #2: Treating Active Status Toggle as the Root Cause

**What happened:** The user reported that "changing an employee to active status fails with 500."

**What actually happened:** *Every* edit was failing, but active toggle was the most frequently tested action — making it appear to be the specific cause.

**Lesson:** When debugging, reproduce the bug with multiple variations before narrowing in on the specific trigger.

### Bug #3: Smart Duplicate Detection

In `updateEmployee`, the check for duplicate email must *exclude the employee being edited*:

```java
// WRONG — would always flag the employee as a duplicate of themselves:
if (employeeRepository.existsByEmail(request.getEmail())) { ... }

// CORRECT — excludes the current employee's ID from the check:
if (employeeRepository.existsByEmailAndIdNot(request.getEmail(), id)) { ... }
```

If employee #5 has email `ravi@co.com`, and you're editing employee #5 without changing the email, the first version would incorrectly say "email already exists". The second version correctly ignores that match.

---

## 14. Folder Structure Explained

```
employee-crud/
|
+-- employee-backend/               Spring Boot Java project
|   +-- src/main/java/com/example/ems/
|       +-- EmsApplication.java     Entry point - starts the server
|       +-- config/                 CORS, security configuration
|       +-- controller/             HTTP endpoint definitions
|       |   +-- AuthController.java     /api/auth/login
|       |   +-- EmployeeController.java /api/employees/*
|       +-- dto/                    Request/Response data shapes
|       |   +-- EmployeeRequest.java    Form input shape
|       |   +-- EmployeeResponse.java   API output shape
|       |   +-- PageResponse.java       Paginated list wrapper
|       +-- entity/                 Database table mappings
|       |   +-- Employee.java           The employees table
|       |   +-- DepartmentType.java     Enum: IT, HR, FINANCE...
|       |   +-- DesignationType.java    Enum: SOFTWARE_ENGINEER...
|       |   +-- GenderType.java         Enum: MALE, FEMALE
|       +-- exception/              Error handling
|       |   +-- GlobalExceptionHandler.java  Catches all errors
|       |   +-- DuplicateFieldException.java  409 Conflict
|       |   +-- ResourceNotFoundException.java  404 Not Found
|       +-- repository/             Database query interface
|       |   +-- EmployeeRepository.java
|       +-- security/               JWT token logic
|       +-- service/                Business logic
|           +-- EmployeeService.java
|
+-- employee-frontend/              React TypeScript project
|   +-- src/
|       +-- components/             UI building blocks
|       |   +-- Dashboard.tsx       Home stats page
|       |   +-- DeleteModal.tsx     Confirmation popup
|       |   +-- EmployeeForm.tsx    Add / Edit form
|       |   +-- EmployeeList.tsx    Searchable table
|       |   +-- EmployeeProfile.tsx View single employee
|       |   +-- Layout.tsx          Sidebar + topbar shell
|       |   +-- Login.tsx           Login page
|       |   +-- Toast.tsx           Notification system
|       +-- services/
|       |   +-- api.ts              All HTTP calls + mock fallback
|       +-- types.ts                TypeScript type definitions
|       +-- App.tsx                 Route definitions
|
+-- analysis.md                     This file
```

---

## 15. Glossary

| Term | Plain English Definition |
|------|--------------------------|
| **API** | A set of rules for how two programs talk to each other. Like a menu at a restaurant — you don't cook the food yourself, you just order from the menu. |
| **REST** | A style of API design using standard HTTP verbs (GET, POST, PUT, DELETE) and URLs. |
| **JSON** | A text format for data that both humans and computers can read. `{"name": "Ravi", "age": 29}` |
| **HTTP** | The protocol (language rules) used to transfer data on the web. |
| **JWT** | A signed token that proves your identity without the server needing to store session data. |
| **Enum** | A variable that can only hold one of a predefined set of values. Like a dropdown with fixed options. |
| **Entity** | A Java class that maps to a database table. Each instance = one row. |
| **DTO** | A plain object used to carry data between layers, without business logic. |
| **JPA/Hibernate** | A framework that lets you write Java objects instead of SQL. It translates for you. |
| **Repository** | The layer responsible for talking to the database. |
| **Component** | A reusable piece of UI in React. Like a LEGO brick — you build the whole page from small pieces. |
| **State** | Data inside a component that can change. When it changes, the component re-renders. |
| **Hook** | A special React function (starts with `use`) that lets you use state and other features in functional components. |
| **Soft Delete** | Marking a database row as deleted without actually removing it. The data is preserved but hidden. |
| **CORS** | A browser security rule that blocks web pages from making requests to a different domain/port. The backend must explicitly allow the frontend's origin. |
| **Pagination** | Breaking a large list into "pages". Instead of loading all 500 employees at once, load 10 at a time for performance. |
| **Lombok** | A Java library that generates boilerplate code (getters, setters, constructors) automatically at compile time. |
| **Interceptor** | Code that runs automatically before or after every HTTP request/response. Used here for auth token injection. |
| **Validation** | Checking that input data meets your rules before processing it. |
| **Mock Data** | Fake data used for testing or when the real backend isn't available. |
| **Port** | A number that identifies which "door" on a computer a service is listening on. This project uses 8080 (backend) and 5173 (frontend). |
| **TypeScript** | JavaScript with type annotations. Catches bugs at compile time instead of at runtime. |
| **Schema** | A definition of what shape data must have. Like a form template that says "first name is required, salary must be a number". |

---

*Last updated: July 2026 | Project: Employee Management System (EMS)*
