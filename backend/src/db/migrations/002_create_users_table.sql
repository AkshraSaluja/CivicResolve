-- Migration: Create Users Table
-- Description: Enables uuid-ossp extension, creates users table, and adds index on role.

-- Enable uuid-ossp extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'officer', 'admin')),
    department VARCHAR(50) DEFAULT NULL, -- Nullable, e.g., 'roads'/'sanitation' (mainly for officers)
    phone VARCHAR(20) DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index on role
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
