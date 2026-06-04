export interface OperationData {
  name: string;
  type: string;
  description: string;
}

export interface UserData {
  role: string;
  email: string;
}

export interface Mission {
  id: string;
  name: string;
  status: "Active" | "Completed" | "Pending" | "Planned" | "In Progress" | "On Hold" | string;
  priority: "High" | "Medium" | "Low";
  assignedTeams?: string[];
}

export interface Personnel {
  id: string;
  personnelId: string;
  name: string;
  rank: string;
  roleType: string;
  specialization: string;
  status: "Active" | "Injured" | "Missing";
  assignedTo?: string; // Asset ID or 'on-foot'
  assignedRole?: string; // Role in vehicle
  specialRole?: string; // For Armored: Regiment Commander, Squadron X Commander, Troop X Commander
}

export interface VehicleConfig {
  id: string;
  type: string;
  category: string;
  name: string;
  crew: {
    [key: string]: string; // role: personnelId
  };
  troopSlots: string[]; // array of personnel IDs in troop compartment
}

export interface Team {
  id: string;
  name: string;
  leader: string;
  rank: string;
  status:
    | "Active"
    | "Standby"
    | "Deployed"
    | "Compromised"
    | "Maintenance";
  vehicle: string;
  assignedMission: string;
  category: "Friendly" | "Enemy";
  branch:
    | "Infantry"
    | "Armored"
    | "Artillery"
    | "Air Support"
    | "Recon"
    | "Engineering"
    | "Logistics";
  secondaryType: string;
  vehicleCategory:
    | "Air Vehicle"
    | "Helicopter"
    | "Ground Light Vehicle"
    | "Ground Heavy Vehicle";
  vehicleName: string;
  vehicleCount: number;
  teamSize: number;
  personnel?: Personnel[];
  vehicleConfigs?: VehicleConfig[];
  secondInCommand?: string;
}
