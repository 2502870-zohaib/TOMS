export type IncidentSeverity = "Low" | "Medium" | "High" | "Critical";
export type IncidentStatus = "Reported" | "Investigating" | "Resolved";

export interface TacticalIncident {
  id: string;
  title: string;
  description: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  location: string;
  reportedBy: string;
  timestamp: string;
  assignedMissionId: string | null;
}
