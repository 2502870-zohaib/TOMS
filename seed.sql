-- TOMS Database Seed Script
-- Run this in your Supabase SQL Editor to populate your tables with initial tactical test data.

-- 1. Insert Operational Area
INSERT INTO operational_areas (id, name, description, status, center_lat, center_lng, polygon_coordinates)
VALUES (
    'TRN-01', 
    'Sector Alpha Plotting Grid', 
    'Mountainous perimeter acting as a natural boundary. Strategic high ground for observation.', 
    'Active', 
    33.684400, 
    73.047900, 
    '[]'
) ON CONFLICT (id) DO NOTHING;

-- 2. Insert Default Commander User
INSERT INTO users (id, personnel_id, name, email, role, rank, status)
VALUES (
    'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
    'CMD-001',
    'Brigadier Ahmed Khan',
    'ahmed.khan@toms.mil',
    'Commander',
    'Brigadier',
    'Active'
) ON CONFLICT (personnel_id) DO NOTHING;

-- 3. Insert Initial Teams
INSERT INTO teams (id, name, branch, status, field_commander_id, team_size, vehicle_name, vehicle_count, assigned_mission_id)
VALUES 
('T-101', 'Alpha Strike Unit', 'Armored', 'Active', 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 12, 'Al-Khalid', 3, 'MSN-001'),
('T-102', 'Bravo Recon', 'Recon', 'Standby', 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 8, 'Humvee', 2, NULL),
('T-103', 'Charlie Armored', 'Armored', 'Active', 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 16, 'Al-Zarrar', 4, 'MSN-001'),
('T-104', 'Delta SSG', 'Infantry', 'Active', 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 10, 'Mi-17', 1, 'MSN-003')
ON CONFLICT (id) DO NOTHING;

-- 4. Insert Initial Vehicles
INSERT INTO vehicles (id, type, category, name, team_id)
VALUES
('V-101', 'Al-Khalid Tank', 'Ground Heavy Vehicle', 'Al-Khalid', 'T-101'),
('V-102', 'Humvee Scout', 'Ground Light Vehicle', 'Humvee', 'T-102'),
('V-103', 'Al-Zarrar Tank', 'Ground Heavy Vehicle', 'Al-Zarrar', 'T-103'),
('V-104', 'Mi-17 Transport', 'Helicopter', 'Mi-17', 'T-104')
ON CONFLICT (id) DO NOTHING;

-- 5. Insert Initial Personnel
INSERT INTO personnel (personnel_id, name, rank, role_type, status, team_id, assigned_vehicle_id, assigned_role, special_role, specialization)
VALUES
('P-101', 'Capt. Ahmed Khan', 'Captain', 'Commander', 'Active', 'T-101', 'V-101', 'Tank Commander', 'Regiment Commander', 'Tank Warfare'),
('P-102', 'Lt. Usman Tariq', 'Lieutenant', 'Commander', 'Active', 'T-102', 'V-102', 'Driver', 'Scout Leader', 'Surveillance'),
('P-103', 'Maj. Bilal Ahmed', 'Major', 'Commander', 'Active', 'T-103', 'V-103', 'Tank Commander', 'Squadron Commander', 'Armored Tactics'),
('P-104', 'Capt. Hamza Malik', 'Captain', 'Commander', 'Active', 'T-104', 'V-104', 'Passenger', 'SSG Leader', 'Special Ops')
ON CONFLICT (personnel_id) DO NOTHING;

-- 6. Insert Initial Missions
INSERT INTO missions (id, name, type, status, priority, threat_level, area_id, op_commander_id, objective, progress)
VALUES
('MSN-001', 'Operation Iron Shield', 'Attack', 'Active', 'High', 'High', 'TRN-01', 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 'Neutralize enemy artillery positions and secure the forward operational base.', 45),
('MSN-002', 'Night Hawk Patrol', 'Patrol', 'Pending', 'Medium', 'Medium', 'TRN-01', 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 'Conduct perimeter surveillance along the northern boundary.', 0)
ON CONFLICT (id) DO NOTHING;

-- 7. Insert Initial Assignments
INSERT INTO assignments (id, name, mission_id, team_id, status, progress, objective)
VALUES
('ASG-004', 'Secure Sector Bravo', 'MSN-001', 'T-101', 'In Progress', 35, 'Neutralize anti-air emplacements in Sector Bravo prior to main assault.')
ON CONFLICT (id) DO NOTHING;

-- 8. Insert Initial Incidents
INSERT INTO incidents (id, title, severity, status, mission_id, location, reported_by, description, reported_at)
VALUES
('INC-104', 'Unauthorized Drone Activity', 'High', 'Investigating', 'MSN-001', 'Sector 4G', 'Operator Alpha', 'Unidentified drone spotted hovering near Sector 4G perimeter. Immediate investigation required.', CURRENT_TIMESTAMP - INTERVAL '1 hour'),
('INC-105', 'Supply Line Interruption', 'Medium', 'Reported', NULL, 'Route B-7', 'Logistics Command', 'Convoy route blocked due to unexpected terrain damage. Rerouting necessary.', CURRENT_TIMESTAMP - INTERVAL '2 hours')
ON CONFLICT (id) DO NOTHING;
