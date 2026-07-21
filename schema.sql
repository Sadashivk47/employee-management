-- ==========================================
-- Database Initialization Script for Neon/PostgreSql
-- Run this script in the Neon SQL Editor or pgAdmin before launching the backend.
-- ==========================================

-- 1. Create native custom enums if they do not exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'gender_type') THEN
        CREATE TYPE gender_type AS ENUM ('MALE', 'FEMALE');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'department_type') THEN
        CREATE TYPE department_type AS ENUM ('IT', 'HR', 'FINANCE', 'MARKETING', 'OPERATIONS');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'designation_type') THEN
        CREATE TYPE designation_type AS ENUM ('SOFTWARE_ENGINEER', 'SENIOR_ENGINEER', 'MANAGER', 'HR_EXECUTIVE', 'ACCOUNTANT');
    END IF;
END $$;

-- 2. Create users table
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL
);

-- 3. Create employees table
CREATE TABLE IF NOT EXISTS employees (
    id BIGSERIAL PRIMARY KEY,
    employee_code VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    mobile VARCHAR(10) NOT NULL,
    gender gender_type NOT NULL,
    dob DATE NOT NULL,
    department department_type NOT NULL,
    designation designation_type NOT NULL,
    salary DECIMAL(19, 2) NOT NULL,
    joining_date DATE NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    address TEXT,
    photo_url VARCHAR(255),
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Seed default admin user (username: admin / password: admin123)
-- The password hash below corresponds to the BCrypt hash of "admin123"
INSERT INTO users (username, password_hash, role)
VALUES ('admin', '$2a$10$83CclXksU6.NptC0ZqfUReaXlhZgIeC2qsn33C/V78Zsw4NteP/aK', 'ADMIN')
ON CONFLICT (username) DO NOTHING;
