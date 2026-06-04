import fs from "fs";
import path from "path";

// Read environment variables
const envPath = path.resolve(process.cwd(), ".env");
if (!fs.existsSync(envPath)) {
  console.error("❌ Error: .env file not found");
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, "utf8");
const urlMatch = envContent.match(/VITE_SUPABASE_URL=(.*)/);
const keyMatch = envContent.match(/VITE_SUPABASE_ANON_KEY=(.*)/);

const supabaseUrl = urlMatch[1].trim();
const supabaseAnonKey = keyMatch[1].trim();

console.log("⚡ TOMS Rest-Seeder: Unified VARCHAR Mode connecting to " + supabaseUrl);

const headers = {
  "apikey": supabaseAnonKey,
  "Authorization": `Bearer ${supabaseAnonKey}`,
  "Content-Type": "application/json",
  "Prefer": "resolution=merge-duplicates"
};

async function upsert(table, data) {
  try {
    const url = `${supabaseUrl}/rest/v1/${table}`;
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      const errText = await response.text();
      let errObj = {};
      try { errObj = JSON.parse(errText); } catch(e) {}
      if (table === "users" && (errObj.code === "PGRST204" || errText.includes("password"))) {
        console.warn("⚠️ Supabase 'password' column missing. Retrying user seeding without password...");
        const cleanData = Array.isArray(data)
          ? data.map(({ password, ...rest }) => rest)
          : (() => { const { password, ...rest } = data; return rest; })();
          
        const retryResponse = await fetch(url, {
          method: "POST",
          headers,
          body: JSON.stringify(cleanData)
        });
        if (!retryResponse.ok) {
          console.error(`❌ Retry error seeding table '${table}':`, await retryResponse.text());
        } else {
          console.log(`✅ Table '${table}' populated (without password field).`);
        }
      } else {
        console.error(`❌ Error seeding table '${table}':`, errText);
      }
    } else {
      console.log(`✅ Table '${table}' populated.`);
    }
  } catch (err) {
    console.error(`❌ Connection failure seeding '${table}':`, err);
  }
}

