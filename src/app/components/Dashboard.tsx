import { MapPin, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { Team, Mission } from "../types/core";
import { TerrainMap } from "../types/area";

// Leaflet & React Leaflet integration
import { MapContainer, TileLayer, Polygon } from "react-leaflet";
import "leaflet/dist/leaflet.css";

interface DashboardProps {
  operationName: string;
  teams: Team[];
  terrain: TerrainMap;
  onNavigateToMap: () => void;
}

const missions: Mission[] = [
  { id: 'M-001', name: 'Secure Northern Perimeter', priority: 'High', status: 'In Progress' },
  { id: 'M-002', name: 'Reconnaissance - East Sector', priority: 'Medium', status: 'Scheduled' },
  { id: 'M-003', name: 'Supply Route Security', priority: 'High', status: 'In Progress' },
];

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'High': return 'bg-destructive text-destructive-foreground';
    case 'Medium': return 'bg-[#8B7355] text-foreground';
    case 'Low': return 'bg-primary/50 text-primary-foreground';
    default: return 'bg-muted text-muted-foreground';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Active': return 'text-[#6B8E23]';
    case 'Deployed': return 'text-[#4682B4]';
    case 'Standby': return 'text-[#B8860B]';
    case 'Compromised': return 'text-destructive';
    default: return 'text-foreground';
  }
};

const dashboardStyles = `
  .dashboard-map-preview .leaflet-control-container {
    display: none !important;
  }
  .dashboard-map-preview {
    filter: mix-blend-mode(luminosity);
  }
`;

export function Dashboard({ operationName, teams, terrain, onNavigateToMap }: DashboardProps) {
  const centerPosition: [number, number] = [terrain.centerLat, terrain.centerLng];

  return (
    <div className="flex-1 overflow-y-auto">
      <style>{dashboardStyles}</style>
      <div className="p-8 max-w-7xl">
        {/* Operation Header */}
        <div className="mb-8">
          <h1 className="text-3xl tracking-wide uppercase mb-2">{operationName}</h1>
          <p className="text-sm text-muted-foreground uppercase tracking-wide">
            Operation Status: <span className="text-[#6B8E23]">Active</span>
          </p>
        </div>

        {/* Map Preview Section - Live OSM Dark Tile Overlay */}
        <div 
          className="mb-8 bg-[#050906] border-2 border-border rounded overflow-hidden relative group h-64 shadow-2xl dashboard-map-preview"
        >
          {/* Live OpenStreetMap container */}
          <MapContainer
            center={centerPosition}
            zoom={10}
            className="w-full h-full opacity-60"
            zoomControl={false}
            scrollWheelZoom={false}
            doubleClickZoom={false}
            dragging={false}
            boxZoom={false}
          >
            <TileLayer 
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; OpenStreetMap'
            />
            {terrain.polygonCoordinates.length > 0 && (
              <Polygon 
                positions={terrain.polygonCoordinates}
                pathOptions={{ fillColor: "none", color: "#B89C6B", weight: 2.5, dashArray: "6, 4" }}
              />
            )}
          </MapContainer>

          {/* Radar Circles and Crosshair */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            {/* Concentric rings */}
            <div className="absolute w-32 h-32 rounded-full border border-white/10 animate-pulse"></div>
            <div className="absolute w-64 h-64 rounded-full border border-white/5"></div>
            
            {/* Center blip */}
            <div className="absolute w-2.5 h-2.5 bg-accent rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)] flex items-center justify-center">
              <div className="w-full h-full bg-accent rounded-full animate-ping"></div>
            </div>

            {/* Tactical Grid axes */}
            <div className="absolute w-full h-[1px] bg-white/5 border-dashed"></div>
            <div className="absolute h-full w-[1px] bg-white/5 border-dashed"></div>
            
            {/* Grid Coordinates Label */}
            <div className="absolute top-2 left-4 text-[9px] text-muted-foreground/30 font-mono">LAT: {terrain.centerLat.toFixed(4)} N / LNG: {terrain.centerLng.toFixed(4)} E</div>
            <div className="absolute bottom-2 right-4 text-[9px] text-muted-foreground/30 font-mono">SYS-STATUS: LIVE TELEMETRY</div>
          </div>
          
          <div 
            onClick={onNavigateToMap}
            className="absolute inset-0 z-20 bg-background/30 hover:bg-background/10 transition-all duration-300 cursor-pointer flex items-center justify-center"
          >
            <div className="bg-[#102317]/95 border-2 border-accent/50 p-5 rounded-sm text-center shadow-2xl backdrop-blur transition-all group-hover:scale-105">
              <MapPin className="w-8 h-8 text-accent mx-auto mb-2" />
              <p className="text-sm uppercase tracking-widest font-bold text-accent">Access Command Map</p>
              <p className="text-[10px] text-muted-foreground uppercase mt-1">Satellite Bypass Mode Active</p>
            </div>
          </div>
        </div>

        {/* Operation Objectives */}
        <div className="mb-8">
          <h2 className="text-xl uppercase tracking-wide mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Operation Objectives
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {missions.map((mission) => (
              <div 
                key={mission.id}
                className="bg-card border border-border rounded p-4 hover:border-accent transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{mission.id}</p>
                    <h3 className="text-sm">{mission.name}</h3>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${getPriorityColor(mission.priority)}`}>
                    {mission.priority}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {mission.status === 'In Progress' ? (
                    <Clock className="w-4 h-4 text-[#6B8E23]" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                  )}
                  <span className="text-xs text-muted-foreground">{mission.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Teams */}
        <div>
          <h2 className="text-xl uppercase tracking-wide mb-4">Active Teams</h2>
          <div className="bg-card border border-border rounded overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/30 border-b border-border">
                <tr>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide">Team ID</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide">Team Name</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide">Leader Name</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide">Vehicle</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide">Assigned Mission</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team) => (
                  <tr 
                    key={team.id}
                    className="border-b border-border last:border-0 hover:bg-muted/20 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 text-sm font-mono">{team.id}</td>
                    <td className="px-4 py-3 text-sm">{team.name}</td>
                    <td className="px-4 py-3 text-sm">{team.leader}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={getStatusColor(team.status)}>
                        {team.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{team.vehicle}</td>
                    <td className="px-4 py-3 text-sm font-mono">{team.assignedMission}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}