-- Migration: Add AI Columns to Complaints
-- Description: Adds columns to store AI classification, confidence score, duplicate status, and reference to the original complaint.

ALTER TABLE complaints
    ADD COLUMN IF NOT EXISTS ai_category VARCHAR(30) DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS ai_confidence REAL DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS is_duplicate BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS duplicate_of UUID DEFAULT NULL REFERENCES complaints(id) ON DELETE SET NULL;

-- Index for optimizing duplicate lookups
CREATE INDEX IF NOT EXISTS idx_complaints_duplicate_of ON complaints (duplicate_of);
