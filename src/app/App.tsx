import { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { Dashboard } from "./components/Dashboard";
import { OperationNameModal } from "./components/OperationNameModal";
import { OperationPage } from "./components/OperationPage";
import { LoginPage } from "./components/LoginPage";
import { TeamsManagement } from "./components/TeamsManagement";
import { TeamDetailPage } from "./components/TeamDetailPage";
import { AddNewTeam } from "./components/AddNewTeam";
import { MapPlanning } from "./components/MapPlanning";
import { MissionManagement } from "./components/MissionManagement";
import { AssignmentsManagement } from "./components/AssignmentsManagement";
import { UserProfilePage } from "./components/UserProfilePage";
import { IncidentManagement } from "./components/IncidentManagement";
import { SimulationDashboard } from "./components/SimulationDashboard";
import { ReportsDashboard } from "./components/ReportsDashboard";
import { SettingsPage } from "./components/SettingsPage";

import { UserData, OperationData, Team, Personnel, VehicleConfig } from "./types/core";
import { TacticalMission } from "./types/mission";
import { TacticalAssignment } from "./types/assignment";
import { TacticalIncident } from "./types/incident";
import { OperationalArea, TerrainMap, TacticalZone, TacticalRoute } from "./types/area";

// Import live Supabase client connector
import { supabase } from "./lib/supabaseClient";

// ==========================================================
// -- OFFLINE FALLBACK MOCK DATA (Only used if Supabase is unconfigured)
// ==========================================================
const fallbackTeams: Team[] = [
  {
    id: "T-101",
    name: "Alpha Strike Unit",
    leader: "Capt. Ahmed Khan",
    rank: "Captain",
    status: "Active",
    vehicle: "Al-Khalid Tank",
    assignedMission: "Border Surveillance",
    category: "Friendly",
    branch: "Armored",
    secondaryType: "Tank Regiment",
    vehicleCategory: "Ground Heavy Vehicle",
    vehicleName: "Al-Khalid",
    vehicleCount: 3,
    teamSize: 12,
  },
  {
    id: "T-102",
    name: "Bravo Recon",
    leader: "Lt. Usman Tariq",
    rank: "Lieutenant",
    status: "Standby",
    vehicle: "Humvee",
    assignedMission: "No Active Mission",
    category: "Friendly",
    branch: "Recon",
    secondaryType: "Scout Team",
    vehicleCategory: "Ground Light Vehicle",
    vehicleName: "Humvee",
    vehicleCount: 2,
    teamSize: 8,
  }
];

const fallbackMissions: TacticalMission[] = [
  {
    id: "MSN-001",
    name: "Operation Iron Shield",
    type: "Attack",
    threatLevel: "High",
    area: "Grid Sector Alpha",
    assignedUnitIds: ["T-101"],
    objective: "Neutralize enemy artillery positions and secure the forward operational base.",
    status: "Active",
    progress: 45,
    priorityLevel: "High",
    fuelStatus: 85,
    supplyStatus: 90,
    communicationStatus: "Optimal"
  }
];

const fallbackAssignments: TacticalAssignment[] = [
  {
    id: "ASG-004",
    name: "Secure Sector Bravo",
    missionId: "MSN-001",
    type: "Attack",
    assignedUnitIds: ["T-101"],
    threatLevel: "High",
    area: "Hill 402",
    objective: "Neutralize anti-air emplacements in Sector Bravo prior to main assault.",
    priority: "High",
    status: "In Progress",
    progress: 35,
    unitReadiness: 95
  }
];

const fallbackIncidents: TacticalIncident[] = [
  {
    id: "INC-104",
    title: "Unauthorized Drone Activity",
    description: "Unidentified drone spotted hovering near Sector 4G perimeter. Immediate investigation required.",
    severity: "High",
    status: "Investigating",
    location: "Sector 4G",
    reportedBy: "Operator Alpha",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    assignedMissionId: "MSN-001"
  }
];

const fallbackZones: TacticalZone[] = [
  {
    id: "Z-1",
    terrainId: "TRN-01",
    name: "Alpha Base",
    type: "Friendly Base",
    threatLevel: "Low",
    polygonCoordinates: [[33.7, 73.0], [33.7, 73.1], [33.6, 73.1], [33.6, 73.0]]
  }
];

// ==========================================================
// -- ACTIVE PRODUCTION SCHEMA (Initializes empty, populated by Supabase)
// ==========================================================
const initialTeams: Team[] = [];
const initialMissions: TacticalMission[] = [];
const initialAssignments: TacticalAssignment[] = [];
const initialIncidents: TacticalIncident[] = [];
const initialAreas: OperationalArea[] = [];
const initialTerrain: TerrainMap = {
  id: "TRN-01",
  name: "Sector Alpha Plotting Grid",
  centerLat: 33.6844,
  centerLng: 73.0479,
  zoomLevel: 11,
  polygonCoordinates: []
};
const initialZones: TacticalZone[] = [];
const initialRoutes: TacticalRoute[] = [];

export default function App() {
  const [user, setUser] = useState<UserData | null>(null);
  const [operationData, setOperationData] =
    useState<OperationData | null>(null);
  const [activeMenuItem, setActiveMenuItem] =
    useState("dashboard");
  const [selectedTeamId, setSelectedTeamId] = useState<
    string | null
  >(null);
  const [showAddTeam, setShowAddTeam] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  
  // Dynamic collections initialized to empty, strictly dependent on database
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [missions, setMissions] = useState<TacticalMission[]>(initialMissions);
  const [assignments, setAssignments] = useState<TacticalAssignment[]>(initialAssignments);
  const [incidents, setIncidents] = useState<TacticalIncident[]>(initialIncidents);
  const [areas, setAreas] = useState<OperationalArea[]>(initialAreas);
  const [terrain, setTerrain] = useState<TerrainMap>(initialTerrain);
  const [zones, setZones] = useState<TacticalZone[]>(initialZones);
  const [routes, setRoutes] = useState<TacticalRoute[]>(initialRoutes);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ⚡ Live Supabase Fetching Hook with Nested Deep Schema Reconstruct
  useEffect(() => {
    if (!supabase) {
      // Load offline fallback data strictly when Supabase is not configured
      console.warn("⚡ TOMS DB: Running in Local Offline Mode with mock data.");
      setTeams(fallbackTeams);
      setMissions(fallbackMissions);
      setAssignments(fallbackAssignments);
      setIncidents(fallbackIncidents);
      setZones(fallbackZones);
      setOperationData({
        name: "Sector Alpha Offline Command",
        type: "Border Operations",
        description: "Local Mock State active."
      });
      return;
    }

    async function loadSupabaseData() {
      try {
        console.log("⚡ TOMS DB: Reconstructing system bounds from live Supabase Tables...");

        // 1. Fetch Operational Area
        const { data: dbAreas } = await supabase.from("operational_areas").select("*");
        if (dbAreas && dbAreas.length > 0) {
          const mainArea = dbAreas[0];
          setTerrain({
            id: mainArea.id,
            name: mainArea.name,
            centerLat: Number(mainArea.center_lat),
            centerLng: Number(mainArea.center_lng),
            zoomLevel: 11,
            polygonCoordinates: mainArea.polygon_coordinates 
              ? JSON.parse(mainArea.polygon_coordinates) 
              : []
          });
          setOperationData({
            name: mainArea.name,
            type: "Border Operations",
            description: mainArea.description || ""
          });
          setAreas(dbAreas.map((area: any) => ({
            id: area.id,
            name: area.name,
            description: area.description || "",
            boundaries: area.polygon_coordinates || "[]",
            status: (area.status || "Active") as any,
            linkedMissionIds: [],
            centerLat: Number(area.center_lat),
            centerLng: Number(area.center_lng)
          })));
        }

        // 2. Fetch Teams, Personnel, and Vehicles concurrently
        const [
          { data: dbTeams },
          { data: dbPersonnel },
          { data: dbVehicles }
        ] = await Promise.all([
          supabase.from("teams").select("*"),
          supabase.from("personnel").select("*"),
          supabase.from("vehicles").select("*")
        ]);

        if (dbTeams) {
          // Reconstruct the deep schema mapping hierarchy dynamically
          const mappedTeams: Team[] = dbTeams.map(t => {
            
            // Filter and reconstruct Personnel crew configurations for this team
            const teamPersonnel: Personnel[] = dbPersonnel
              ? dbPersonnel
                  .filter((p: any) => p.team_id === t.id)
                  .map((p: any) => {
                    let role = p.assigned_role;
                    if (role) {
                      const lowerRole = role.toLowerCase();
                      if (lowerRole.includes("commander")) role = "commander";
                      else if (lowerRole.includes("driver")) role = "driver";
                      else if (lowerRole.includes("gunner")) role = "gunner";
                      else if (lowerRole.includes("loader")) role = "loader";
                      else role = lowerRole;
                    }
                    return {
                      id: p.id,
                      personnelId: p.personnel_id,
                      name: p.name,
                      rank: p.rank,
                      roleType: p.role_type,
                      specialization: p.specialization || "",
                      status: p.status as any,
                      assignedTo: p.assigned_vehicle_id || undefined,
                      assignedRole: role || undefined,
                      specialRole: p.special_role || undefined
                    };
                  })
              : [];

            // Filter and reconstruct VehicleConfig configurations for this team
            const teamVehicles: VehicleConfig[] = dbVehicles
              ? dbVehicles
                  .filter((v: any) => v.team_id === t.id)
                  .map((v: any) => {
                    const vehicleId = v.id;
                    const crew: { [key: string]: string } = {};
                    const troopSlots: string[] = [];

                    // Find all personnel assigned to this vehicle
                    const assignedPersonnel = teamPersonnel.filter(p => p.assignedTo === vehicleId);
                    assignedPersonnel.forEach(p => {
                      if (p.assignedRole) {
                        crew[p.assignedRole] = p.id;
                      } else {
                        troopSlots.push(p.id);
                      }
                    });

                    // Normalize type if it ends with " Tank" or matches fallback seed types
                    let type = v.type;
                    if (type === "Al-Khalid Tank") type = "Al-Khalid";
                    else if (type === "Al-Khalid I Tank") type = "Al-Khalid I";
                    else if (type === "VT-4 (Al-Haider) Tank") type = "VT-4 (Al-Haider)";
                    else if (type === "T-80UD Tank") type = "T-80UD";
                    else if (type === "Al-Zarrar Tank") type = "Al-Zarrar";

                    return {
                      id: vehicleId,
                      type: type,
                      category: v.category,
                      name: v.name,
                      crew,
                      troopSlots
                    };
                  })
              : [];

            const leaderPerson = teamPersonnel.find(p => p.roleType === "Commander" || p.roleType === "Leader");

            return {
              id: t.id,
              name: t.name,
              leader: leaderPerson?.name || "Field Commander",
              rank: leaderPerson?.rank || "Captain",
              status: t.status as any,
              vehicle: t.vehicle_name || "None",
              assignedMission: t.assigned_mission_id || "No Active Mission",
              category: "Friendly",
              branch: t.branch as any,
              secondaryType: t.secondary_type || (t.branch === "Armored" ? "Armored Unit" : "Regiment"),
              vehicleCategory: "Ground Heavy Vehicle",
              vehicleName: t.vehicle_name || "",
              vehicleCount: t.vehicle_count || 0,
              teamSize: t.team_size || 0,
              personnel: teamPersonnel,
              vehicleConfigs: teamVehicles
            };
          });

          setTeams(mappedTeams);
        }

        // 3. Fetch Missions
        const { data: dbMissions } = await supabase.from("missions").select("*");
        if (dbMissions) {
          setMissions(dbMissions.map((m: any) => ({
            id: m.id,
            name: m.name,
            type: m.type as any,
            threatLevel: m.threat_level as any,
            area: m.area_id || "Grid Sector Alpha",
            assignedUnitIds: [],
            objective: m.objective || "",
            status: m.status as any,
            progress: m.progress || 0,
            priorityLevel: m.priority as any
          })));
        }

        // 4. Fetch Assignments
        const { data: dbAssignments } = await supabase.from("assignments").select("*");
        if (dbAssignments) {
          setAssignments(dbAssignments.map((a: any) => ({
            id: a.id,
            name: a.name,
            missionId: a.mission_id,
            type: "Attack",
            assignedUnitIds: a.team_id ? [a.team_id] : [],
            threatLevel: "High",
            area: "Hill 402",
            objective: a.objective || "",
            priority: "High",
            status: a.status as any,
            progress: a.progress || 0
          })));
        }

        // 5. Fetch Incidents
        const { data: dbIncidents } = await supabase.from("incidents").select("*");
        if (dbIncidents) {
          setIncidents(dbIncidents.map((i: any) => ({
            id: i.id,
            title: i.title,
            description: i.description || "",
            severity: i.severity as any,
            status: i.status as any,
            location: i.location,
            reportedBy: i.reported_by || "Operator",
            timestamp: i.reported_at,
            assignedMissionId: i.mission_id
          })));
        }

        // 6. Fetch Tactical Markers (Zones and Routes)
        const { data: dbMarkers } = await supabase.from("tactical_markers").select("*");
        if (dbMarkers) {
          const loadedZones: TacticalZone[] = [];
          const loadedRoutes: TacticalRoute[] = [];

          dbMarkers.forEach((marker: any) => {
            let name = marker.name;
            let coords: [number, number][] = [];
            if (marker.name && marker.name.includes("|")) {
              const parts = marker.name.split("|");
              name = parts[0];
              try {
                coords = JSON.parse(parts[1]);
              } catch (e) {
                console.error("Error parsing marker coordinates:", e);
              }
            }

            if (coords.length === 0) {
              coords = [[Number(marker.lat), Number(marker.lng)]];
            }

            const isRoute = marker.id.startsWith("R-") || marker.type.toLowerCase().includes("route");
            if (isRoute) {
              loadedRoutes.push({
                id: marker.id,
                terrainId: marker.area_id || "TRN-01",
                name: name,
                type: marker.type as RouteType,
                coordinates: coords
              });
            } else {
              loadedZones.push({
                id: marker.id,
                terrainId: marker.area_id || "TRN-01",
                name: name,
                type: marker.type as ZoneType,
                threatLevel: marker.type === "Enemy Base" || marker.type === "High Threat Zone" ? "Critical" : "Medium",
                polygonCoordinates: coords
              });
            }
          });

          setZones(loadedZones);
          setRoutes(loadedRoutes);
        }

      } catch (err) {
        console.error("⚠️ TOMS Sync Failure: Supabase connectivity interrupted.", err);
      }
    }

    loadSupabaseData();
  }, []);

  const handleLogin = (role: string, email: string) => {
    setUser({ role, email });
  };

  const handleSaveOperationName = async (data: OperationData) => {
    setOperationData(data);
    if (supabase) {
      try {
        await supabase.from("operational_areas").upsert({
          id: "TRN-01",
          name: data.name,
          description: data.description,
          status: "Active",
          center_lat: 33.6844,
          center_lng: 73.0479,
          polygon_coordinates: JSON.stringify([])
        });
      } catch (err) {
        console.error("Supabase Operation Save Error:", err);
      }
    }
  };

  const handleUpdateOperation = async (data: OperationData) => {
    setOperationData(data);
    if (supabase) {
      try {
        await supabase.from("operational_areas").upsert({
          id: "TRN-01",
          name: data.name,
          description: data.description,
          status: "Active",
          center_lat: 33.6844,
          center_lng: 73.0479
        });
      } catch (err) {
        console.error("Supabase Operation Update Error:", err);
      }
    }
  };

  const handleViewTeam = (teamId: string) => {
    setSelectedTeamId(teamId);
  };

  const handleBackToTeams = () => {
    setSelectedTeamId(null);
    setShowAddTeam(false);
    setEditingTeam(null);
  };

  const handleAddTeam = () => {
    setShowAddTeam(true);
    setSelectedTeamId(null);
    setEditingTeam(null);
  };

  // ⚡ Deep-saving Team record along with its generated Personnel and Vehicles
  const handleSaveTeam = async (newTeam: Team) => {
    const exists = teams.some(t => t.id === newTeam.id);
    if (exists) {
      setTeams(teams.map(t => t.id === newTeam.id ? newTeam : t));
    } else {
      setTeams([...teams, newTeam]);
    }
    
    if (supabase) {
      try {
        console.log(`⚡ TOMS DB: Deep-saving team ${newTeam.id} to Supabase...`);

        if (exists) {
          // Delete old nested records to avoid orphans/duplicate keys
          await supabase.from("personnel").delete().eq("team_id", newTeam.id);
          await supabase.from("vehicles").delete().eq("team_id", newTeam.id);
        }

        // 1. Save Team
        const teamPayload: any = {
          id: newTeam.id,
          name: newTeam.name,
          branch: newTeam.branch,
          secondary_type: newTeam.secondaryType,
          status: newTeam.status,
          team_size: newTeam.teamSize,
          vehicle_name: newTeam.vehicleName,
          vehicle_count: newTeam.vehicleCount,
          assigned_mission_id: newTeam.assignedMission === "No Active Mission" ? null : newTeam.assignedMission
        };

        const { error } = await supabase.from("teams").upsert(teamPayload);
        
        if (error && (error.message?.includes("secondary_type") || error.code === "PGRST204")) {
          console.warn("⚠️ Supabase 'secondary_type' column missing. Retrying without secondary_type...");
          const { secondary_type, ...cleanPayload } = teamPayload;
          const { error: retryError } = await supabase.from("teams").upsert(cleanPayload);
          if (retryError) console.error("Supabase Team deep save retry error:", retryError);
        } else if (error) {
          console.error("Supabase Team deep save error:", error);
        }

        // 2. Save Personnel (dynamically generated crew)
        if (newTeam.personnel && newTeam.personnel.length > 0) {
          for (const p of newTeam.personnel) {
            await supabase.from("personnel").upsert({
              id: p.id,
              personnel_id: p.personnelId,
              name: p.name,
              rank: p.rank,
              role_type: p.roleType,
              status: p.status,
              team_id: newTeam.id,
              assigned_vehicle_id: p.assignedTo || null,
              assigned_role: p.assignedRole || null,
              special_role: p.specialRole || null,
              specialization: p.specialization || null
            });
          }
        }

        // 3. Save Vehicles configuration mapping
        if (newTeam.vehicleConfigs && newTeam.vehicleConfigs.length > 0) {
          for (const v of newTeam.vehicleConfigs) {
            await supabase.from("vehicles").upsert({
              id: v.id,
              type: v.type,
              category: v.category,
              name: v.name,
              team_id: newTeam.id
            });
          }
        }

        console.log("⚡ TOMS DB: Deep-save transaction complete.");
      } catch (err) {
        console.error("Supabase Team Deep Save Error:", err);
      }
    }
  };

  // ⚡ Cascading Deletions: Deletes Associated Personnel, Vehicles, and Teams instantly
  const handleDeleteTeam = async (teamId: string) => {
    setTeams(teams.filter((team) => team.id !== teamId));
    if (supabase) {
      try {
        console.log(`⚡ TOMS DB: Executing cascading delete for team ${teamId}...`);

        // 1. Delete associated Personnel crew members from database
        await supabase.from("personnel").delete().eq("team_id", teamId);

        // 2. Delete associated Vehicles from database
        await supabase.from("vehicles").delete().eq("team_id", teamId);

        // 3. Delete parent Team
        await supabase.from("teams").delete().eq("id", teamId);

        console.log("⚡ TOMS DB: Cascading deletion complete.");
      } catch (err) {
        console.error("Supabase Team Cascading Delete Error:", err);
      }
    }
  };

  const handleEditTeam = (teamId: string) => {
    const team = teams.find(t => t.id === teamId);
    if (team) {
      setEditingTeam(team);
      setShowAddTeam(true);
      setSelectedTeamId(null);
    }
  };

  const handleResetOperation = async () => {
    if (supabase) {
      try {
        console.log("⚡ TOMS DB: Deep-purging all operational table contents...");
        await Promise.all([
          supabase.from("assignments").delete().neq("id", ""),
          supabase.from("incidents").delete().neq("id", ""),
          supabase.from("missions").delete().neq("id", ""),
          supabase.from("vehicles").delete().neq("id", ""),
          supabase.from("personnel").delete().neq("id", ""),
          supabase.from("teams").delete().neq("id", ""),
          supabase.from("tactical_markers").delete().neq("id", ""),
          supabase.from("operational_areas").delete().neq("id", "")
        ]);
        console.log("⚡ TOMS DB: Database purge completed.");
      } catch (err) {
        console.error("Supabase Operation Reset Error:", err);
      }
    }

    setOperationData(null);
    setTeams([]);
    setMissions([]);
    setAssignments([]);
    setIncidents([]);
    setZones([]);
    setRoutes([]);
    setTerrain({
      id: "TRN-01",
      name: "Sector Alpha Plotting Grid",
      centerLat: 33.6844,
      centerLng: 73.0479,
      zoomLevel: 11,
      polygonCoordinates: []
    });
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // State sync layers for tactical plotter
  const updateTerrain = async (value: TerrainMap | ((prev: TerrainMap) => TerrainMap)) => {
    const nextTerrain = typeof value === "function" ? value(terrain) : value;
    setTerrain(nextTerrain);
    if (supabase) {
      try {
        await supabase.from("operational_areas").upsert({
          id: nextTerrain.id,
          name: nextTerrain.name,
          center_lat: nextTerrain.centerLat,
          center_lng: nextTerrain.centerLng,
          polygon_coordinates: JSON.stringify(nextTerrain.polygonCoordinates)
        });
      } catch (err) {
        console.error("Supabase Terrain Update Error:", err);
      }
    }
  };

  const updateZones = async (value: TacticalZone[] | ((prev: TacticalZone[]) => TacticalZone[])) => {
    const nextZones = typeof value === "function" ? value(zones) : value;
    const oldZones = zones;
    setZones(nextZones);
    if (supabase) {
      try {
        // Find deleted zones to remove them from DB
        const deletedZones = oldZones.filter(oz => !nextZones.some(nz => nz.id === oz.id));
        for (const dz of deletedZones) {
          await supabase.from("tactical_markers").delete().eq("id", dz.id);
        }
        for (const zone of nextZones) {
          const nameWithCoords = `${zone.name}|${JSON.stringify(zone.polygonCoordinates)}`;
          await supabase.from("tactical_markers").upsert({
            id: zone.id,
            type: zone.type,
            name: nameWithCoords,
            lat: zone.polygonCoordinates[0]?.[0] || 33.6844,
            lng: zone.polygonCoordinates[0]?.[1] || 73.0479,
            area_id: "TRN-01"
          });
        }
      } catch (err) {
        console.error("Supabase Zones Update Error:", err);
      }
    }
  };

  const updateRoutes = async (value: TacticalRoute[] | ((prev: TacticalRoute[]) => TacticalRoute[])) => {
    const nextRoutes = typeof value === "function" ? value(routes) : value;
    const oldRoutes = routes;
    setRoutes(nextRoutes);
    if (supabase) {
      try {
        // Find deleted routes to remove them from DB
        const deletedRoutes = oldRoutes.filter(or => !nextRoutes.some(nr => nr.id === or.id));
        for (const dr of deletedRoutes) {
          await supabase.from("tactical_markers").delete().eq("id", dr.id);
        }
        for (const route of nextRoutes) {
          const nameWithCoords = `${route.name}|${JSON.stringify(route.coordinates)}`;
          await supabase.from("tactical_markers").upsert({
            id: route.id,
            type: route.type,
            name: nameWithCoords,
            lat: route.coordinates[0]?.[0] || 33.6844,
            lng: route.coordinates[0]?.[1] || 73.0479,
            area_id: "TRN-01"
          });
        }
      } catch (err) {
        console.error("Supabase Routes Update Error:", err);
      }
    }
  };

  const updateMissions = async (value: TacticalMission[] | ((prev: TacticalMission[]) => TacticalMission[])) => {
    const nextMissions = typeof value === "function" ? value(missions) : value;
    setMissions(nextMissions);
    if (supabase) {
      try {
        for (const m of nextMissions) {
          await supabase.from("missions").upsert({
            id: m.id,
            name: m.name,
            type: m.type,
            status: m.status,
            priority: m.priorityLevel,
            threat_level: m.threatLevel,
            area_id: "TRN-01",
            objective: m.objective,
            progress: m.progress
          });
        }
      } catch (err) {
        console.error("Supabase Missions Update Error:", err);
      }
    }
  };

  const updateAssignments = async (value: TacticalAssignment[] | ((prev: TacticalAssignment[]) => TacticalAssignment[])) => {
    const nextAssignments = typeof value === "function" ? value(assignments) : value;
    setAssignments(nextAssignments);
    if (supabase) {
      try {
        for (const a of nextAssignments) {
          await supabase.from("assignments").upsert({
            id: a.id,
            name: a.name,
            mission_id: a.missionId,
            team_id: a.assignedUnitIds[0] || null,
            status: a.status,
            progress: a.progress,
            objective: a.objective
          });
        }
      } catch (err) {
        console.error("Supabase Assignments Update Error:", err);
      }
    }
  };

  const updateIncidents = async (value: TacticalIncident[] | ((prev: TacticalIncident[]) => TacticalIncident[])) => {
    const nextIncidents = typeof value === "function" ? value(incidents) : value;
    setIncidents(nextIncidents);
    if (supabase) {
      try {
        for (const i of nextIncidents) {
          await supabase.from("incidents").upsert({
            id: i.id,
            title: i.title,
            severity: i.severity,
            status: i.status,
            mission_id: i.assignedMissionId,
            location: i.location,
            reported_by: i.reportedBy,
            description: i.description,
            reported_at: i.timestamp
          });
        }
      } catch (err) {
        console.error("Supabase Incidents Update Error:", err);
      }
    }
  };

  // Show login page if user is not logged in
  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderContent = () => {
    if (!operationData) {
      return (
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          <p className="text-lg uppercase tracking-wide">
            Loading...
          </p>
        </div>
      );
    }

    switch (activeMenuItem) {
      case "dashboard":
        return (
          <Dashboard
            operationName={operationData.name}
            teams={teams}
            terrain={terrain}
            onNavigateToMap={() => setActiveMenuItem("map-planning")}
          />
        );
      case "operational-areas":
        return (
          <OperationPage
            terrain={terrain}
            setTerrain={updateTerrain}
            zones={zones}
            setZones={updateZones}
            routes={routes}
            setRoutes={updateRoutes}
          />
        );
      case "teams":
        if (showAddTeam) {
          return (
            <AddNewTeam
              onBack={handleBackToTeams}
              onSaveTeam={handleSaveTeam}
              existingTeams={teams}
              teamToEdit={editingTeam}
            />
          );
        }
        if (selectedTeamId) {
          const selectedTeam = teams.find(
            (t) => t.id === selectedTeamId,
          );
          return (
            <TeamDetailPage
              onBack={handleBackToTeams}
              team={selectedTeam}
            />
          );
        }
        return (
          <TeamsManagement
            onViewTeam={handleViewTeam}
            onAddTeam={handleAddTeam}
            teams={teams}
            onDeleteTeam={handleDeleteTeam}
            onEditTeam={handleEditTeam}
          />
        );
      case "missions":
        return <MissionManagement teams={teams} missions={missions} onUpdateMissions={updateMissions} />;
      case "assignments":
        return <AssignmentsManagement teams={teams} missions={missions} assignments={assignments} onUpdateAssignments={updateAssignments} />;
      case "incidents":
        return <IncidentManagement incidents={incidents} missions={missions} onUpdateIncidents={updateIncidents} />;
      case "profile":
        return <UserProfilePage user={user} />;
      case "map-planning":
        return <MapPlanning teams={teams} terrain={terrain} zones={zones} routes={routes} setRoutes={updateRoutes} missions={missions} assignments={assignments} />;
      case "simulation":
        return <SimulationDashboard teams={teams} missions={missions} assignments={assignments} incidents={incidents} areas={areas} />;
      case "reports":
        return <ReportsDashboard teams={teams} missions={missions} incidents={incidents} />;
      case "settings":
        return <SettingsPage onResetOperation={handleResetOperation} />;
      default:
        return (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <p className="text-lg uppercase tracking-wide">
              {activeMenuItem.replace("-", " ")} - Coming Soon
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-background text-foreground animate-in fade-in duration-300">
      {/* Show operation name modal if data is unconfigured and offline */}
      {!operationData && (
        <OperationNameModal onSave={handleSaveOperationName} />
      )}

      {/* Sidebar */}
      <Sidebar
        activeItem={activeMenuItem}
        onItemClick={setActiveMenuItem}
        isOpen={sidebarOpen}
        onToggle={toggleSidebar}
        user={user}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        <Header 
          onToggleSidebar={toggleSidebar} 
          onLogout={() => setUser(null)}
        />

        {/* Content */}
        {renderContent()}
      </div>
    </div>
  );
}