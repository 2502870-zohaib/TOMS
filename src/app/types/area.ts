export type AreaStatus = "Active" | "Inactive" | "Compromised";

export type ZoneType = "Friendly Base" | "Enemy Base" | "Target Area" | "High Threat Zone" | "Restricted Area" | "Safe Zone";

export type RouteType = "Attack Route" | "Patrol Route" | "Supply Route" | "Recon Route" | "Evacuation Route";

export interface TerrainMap {
  id: string;
  operationName: string;
  centerLat: number;
  centerLng: number;
  zoomLevel: number;
  polygonCoordinates: [number, number][]; // The global operational boundary
}

export interface TacticalZone {
  id: string;
  terrainId: string;
  name: string;
  type: ZoneType;
  threatLevel: "Low" | "Medium" | "High" | "Critical";
  polygonCoordinates: [number, number][];
  description?: string;
}

export interface TacticalRoute {
  id: string;
  terrainId: string;
  name: string;
  type: RouteType;
  coordinates: [number, number][];
  startZoneId?: string;
  endZoneId?: string;
}

// Legacy compatibility
export interface OperationalArea {
  id: string;
  name: string;
  description: string;
  boundaries: string;
  status: AreaStatus;
  linkedMissionIds: string[];
  centerLat: number;
  centerLng: number;
}