async function runSeed() {
  console.log("\n🚀 Populating Unified VARCHAR Tactical Data in Supabase...");

  // 1. Seed Operational Area
  await upsert("operational_areas", {
    id: "TRN-01",
    name: "Sector Alpha Command Grid",
    description: "Mountainous border perimeter under active command surveillance.",
    status: "Active",
    center_lat: 33.6844,
    center_lng: 73.0479,
    polygon_coordinates: JSON.stringify([
      [33.72, 73.0],
      [33.72, 73.1],
      [33.64, 73.1],
      [33.64, 73.0]
    ])
  });

  // 2. Seed Default Commander User (CMD-001)
  await upsert("users", {
    id: "CMD-001",
    personnel_id: "CMD-001",
    name: "Brigadier Ahmed Khan",
    email: "ahmed.khan@toms.mil",
    password: "AhmedKhan2026",
    role: "Commander",
    rank: "Brigadier",
    status: "Active"
  });

  // 3. Seed Initial Missions
  await upsert("missions", [
    {
      id: "MSN-001",
      name: "Operation Iron Shield",
      type: "Attack",
      status: "Active",
      priority: "High",
      threat_level: "High",
      area_id: "TRN-01",
      op_commander_id: "CMD-001",
      objective: "Neutralize anti-air emplacements and secure the forward operational base.",
      progress: 45
    },
    {
      id: "MSN-002",
      name: "Operation Border Vigil",
      type: "Patrol",
      status: "Pending",
      priority: "Medium",
      threat_level: "Medium",
      area_id: "TRN-01",
      op_commander_id: "CMD-001",
      objective: "Conduct perimeter surveillance along the northern ridge.",
      progress: 0
    }
  ]);

  // 4. Seed Teams (T-101 for Tanks, R-101 for Recon)
  await upsert("teams", [
    {
      id: "T-101",
      name: "Alpha Strike Unit",
      branch: "Armored",
      secondary_type: "Armored Unit",
      status: "Active",
      field_commander_id: "CMD-001",
      team_size: 12,
      vehicle_name: "Al-Khalid Tank",
      vehicle_count: 3,
      assigned_mission_id: "MSN-001"
    },
    {
      id: "R-101",
      name: "Bravo Recon",
      branch: "Recon",
      secondary_type: "Scout Team",
      status: "Standby",
      field_commander_id: "CMD-001",
      team_size: 8,
      vehicle_name: "Humvee",
      vehicle_count: 2,
      assigned_mission_id: null
    }
  ]);

  // 5. Seed Vehicles (V-101, V-102 etc.)
  await upsert("vehicles", [
    { id: "V-101", type: "Al-Khalid Tank", category: "Ground Heavy Vehicle", name: "Al-Khalid Tank 1", team_id: "T-101" },
    { id: "V-102", type: "Al-Khalid Tank", category: "Ground Heavy Vehicle", name: "Al-Khalid Tank 2", team_id: "T-101" },
    { id: "V-103", type: "Al-Khalid Tank", category: "Ground Heavy Vehicle", name: "Al-Khalid Tank 3", team_id: "T-101" },
    { id: "V-104", type: "Humvee Light Scout", category: "Ground Light Vehicle", name: "Humvee Scout 1", team_id: "R-101" },
    { id: "V-105", type: "Humvee Light Scout", category: "Ground Light Vehicle", name: "Humvee Scout 2", team_id: "R-101" }
  ]);

  // 6. Seed Full Crew Personnel (Commanders, Gunners, Drivers, Scouts)
  // All id columns use clean P-xxx sequential formats directly!
  const fullCrew = [
    // --- T-101: TANK 1 CREW ---
    {
      id: "P-101",
      personnel_id: "P-101",
      name: "Lt. Col. Usman Tariq",
      rank: "Lieutenant Colonel",
      role_type: "Commander",
      status: "Active",
      team_id: "T-101",
      assigned_vehicle_id: "V-101",
      assigned_role: "Tank Commander",
      special_role: "Regiment Commander",
      specialization: "Armored Warfare"
    },
    {
      id: "P-103",
      personnel_id: "P-103",
      name: "Capt. Tariq Mahmood",
      rank: "Captain",
      role_type: "Operator",
      status: "Active",
      team_id: "T-101",
      assigned_vehicle_id: "V-101",
      assigned_role: "Gunner",
      special_role: null,
      specialization: "Laser Range Finding"
    },
    {
      id: "P-104",
      personnel_id: "P-104",
      name: "Sub. Muhammad Asif",
      rank: "Subedar",
      role_type: "Operator",
      status: "Active",
      team_id: "T-101",
      assigned_vehicle_id: "V-101",
      assigned_role: "Driver",
      special_role: null,
      specialization: "Heavy Maneuvers"
    },

    // --- T-101: TANK 2 CREW ---
    {
      id: "P-105",
      personnel_id: "P-105",
      name: "Maj. Faisal Shah",
      rank: "Major",
      role_type: "Commander",
      status: "Active",
      team_id: "T-101",
      assigned_vehicle_id: "V-102",
      assigned_role: "Tank Commander",
      special_role: "Squadron Leader",
      specialization: "Tactical Maneuvers"
    },
    {
      id: "P-106",
      personnel_id: "P-106",
      name: "Lt. Adnan Malik",
      rank: "Lieutenant",
      role_type: "Operator",
      status: "Active",
      team_id: "T-101",
      assigned_vehicle_id: "V-102",
      assigned_role: "Gunner",
      special_role: null,
      specialization: "Ballistics"
    },
    {
      id: "P-107",
      personnel_id: "P-107",
      name: "Hav. Sajid Khan",
      rank: "Havildar",
      role_type: "Operator",
      status: "Active",
      team_id: "T-101",
      assigned_vehicle_id: "V-102",
      assigned_role: "Driver",
      special_role: null,
      specialization: "Rough Terrain Driving"
    },

    // --- T-101: TANK 3 CREW ---
    {
      id: "P-108",
      personnel_id: "P-108",
      name: "Maj. Bilal Lodhi",
      rank: "Major",
      role_type: "Commander",
      status: "Active",
      team_id: "T-101",
      assigned_vehicle_id: "V-103",
      assigned_role: "Tank Commander",
      special_role: "Troop Leader",
      specialization: "Combat Operations"
    },
    {
      id: "P-109",
      personnel_id: "P-109",
      name: "Lt. Kamran Vance",
      rank: "Lieutenant",
      role_type: "Operator",
      status: "Active",
      team_id: "T-101",
      assigned_vehicle_id: "V-103",
      assigned_role: "Gunner",
      special_role: null,
      specialization: "Heavy Armaments"
    },
    {
      id: "P-110",
      personnel_id: "P-110",
      name: "Hav. Nadeem Akhtar",
      rank: "Havildar",
      role_type: "Operator",
      status: "Active",
      team_id: "T-101",
      assigned_vehicle_id: "V-103",
      assigned_role: "Driver",
      special_role: null,
      specialization: "Night Driving"
    },

    // --- R-101: HUMVEE 1 CREW ---
    {
      id: "P-102",
      personnel_id: "P-102",
      name: "Maj. Bilal Ahmed",
      rank: "Major",
      role_type: "Commander",
      status: "Active",
      team_id: "R-101",
      assigned_vehicle_id: "V-104",
      assigned_role: "Scout Leader",
      special_role: "Squadron Commander",
      specialization: "Surveillance"
    },
    {
      id: "P-111",
      personnel_id: "P-111",
      name: "Lt. Omer Farooq",
      rank: "Lieutenant",
      role_type: "Operator",
      status: "Active",
      team_id: "R-101",
      assigned_vehicle_id: "V-104",
      assigned_role: "Gunner",
      special_role: null,
      specialization: "Machine Gunner"
    },
    {
      id: "P-112",
      personnel_id: "P-112",
      name: "Naik Haris Butt",
      rank: "Naik",
      role_type: "Operator",
      status: "Active",
      team_id: "R-101",
      assigned_vehicle_id: "V-104",
      assigned_role: "Driver",
      special_role: null,
      specialization: "Off-Road Scapes"
    },

    // --- R-101: HUMVEE 2 CREW ---
    {
      id: "P-113",
      personnel_id: "P-113",
      name: "Capt. Zain Shah",
      rank: "Captain",
      role_type: "Commander",
      status: "Active",
      team_id: "R-101",
      assigned_vehicle_id: "V-105",
      assigned_role: "Scout Leader",
      special_role: null,
      specialization: "Pathfinding"
    },
    {
      id: "P-114",
      personnel_id: "P-114",
      name: "Sub. Khurram Shahzad",
      rank: "Subedar",
      role_type: "Operator",
      status: "Active",
      team_id: "R-101",
      assigned_vehicle_id: "V-105",
      assigned_role: "Gunner",
      special_role: null,
      specialization: "Heavy Machine Guns"
    },
    {
      id: "P-115",
      personnel_id: "P-115",
      name: "Naik Yasir Awan",
      rank: "Naik",
      role_type: "Operator",
      status: "Active",
      team_id: "R-101",
      assigned_vehicle_id: "V-105",
      assigned_role: "Driver",
      special_role: null,
      specialization: "Recon Maneuvers"
    }
  ];

  await upsert("personnel", fullCrew);

  // 7. Seed Initial Assignments
  await upsert("assignments", {
    id: "ASG-004",
    name: "Secure Sector Bravo",
    mission_id: "MSN-001",
    team_id: "T-101",
    status: "In Progress",
    progress: 35,
    objective: "Neutralize anti-air emplacements in Sector Bravo prior to main assault."
  });

  // 8. Seed Initial Incidents
  await upsert("incidents", [
    {
      id: "INC-104",
      title: "Unauthorized Drone Activity",
      severity: "High",
      status: "Investigating",
      mission_id: "MSN-001",
      location: "Sector 4G",
      reported_by: "Operator Alpha",
      description: "Unidentified drone spotted hovering near Sector 4G perimeter. Immediate investigation required."
    },
    {
      id: "INC-105",
      title: "Perimeter Trespass Spotted",
      severity: "Medium",
      status: "Reported",
      mission_id: null,
      location: "Outpost Ridge 3",
      reported_by: "Sentinel Echo",
      description: "Thermal detection of unidentified movement near fence perimeter. Rerouting recon patrols."
    }
  ]);

  // 9. Seed Initial Tactical Markers
  await upsert("tactical_markers", [
    { id: "M-1", type: "friendly_base", name: "Alpha HQ Base", lat: 33.684400, lng: 73.047900, area_id: "TRN-01" },
    { id: "M-2", type: "enemy_area", name: "Hostile Emplacement", lat: 33.704400, lng: 73.067900, area_id: "TRN-01" },
    { id: "M-3", type: "checkpoint", name: "Gate Delta-1", lat: 33.664400, lng: 73.027900, area_id: "TRN-01" }
  ]);

  console.log("\n🎉 LIVE VARCHAR DATABASE SEEDING COMPLETED SUCCESSFULLY!");
}

runSeed();
