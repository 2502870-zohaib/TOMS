import { ThreatLevel } from "./mission";

export type AssignmentType = 
  | "Attack" 
  | "Defense" 
  | "Recon" 
  | "Patrol" 
  | "Support" 
  | "Escort" 
  | "Supply";

export type AssignmentStatus = "Pending" | "In Progress" | "Completed" | "Failed" | "Critical";

export interface TacticalAssignment {
  id: string;
  name: string;
  missionId: string;
  type: AssignmentType;
  assignedUnitIds: string[];
  commanderId?: string;
  threatLevel: ThreatLevel;
  area: string;
  objective: string;
  priority: "High" | "Medium" | "Low" | "Critical";
  status: AssignmentStatus;
  progress: number;
  deadline?: string;
  fuelLevel?: number;
  supplyStatus?: number;
  communicationStatus?: "Optimal" | "Degraded" | "Offline";
  unitReadiness?: number;
}
