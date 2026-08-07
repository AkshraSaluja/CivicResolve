-- Migration: Add user status/approval fields and complaint resolution fields
-- Description: Adds status, approved_by, approved_at to users table, and resolution_image_url, resolution_notes to complaints table.

-- Add status and approval tracking to users
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected')),
    ADD COLUMN IF NOT EXISTS approved_by UUID DEFAULT NULL REFERENCES users(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ DEFAULT NULL;

-- Create index on status for faster filtering of pending officers
CREATE INDEX IF NOT EXISTS idx_users_status ON users (status);
CREATE INDEX IF NOT EXISTS idx_users_role_status ON users (role, status);

-- Add resolution fields to complaints
ALTER TABLE complaints
    ADD COLUMN IF NOT EXISTS resolution_image_url TEXT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS resolution_notes TEXT DEFAULT NULL;
