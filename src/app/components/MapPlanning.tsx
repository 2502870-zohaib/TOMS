import { useState, useEffect, useRef } from "react";
import { Crosshair, Shield, Flag, Route as RouteIcon, Navigation, ShieldCheck, Zap, Check } from "lucide-react";
import { Team } from "../types/core";
import { TacticalMission } from "../types/mission";
import { TacticalAssignment } from "../types/assignment";
import { TerrainMap, TacticalZone, TacticalRoute, ZoneType } from "../types/area";

// Leaflet & React Leaflet integration
import { MapContainer, TileLayer, Polygon, Polyline, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface MapPlanningProps {
  teams: Team[];
  terrain: TerrainMap;
  zones: TacticalZone[];
  routes: TacticalRoute[];
  setRoutes: React.Dispatch<React.SetStateAction<TacticalRoute[]>>;
  missions: TacticalMission[];
  assignments: TacticalAssignment[];
}

const ZONE_COLORS: Record<ZoneType, string> = {
  "Friendly Base": "#1E5631",
  "Enemy Base": "#8B1E1E",
  "Target Area": "#C69C55",
  "High Threat Zone": "#B22222",
  "Restricted Area": "#E6C300",
  "Safe Zone": "#0062E6",
};

const mapStyles = `
  .leaflet-container {
    background-color: #040805 !important;
  }
  .leaflet-popup-content-wrapper {
    background: #1B2B1B !important;
    color: #E8EBE3 !important;
    border: 1.5px solid #5D4E37 !important;
    border-radius: 4px !important;
    font-family: monospace !important;
    box-shadow: 0 0 15px rgba(0,0,0,0.6) !important;
  }
  .leaflet-popup-tip {
    background: #1B2B1B !important;
    border-left: 1.5px solid #5D4E37 !important;
    border-bottom: 1.5px solid #5D4E37 !important;
  }
  .leaflet-control-layers {
    background: #102317 !important;
    color: #E8EBE3 !important;
    border: 1.5px solid #5D4E37 !important;
    font-family: monospace !important;
    font-size: 11px !important;
    border-radius: 4px !important;
  }
  .leaflet-control-layers-toggle {
    background-color: #102317 !important;
    border-radius: 4px !important;
  }
  .leaflet-control-layers-list {
    padding: 4px;
  }
  .leaflet-control-layers-base label {
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    padding: 2px 4px;
  }
  .leaflet-control-layers-base label:hover {
    background: rgba(93, 78, 55, 0.2);
  }
  @keyframes tactical-ping {
    0% { transform: scale(0.6); opacity: 0.8; }
    100% { transform: scale(1.4); opacity: 0; }
  }
`;

// Helper component to center map on terrain coordinate updates
function MapRecenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

// Helper component to capture map click events
function MapClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  const onMapClickRef = useRef(onMapClick);
  onMapClickRef.current = onMapClick;

  useMapEvents({
    click(e) {
      onMapClickRef.current(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export function MapPlanning({ teams, terrain, zones, routes, missions, assignments }: MapPlanningProps) {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  
  // Local state for deployed units
  const [deployments, setDeployments] = useState<{teamId: string, lat: number, lng: number}[]>([]);
  
  // Local state for routing
  const [routeWaypoints, setRouteWaypoints] = useState<[number, number][]>([]);
  const [selectedRouteMission, setSelectedRouteMission] = useState<string>("");
  const [selectedRouteAssignment, setSelectedRouteAssignment] = useState<string>("");

  const handleMapClick = (lat: number, lng: number) => {
    if (activeTool === "DEPLOY_TEAM" && selectedTeamId) {
      setDeployments(prev => {
        const filtered = prev.filter(d => d.teamId !== selectedTeamId);
        return [...filtered, { teamId: selectedTeamId, lat, lng }];
      });
      setActiveTool(null);
      setSelectedTeamId(null);
    } else if (activeTool === "DRAW_ROUTE") {
      setRouteWaypoints(prev => [...prev, [lat, lng]]);
    }
  };

  const selectedTeam = selectedTeamId ? teams.find(t => t.id === selectedTeamId) : null;
  const activeMission = missions.find(m => m.status === 'Active') || missions[0];

  const centerPosition: [number, number] = [terrain.centerLat, terrain.centerLng];

  // Tactical custom marker using divIcon to replicate hexagon ping design
  const createTacticalIcon = (id: string) => {
    return L.divIcon({
      className: "tactical-div-icon",
      html: `
        <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px;">
          <div style="position: absolute; width: 34px; height: 34px; border-radius: 50%; border: 2px solid #5D4E37; animation: tactical-ping 1.5s infinite; opacity: 0.8; pointer-events: none;"></div>
          <div style="position: absolute; width: 32px; height: 36px; background: #2A3A2A; border: 2px solid #5D4E37; clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%); display: flex; align-items: center; justify-content: center; color: #E8EBE3; font-size: 8px; font-weight: bold; font-family: monospace; box-shadow: 0 0 10px rgba(0,0,0,0.5);">
            ${id.substring(0, 5)}
          </div>
        </div>
      `,
      iconSize: [44, 44],
      iconAnchor: [22, 22]
    });
  };

  return (
    <div className="flex h-[calc(100vh-64px)] w-full bg-[#08140D] text-foreground font-mono">
      <style>{mapStyles}</style>

      {/* LEFT PANEL: TACTICAL TOOLS */}
      <div className="w-[320px] bg-[#102317] border-r border-border/20 flex flex-col z-10 shadow-xl">
        <div className="p-4 border-b border-border/20 bg-accent/10">
          <h2 className="text-accent text-sm font-bold tracking-widest uppercase flex items-center gap-2">
            <Navigation className="w-4 h-4" /> Tactical Deployment
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <section>
            <h3 className="text-xs text-muted-foreground uppercase tracking-widest border-b border-border/20 pb-2 mb-3">Unit Selection</h3>
            <div className="space-y-2">
              {teams.map(team => {
                const isDeployed = deployments.some(d => d.teamId === team.id);
                const isSelected = selectedTeamId === team.id;
                return (
                  <button 
                    key={team.id}
                    onClick={() => {
                      setSelectedTeamId(team.id);
                      setActiveTool("DEPLOY_TEAM");
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded border text-sm transition-colors ${isSelected ? 'bg-accent/20 border-accent text-accent shadow-[0_0_10px_rgba(var(--accent),0.15)]' : 'bg-black/40 border-border/30 hover:border-accent/50'}`}
                  >
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      <span>{team.name}</span>
                    </div>
                    {isDeployed && <span className="text-[10px] text-green-400 uppercase font-bold">Deployed</span>}
                  </button>
                );
              })}
            </div>
            {activeTool === "DEPLOY_TEAM" && (
              <p className="text-[10px] text-accent mt-2 bg-accent/10 p-2 rounded border border-accent/20 uppercase tracking-wider animate-pulse">
                Click map to deploy {selectedTeam?.name}
              </p>
            )}
          </section>

          <section>
            <h3 className="text-xs text-muted-foreground uppercase tracking-widest border-b border-border/20 pb-2 mb-3">Route Tools</h3>
            
            <div className="mb-3 space-y-2">
              <label className="text-[10px] text-muted-foreground uppercase">Assign Mission to Route</label>
              <select 
                className="w-full bg-black/50 border border-border/30 rounded p-1.5 text-xs text-foreground outline-none focus:border-accent"
                value={selectedRouteMission}
                onChange={(e) => {
                  setSelectedRouteMission(e.target.value);
                  setSelectedRouteAssignment("");
                }}
              >
                <option value="">-- Select Mission --</option>
                {missions.map(m => <option key={m.id} value={m.id}>{m.id} - {m.name}</option>)}
              </select>

              <label className="text-[10px] text-muted-foreground uppercase">Assign Specific Task</label>
              <select 
                className="w-full bg-black/50 border border-border/30 rounded p-1.5 text-xs text-foreground outline-none focus:border-accent"
                value={selectedRouteAssignment}
                onChange={(e) => setSelectedRouteAssignment(e.target.value)}
                disabled={!selectedRouteMission}
              >
                <option value="">-- Select Assignment --</option>
                {assignments.filter(a => a.missionId === selectedRouteMission).map(a => (
                  <option key={a.id} value={a.id}>{a.id} - {a.name}</option>
                ))}
              </select>
            </div>

            <button 
              onClick={() => setActiveTool(activeTool === "DRAW_ROUTE" ? null : "DRAW_ROUTE")}
              className={`w-full flex items-center gap-2 p-3 rounded border text-sm font-bold uppercase tracking-wider transition-all duration-300 ${activeTool === 'DRAW_ROUTE' ? 'bg-purple-950/40 border-purple-500 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.2)]' : 'bg-black/40 border-border/30 text-muted-foreground hover:text-foreground hover:border-accent/40'}`}
            >
              <RouteIcon className="w-4 h-4" /> {activeTool === 'DRAW_ROUTE' ? "Plotting Waypoints..." : "Draw Mission Route"}
            </button>
            {routeWaypoints.length > 0 && (
              <button onClick={() => setRouteWaypoints([])} className="w-full mt-2 p-2 text-xs text-red-500 bg-red-950/20 rounded border border-red-900 font-bold uppercase cursor-pointer">
                Clear Current Route
              </button>
            )}
          </section>
        </div>
      </div>

      {/* CENTER PLOTTER - OSM Tactical Command View */}
      <div className="flex-1 relative z-0 bg-[#040805] overflow-hidden select-none">
        
        {/* DRAW ROUTE STATUS TOOLBAR OVERLAY */}
        {activeTool === "DRAW_ROUTE" && (
          <div className="absolute top-16 left-1/2 transform -translate-x-1/2 z-[1000] bg-black/90 border-2 border-purple-500 p-3 rounded-sm shadow-2xl flex items-center gap-4 min-w-[340px] backdrop-blur animate-in slide-in-from-top-4">
            <div className="text-xs uppercase flex-1 text-purple-400">
              Route Drawing Mode: <span className="font-bold text-white text-sm ml-1">{routeWaypoints.length}</span> waypoints set
            </div>
            <div className="flex gap-2">
              <button 
                type="button" 
                onClick={() => setActiveTool(null)}
                className="px-3 py-1.5 bg-purple-900/60 hover:bg-purple-900/80 border border-purple-500 text-purple-200 text-xs font-bold uppercase rounded flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Lock Route
              </button>
            </div>
          </div>
        )}

        <MapContainer 
          center={centerPosition} 
          zoom={11} 
          className="w-full h-full"
          zoomControl={false}
        >
          <MapRecenter center={centerPosition} />
          <MapClickHandler onMapClick={handleMapClick} />
          
          <LayersControl position="topright">
            <LayersControl.BaseLayer checked name="Tactical Map">
              <TileLayer 
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer name="Satellite View">
              <TileLayer 
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
              />
            </LayersControl.BaseLayer>
          </LayersControl>

          {/* Render Global Terrain Boundary */}
          {terrain.polygonCoordinates.length > 0 && (
            <Polygon 
              positions={terrain.polygonCoordinates}
              pathOptions={{ fillColor: "none", color: "#B89C6B", weight: 2.5, dashArray: "8, 4" }}
            />
          )}

          {/* Render Defined Zones */}
          {zones.map(zone => {
            if (zone.polygonCoordinates.length === 0) return null;
            return (
              <Polygon 
                key={zone.id}
                positions={zone.polygonCoordinates}
                pathOptions={{
                  fillColor: ZONE_COLORS[zone.type] || "#333",
                  fillOpacity: 0.12,
                  color: ZONE_COLORS[zone.type] || "#333",
                  weight: 1.5,
                  dashArray: "3, 3"
                }}
              />
            );
          })}

          {/* Render Defined Routes */}
          {routes.map(route => {
            if (route.coordinates.length === 0) return null;
            return (
              <Polyline 
                key={route.id}
                positions={route.coordinates}
                pathOptions={{ color: "#555555", weight: 2, dashArray: "4, 6" }}
              />
            );
          })}

          {/* Render Plotted Mission Route Waypoints & Connections */}
          {routeWaypoints.length > 1 && (
            <Polyline 
              positions={routeWaypoints}
              pathOptions={{ color: "#a855f7", weight: 3.5, dashArray: "8, 6" }}
            />
          )}

          {routeWaypoints.map((wp, idx) => (
            <Marker 
              key={`wp-${idx}`} 
              position={wp} 
              icon={L.divIcon({
                className: "tactical-wp-icon",
                html: `
                  <div style="background: #a855f7; color: #ffffff; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold; border: 1.5px solid #ffffff; box-shadow: 0 0 8px rgba(168, 85, 247, 0.6);">
                    ${idx + 1}
                  </div>
                `,
                iconSize: [22, 22],
                iconAnchor: [11, 11]
              })}
            />
          ))}

          {/* Render Deployed Unit Markers */}
          {deployments.map(d => {
            const team = teams.find(t => t.id === d.teamId);
            if (!team) return null;
            return (
              <Marker 
                key={`deploy-${d.teamId}`}
                position={[d.lat, d.lng]}
                icon={createTacticalIcon(team.id)}
              >
                <Popup>
                  <div style={{ padding: "4px", fontSize: "11px" }}>
                    <div style={{ fontWeight: "bold", color: "#C69C55", textTransform: "uppercase", marginBottom: "4px" }}>{team.name}</div>
                    <div style={{ textTransform: "uppercase", color: "#E8EBE3" }}>{team.vehicleCount}x {team.vehicleName}</div>
                    <div style={{ color: "#22c55e", textTransform: "uppercase", marginTop: "4px", fontWeight: "bold" }}>STATUS: ACTIVE IN FIELD</div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        <div className="absolute top-4 left-4 z-[1000] bg-[#102317]/90 backdrop-blur border border-accent/50 p-3 rounded shadow-lg pointer-events-none">
          <h1 className="text-accent font-bold tracking-widest text-lg uppercase">Plotter & OSM Map</h1>
          <p className="text-xs text-muted-foreground uppercase mt-1">Status: {activeTool === 'DEPLOY_TEAM' ? 'UNIT PLACEMENT ACTIVE' : activeTool === 'DRAW_ROUTE' ? 'MISSION ROUTING ACTIVE' : 'LIVE TACTICAL C2'}</p>
        </div>
      </div>

      {/* RIGHT PANEL: MISSION DETAILS */}
      <div className="w-[350px] bg-[#102317] border-l border-border/20 flex flex-col z-10 shadow-xl">
        <div className="p-4 border-b border-border/20 bg-accent/10">
          <h2 className="text-accent text-sm font-bold tracking-widest uppercase flex items-center gap-2">
            <Flag className="w-4 h-4" /> Operations Control
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <section>
            <h3 className="text-xs text-muted-foreground uppercase tracking-widest border-b border-border/20 pb-2 mb-3">Active Mission</h3>
            {activeMission ? (
              <div className="bg-black/40 border border-border/30 rounded p-3">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-sm text-foreground">{activeMission.name}</h4>
                  <span className="text-[10px] bg-red-900/50 text-red-500 px-1.5 py-0.5 rounded border border-red-500/50">{activeMission.threatLevel}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-3">{activeMission.objective}</p>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="text-green-500 uppercase font-bold">{activeMission.status}</span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">No active mission.</div>
            )}
          </section>

          <section>
            <h3 className="text-xs text-muted-foreground uppercase tracking-widest border-b border-border/20 pb-2 mb-3">Zone Status</h3>
            <div className="space-y-2">
              {zones.map(zone => (
                <div key={zone.id} className="flex flex-col gap-2 p-2 bg-black/40 border border-border/30 rounded">
                  <div className="flex justify-between items-center text-xs">
                    <span className="truncate w-32 font-bold">{zone.name}</span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] uppercase" style={{ backgroundColor: ZONE_COLORS[zone.type] || '#333', color: '#fff' }}>
                      {zone.type.split(' ')[0]}
                    </span>
                  </div>
                  
                  {/* Zone Mission Assignment Simulation */}
                  <select 
                    className="w-full bg-black/20 border border-border/20 rounded p-1 text-[10px] text-muted-foreground outline-none"
                    defaultValue=""
                  >
                    <option value="">Assign Mission to Zone...</option>
                    {missions.map(m => <option key={m.id} value={m.id}>{m.id} - {m.name}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-xs text-muted-foreground uppercase tracking-widest border-b border-border/20 pb-2 mb-3">Operational Logs</h3>
            <div className="space-y-2 font-mono text-[10px] text-muted-foreground bg-black/60 p-3 rounded h-40 overflow-y-auto border border-border/30">
              {deployments.map(d => (
                <div key={`log-${d.teamId}`} className="border-l-2 border-green-500 pl-2">
                  <span className="text-green-500 font-bold">[{new Date().toLocaleTimeString()}]</span> {teams.find(t=>t.id===d.teamId)?.name} deployed to [{d.lat.toFixed(4)}, {d.lng.toFixed(4)}]
                </div>
              ))}
              {routeWaypoints.length > 0 && (
                <div className="border-l-2 border-purple-500 pl-2">
                  <span className="text-purple-500 font-bold">[{new Date().toLocaleTimeString()}]</span> Route updated with {routeWaypoints.length} waypoints.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
