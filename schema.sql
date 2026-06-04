-- TOMS Simplified Database Schema Migration Script
-- This script changes ALL UUID columns to VARCHAR so we can use clean tactical display IDs (like U-101, P-101, T-101) directly.
-- WARNING: Running this will drop old tables to perform a clean recreation.

DROP TABLE IF EXISTS vehicles CASCADE;
DROP TABLE IF EXISTS tactical_markers CASCADE;
DROP TABLE IF EXISTS incidents CASCADE;
DROP TABLE IF EXISTS assignments CASCADE;
DROP TABLE IF EXISTS missions CASCADE;
DROP TABLE IF EXISTS personnel CASCADE;
DROP TABLE IF EXISTS teams CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS operational_areas CASCADE;

-- 1. Create Operational Areas (Terrain Maps)
CREATE TABLE operational_areas (
    id VARCHAR PRIMARY KEY,
    name VARCHAR NOT NULL,
    description TEXT,
    status VARCHAR DEFAULT 'Active',
    center_lat DECIMAL(9,6) NOT NULL,
    center_lng DECIMAL(9,6) NOT NULL,
    polygon_coordinates TEXT
);

-- 2. Create Users Table (VARCHAR PRIMARY KEY)
CREATE TABLE users (
    id VARCHAR PRIMARY KEY,
    personnel_id VARCHAR UNIQUE NOT NULL,
    name VARCHAR NOT NULL,
    email VARCHAR UNIQUE NOT NULL,
    password VARCHAR,
    role VARCHAR NOT NULL,
    rank VARCHAR NOT NULL,
    status VARCHAR DEFAULT 'Active'
);

CREATE TABLE teams (
    id VARCHAR PRIMARY KEY,
    name VARCHAR NOT NULL,
    branch VARCHAR NOT NULL,
    secondary_type VARCHAR,
    status VARCHAR NOT NULL,
    field_commander_id VARCHAR REFERENCES users(id) ON DELETE SET NULL,
    team_size INTEGER NOT NULL,
    vehicle_name VARCHAR,
    vehicle_count INTEGER DEFAULT 0,
    assigned_mission_id VARCHAR
);

-- 4. Create Personnel Table (VARCHAR PRIMARY KEY)
CREATE TABLE personnel (
    id VARCHAR PRIMARY KEY,
    personnel_id VARCHAR UNIQUE NOT NULL,
    name VARCHAR NOT NULL,
    rank VARCHAR NOT NULL,
    role_type VARCHAR NOT NULL,
    status VARCHAR DEFAULT 'Active',
    team_id VARCHAR REFERENCES teams(id) ON DELETE SET NULL,
    assigned_vehicle_id VARCHAR,
    assigned_role VARCHAR,
    special_role VARCHAR,
    specialization VARCHAR
);

-- 5. Create Missions
CREATE TABLE missions (
    id VARCHAR PRIMARY KEY,
    name VARCHAR NOT NULL,
    type VARCHAR NOT NULL,
    status VARCHAR NOT NULL,
    priority VARCHAR NOT NULL,
    threat_level VARCHAR NOT NULL,
    area_id VARCHAR REFERENCES operational_areas(id) ON DELETE SET NULL,
    op_commander_id VARCHAR REFERENCES users(id) ON DELETE SET NULL,
    objective TEXT,
    progress INTEGER DEFAULT 0
);

-- 6. Create Assignments
CREATE TABLE assignments (
    id VARCHAR PRIMARY KEY,
    name VARCHAR NOT NULL,
    mission_id VARCHAR REFERENCES missions(id) ON DELETE CASCADE,
    team_id VARCHAR REFERENCES teams(id) ON DELETE SET NULL,
    status VARCHAR NOT NULL,
    progress INTEGER DEFAULT 0,
    objective TEXT,
    deadline TIMESTAMP
);

-- 7. Create Incidents
CREATE TABLE incidents (
    id VARCHAR PRIMARY KEY,
    title VARCHAR NOT NULL,
    severity VARCHAR NOT NULL,
    status VARCHAR NOT NULL,
    mission_id VARCHAR REFERENCES missions(id) ON DELETE SET NULL,
    location VARCHAR NOT NULL,
    reported_by VARCHAR,
    description TEXT,
    reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Create Tactical Markers
CREATE TABLE tactical_markers (
    id VARCHAR PRIMARY KEY,
    type VARCHAR NOT NULL,
    name VARCHAR NOT NULL,
    lat DECIMAL(9,6) NOT NULL,
    lng DECIMAL(9,6) NOT NULL,
    area_id VARCHAR REFERENCES operational_areas(id) ON DELETE CASCADE
);

-- 9. Create Vehicles Config
CREATE TABLE vehicles (
    id VARCHAR PRIMARY KEY,
    type VARCHAR NOT NULL,
    category VARCHAR NOT NULL,
    name VARCHAR NOT NULL,
    team_id VARCHAR REFERENCES teams(id) ON DELETE CASCADE
);
