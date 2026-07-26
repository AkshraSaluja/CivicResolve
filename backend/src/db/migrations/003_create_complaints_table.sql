-- Migration: Create Complaints Table
-- Description: Creates the complaints table with category, priority, status constraints, coordinates, and user references, along with appropriate indexes.

CREATE TABLE IF NOT EXISTS complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(30) NOT NULL CHECK (category IN ('pothole', 'garbage', 'streetlight', 'water_leak', 'sewage', 'illegal_dumping', 'other')),
    priority VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(20) NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'acknowledged', 'in_progress', 'resolved')),
    image_url TEXT DEFAULT NULL,
    location_address TEXT DEFAULT NULL,
    location_lat DOUBLE PRECISION DEFAULT NULL,
    location_lng DOUBLE PRECISION DEFAULT NULL,
    reported_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_to UUID DEFAULT NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for optimal querying
CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints (status);
CREATE INDEX IF NOT EXISTS idx_complaints_category ON complaints (category);
CREATE INDEX IF NOT EXISTS idx_complaints_priority ON complaints (priority);
CREATE INDEX IF NOT EXISTS idx_complaints_reported_by ON complaints (reported_by);
CREATE INDEX IF NOT EXISTS idx_complaints_assigned_to ON complaints (assigned_to);
