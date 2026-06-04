export type MissionType = 
  | "Reconnaissance" 
  | "Attack" 
  | "Defense" 
  | "Escort" 
  | "Rescue" 
  | "Supply" 
  | "Patrol";

export type ThreatLevel = "Low" | "Medium" | "High" | "Critical";

export type MissionStatus = "Active" | "Pending" | "Completed" | "Failed";

export interface TacticalMission {
  id: string;
  name: string;
  type: MissionType;
  threatLevel: ThreatLevel;
  area: string;
  assignedUnitIds: string[];
  objective: string;
  status: MissionStatus;
  progress: number;
  priorityLevel: "High" | "Medium" | "Low";
  startTime?: string;
  endDate?: string;
  duration?: string;
  fuelStatus?: number;
  supplyStatus?: number;
  communicationStatus?: "Optimal" | "Degraded" | "Offline";
  commanderId?: string;
}
