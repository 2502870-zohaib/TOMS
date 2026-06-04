import { useState, useEffect, useRef } from "react";
import { Target, Lock, MousePointer2, Trash2, MapPin, Route as RouteIcon, Info, Check, X } from "lucide-react";
import { ZoneType, TacticalZone, TerrainMap, TacticalRoute, RouteType } from "../types/area";

// Leaflet & React Leaflet integration
import { MapContainer, TileLayer, Polygon, Polyline, Marker, useMap, useMapEvents, LayersControl } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface OperationPageProps {
  terrain: TerrainMap;
  setTerrain: React.Dispatch<React.SetStateAction<TerrainMap>>;
  zones: TacticalZone[];
  setZones: React.Dispatch<React.SetStateAction<TacticalZone[]>>;
  routes: TacticalRoute[];
  setRoutes: React.Dispatch<React.SetStateAction<TacticalRoute[]>>;
}

const ZONE_COLORS: Record<ZoneType, string> = {
  "Friendly Base": "#1E5631",
  "Enemy Base": "#8B1E1E",
  "Target Area": "#C69C55",
  "High Threat Zone": "#B22222",
  "Restricted Area": "#E6C300",
  "Safe Zone": "#0062E6",
};

const ROUTE_COLORS: Record<RouteType, string> = {
  "Attack Route": "#FF4500",
  "Patrol Route": "#1E90FF",
  "Supply Route": "#32CD32",
  "Recon Route": "#9370DB",
  "Evacuation Route": "#FFD700"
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
function MapClickHandler({ onMapClick, isLocked }: { onMapClick: (lat: number, lng: number) => void, isLocked: boolean }) {
  const onMapClickRef = useRef(onMapClick);
  const isLockedRef = useRef(isLocked);

  onMapClickRef.current = onMapClick;
  isLockedRef.current = isLocked;

  useMapEvents({
    click(e) {
      if (isLockedRef.current) return;
      onMapClickRef.current(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export function OperationPage({ terrain, setTerrain, zones, setZones, routes, setRoutes }: OperationPageProps) {
  const [activeTool, setActiveTool] = useState<ZoneType | RouteType | "TERRAIN" | "SELECT">("SELECT");
  const [isLocked, setIsLocked] = useState(false);
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  
  // Custom interactive drawing state
  const [tempPoints, setTempPoints] = useState<[number, number][]>([]);

  const handleMapClick = (lat: number, lng: number) => {
    if (activeTool === "SELECT") return;
    setTempPoints(prev => [...prev, [lat, lng]]);
  };

  const handleSaveDrawing = () => {
    if (tempPoints.length === 0) return;

    if (activeTool === "TERRAIN") {
      setTerrain(prev => ({ ...prev, polygonCoordinates: tempPoints }));
    } else if (activeTool.includes("Route")) {
      const newRoute: TacticalRoute = {
        id: `R-${Date.now()}`,
        terrainId: terrain.id,
        name: `New ${activeTool}`,
        type: activeTool as RouteType,
        coordinates: tempPoints
      };
      setRoutes(prev => [...prev, newRoute]);
    } else {
      const newZone: TacticalZone = {
        id: `Z-${Date.now()}`,
        terrainId: terrain.id,
        name: `New ${activeTool}`,
        type: activeTool as ZoneType,
        threatLevel: activeTool === "Enemy Base" || activeTool === "High Threat Zone" ? "Critical" : "Medium",
        polygonCoordinates: tempPoints
      };
      setZones(prev => [...prev, newZone]);
    }

    setTempPoints([]);
    setActiveTool("SELECT");
  };

  const handleCancelDrawing = () => {
    setTempPoints([]);
    setActiveTool("SELECT");
  };

  const handleDeleteEntity = (id: string) => {
    if (id.startsWith('Z-')) {
      setZones(prev => prev.filter(z => z.id !== id));
    } else if (id.startsWith('R-')) {
      setRoutes(prev => prev.filter(r => r.id !== id));
    }
    if (selectedEntityId === id) setSelectedEntityId(null);
  };

  const selectedZone = zones.find(z => z.id === selectedEntityId);
  const selectedRoute = routes.find(r => r.id === selectedEntityId);

  const centerPosition: [number, number] = [terrain.centerLat, terrain.centerLng];

  return (
    <div className="flex h-[calc(100vh-64px)] w-full bg-[#08140D] text-foreground font-mono">
      <style>{mapStyles}</style>
      
      {/* LEFT PANEL: TOOLS */}
      <div className="w-[320px] bg-[#102317] border-r border-border/20 flex flex-col z-10 shadow-xl">
        <div className="p-4 border-b border-border/20 bg-accent/10">
          <h2 className="text-accent text-sm font-bold tracking-widest uppercase flex items-center gap-2">
            <Target className="w-4 h-4" /> Terrain Management
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <section>
            <h3 className="text-xs text-muted-foreground uppercase tracking-widest border-b border-border/20 pb-2 mb-3">Global Map Area</h3>
            <p className="text-[10px] text-muted-foreground mb-3 bg-black/40 p-2 rounded border border-border/20">
              Draw the tactical operational boundary on the map below.
            </p>
            <button 
              disabled={isLocked}
              onClick={() => { setActiveTool("TERRAIN"); setTempPoints([]); }}
              className={`w-full flex items-center justify-center p-2 rounded border text-sm font-bold transition-all duration-300 ${activeTool === 'TERRAIN' ? 'bg-accent/20 border-accent text-accent shadow-[0_0_10px_rgba(var(--accent),0.2)]' : 'bg-black/40 border-border/30 text-muted-foreground hover:border-accent/50 disabled:opacity-30'}`}
            >
              Draw Global Boundary
            </button>
            <button 
              onClick={() => { setIsLocked(!isLocked); setActiveTool("SELECT"); setTempPoints([]); }}
              className={`w-full mt-3 flex items-center justify-center gap-2 p-2 rounded border text-sm font-bold transition-all duration-300 ${isLocked ? 'bg-red-900/40 border-red-500 text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.15)]' : 'bg-green-900/40 border-green-500 text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.15)]'}`}
            >
              <Lock className="w-4 h-4" /> {isLocked ? "TERRAIN LOCKED" : "LOCK TERRAIN"}
            </button>
          </section>

          <section>
            <h3 className="text-xs text-muted-foreground uppercase tracking-widest border-b border-border/20 pb-2 mb-3">Define Tactical Zones</h3>
            <div className="space-y-2">
              {(Object.keys(ZONE_COLORS) as ZoneType[]).map(type => (
                <button 
                  key={type}
                  disabled={isLocked}
                  onClick={() => { setActiveTool(type); setTempPoints([]); }}
                  style={{ borderColor: activeTool === type ? ZONE_COLORS[type] : 'transparent' }}
                  className={`w-full flex items-center justify-between p-2 rounded border text-sm bg-black/40 hover:bg-black/60 transition-colors disabled:opacity-30 ${activeTool === type ? 'shadow-[0_0_10px_rgba(255,255,255,0.1)] border-2' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ZONE_COLORS[type] }}></div>
                    <span>{type}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-xs text-muted-foreground uppercase tracking-widest border-b border-border/20 pb-2 mb-3">Define Master Routes</h3>
            <div className="space-y-2">
              {(Object.keys(ROUTE_COLORS) as RouteType[]).map(type => (
                <button 
                  key={type}
                  disabled={isLocked}
                  onClick={() => { setActiveTool(type); setTempPoints([]); }}
                  style={{ borderColor: activeTool === type ? ROUTE_COLORS[type] : 'transparent' }}
                  className={`w-full flex items-center justify-between p-2 rounded border text-sm bg-black/40 hover:bg-black/60 transition-colors disabled:opacity-30 ${activeTool === type ? 'shadow-[0_0_10px_rgba(255,255,255,0.1)] border-2' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    <RouteIcon className="w-4 h-4" style={{ color: ROUTE_COLORS[type] }} />
                    <span>{type}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* CENTER PLOTTER - OSM Command Map Grid */}
      <div className="flex-1 relative z-0 bg-[#040805] overflow-hidden select-none">
        
        {/* Custom Drawing Drawing Action Controls Overlay */}
        {activeTool !== "SELECT" && (
          <div className="absolute top-16 left-1/2 transform -translate-x-1/2 z-[1000] bg-black/90 border-2 border-accent p-3 rounded-sm shadow-2xl flex items-center gap-4 min-w-[320px] backdrop-blur animate-in slide-in-from-top-4">
            <div className="text-xs uppercase flex-1">
              Plotted <strong className="text-accent">{activeTool}</strong>: <span className="font-bold text-white text-sm ml-1">{tempPoints.length}</span> points
            </div>
            <div className="flex gap-2">
              <button 
                type="button" 
                onClick={handleSaveDrawing} 
                disabled={tempPoints.length < (activeTool.includes('Route') || activeTool === 'TERRAIN' ? 2 : 3)}
                className="px-3 py-1.5 bg-green-900/60 hover:bg-green-900/80 border border-green-500 text-green-300 text-xs font-bold uppercase rounded flex items-center gap-1 disabled:opacity-30 cursor-pointer animate-in fade-in"
              >
                <Check className="w-3.5 h-3.5" /> Save
              </button>
              <button 
                type="button" 
                onClick={handleCancelDrawing}
                className="px-3 py-1.5 bg-red-900/60 hover:bg-red-900/80 border border-red-500 text-red-300 text-xs font-bold uppercase rounded flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Cancel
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
          <MapClickHandler onMapClick={handleMapClick} isLocked={isLocked || activeTool === "SELECT"} />
          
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

          {/* Render Plotted Zones */}
          {zones.map(zone => {
            if (zone.polygonCoordinates.length === 0) return null;
            const isSelected = selectedEntityId === zone.id;
            return (
              <Polygon 
                key={zone.id}
                positions={zone.polygonCoordinates}
                pathOptions={{
                  fillColor: ZONE_COLORS[zone.type] || "#333",
                  fillOpacity: isSelected ? 0.35 : 0.18,
                  color: ZONE_COLORS[zone.type] || "#333",
                  weight: isSelected ? 3.5 : 2,
                  dashArray: isSelected ? undefined : "3, 3"
                }}
                eventHandlers={{
                  click: (e) => {
                    L.DomEvent.stopPropagation(e);
                    setSelectedEntityId(zone.id);
                  }
                }}
              />
            );
          })}

          {/* Render Plotted Routes */}
          {routes.map(route => {
            if (route.coordinates.length === 0) return null;
            const isSelected = selectedEntityId === route.id;
            return (
              <Polyline 
                key={route.id}
                positions={route.coordinates}
                pathOptions={{
                  color: ROUTE_COLORS[route.type] || "#555",
                  weight: isSelected ? 5 : 3.5,
                  dashArray: "6, 8"
                }}
                eventHandlers={{
                  click: (e) => {
                    L.DomEvent.stopPropagation(e);
                    setSelectedEntityId(route.id);
                  }
                }}
              />
            );
          })}

          {/* Render Current Temp Drawing Shape */}
          {tempPoints.length > 0 && (() => {
            const isPoly = activeTool.includes('Route') || activeTool === 'TERRAIN';
            return (
              <>
                {isPoly ? (
                  <Polyline 
                    positions={tempPoints}
                    pathOptions={{ color: "#ffffff", weight: 2, dashArray: "5, 5" }}
                  />
                ) : (
                  <Polygon 
                    positions={tempPoints}
                    pathOptions={{ fillColor: "rgba(255,255,255,0.05)", color: "#ffffff", weight: 2, dashArray: "5, 5" }}
                  />
                )}
                {tempPoints.map((c, i) => (
                  <Marker 
                    key={`draw-pt-${i}`}
                    position={c}
                    icon={L.divIcon({
                      className: "tactical-draw-dot-icon",
                      html: `<div style="background: #ffffff; border: 1.5px solid #000000; width: 10px; height: 10px; border-radius: 50%; box-shadow: 0 0 5px rgba(0,0,0,0.5);"></div>`,
                      iconSize: [10, 10],
                      iconAnchor: [5, 5]
                    })}
                  />
                ))}
              </>
            );
          })()}
        </MapContainer>

        <div className="absolute top-4 left-4 z-[1000] bg-[#102317]/90 backdrop-blur border border-accent/50 p-3 rounded shadow-lg pointer-events-none">
          <h1 className="text-accent font-bold tracking-widest text-lg uppercase">Tactical Map Bounds</h1>
          <p className="text-xs text-muted-foreground uppercase mt-1">Status: {isLocked ? 'BOUNDS SET (LOCKED)' : activeTool !== 'SELECT' ? 'PLOTTING ACTIVE' : 'GRID VIEW'}</p>
        </div>
      </div>

      {/* RIGHT PANEL: INFO */}
      <div className="w-[320px] bg-[#102317] border-l border-border/20 flex flex-col z-10 shadow-xl">
        <div className="p-4 border-b border-border/20 bg-accent/10">
          <h2 className="text-accent text-sm font-bold tracking-widest uppercase flex items-center gap-2">
            <Info className="w-4 h-4" /> Operational Summary
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Active Entity Editor */}
          {(selectedZone || selectedRoute) ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold uppercase">{selectedZone ? selectedZone.name : selectedRoute?.name}</h3>
                <span className="inline-block px-2 py-1 text-[10px] font-bold tracking-widest uppercase rounded mt-2" 
                  style={{ 
                    backgroundColor: selectedZone ? ZONE_COLORS[selectedZone.type] : selectedRoute ? ROUTE_COLORS[selectedRoute.type] : '#333', 
                    color: '#fff' 
                  }}>
                  {selectedZone ? selectedZone.type : selectedRoute?.type}
                </span>
              </div>
              
              {selectedZone && (
                <div className="p-3 bg-black/40 rounded border border-border/30">
                  <div className="text-xs text-muted-foreground mb-1 uppercase tracking-widest">Threat Level</div>
                  <div className={`font-bold ${selectedZone.threatLevel === 'Critical' ? 'text-red-500' : 'text-yellow-500'}`}>{selectedZone.threatLevel}</div>
                </div>
              )}

              <div className="p-3 bg-black/40 rounded border border-border/30">
                <div className="text-xs text-muted-foreground mb-2 uppercase tracking-widest">Grid Coordinates</div>
                <div className="h-24 overflow-y-auto font-mono text-[10px] text-muted-foreground space-y-1">
                  {selectedZone ? selectedZone.polygonCoordinates.map((c, i) => <div key={i}>[{c[0].toFixed(4)}, {c[1].toFixed(4)}]</div>) 
                   : selectedRoute?.coordinates.map((c, i) => <div key={i}>[{c[0].toFixed(4)}, {c[1].toFixed(4)}]</div>)}
                </div>
              </div>
              
              <button 
                onClick={() => handleDeleteEntity(selectedEntityId!)}
                className="w-full flex items-center justify-center gap-2 p-2 bg-red-900/20 hover:bg-red-900/40 border border-red-500/50 text-red-500 rounded text-sm uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" /> Delete {selectedZone ? 'Zone' : 'Route'}
              </button>
            </div>
          ) : (
            <div className="h-40 flex flex-col items-center justify-center text-muted-foreground/50 text-center p-6 border border-dashed border-border/30 rounded">
              <MousePointer2 className="w-8 h-8 mb-4 opacity-50" />
              <p className="text-[10px] uppercase tracking-widest">Select plotted zone/route to inspect</p>
            </div>
          )}
          
          {/* Master Terrain Info */}
          <div className="pt-6 border-t border-border/20">
            <h3 className="text-xs text-muted-foreground uppercase tracking-widest mb-3">Operational Map Bounds</h3>
            {terrain.polygonCoordinates.length > 0 ? (
              <div className="p-3 bg-black/40 rounded border border-accent/20">
                <div className="text-xs text-accent mb-2 uppercase tracking-widest flex items-center gap-2">
                  <MapPin className="w-3 h-3" /> Bounds Defined
                </div>
                <div className="h-24 overflow-y-auto font-mono text-[10px] text-muted-foreground space-y-1">
                  {terrain.polygonCoordinates.map((coord, i) => (
                    <div key={i}>[{coord[0].toFixed(4)}, {coord[1].toFixed(4)}]</div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-red-500 bg-red-900/20 p-2 rounded">No operational bounds set. Draw global boundary to initialize.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
