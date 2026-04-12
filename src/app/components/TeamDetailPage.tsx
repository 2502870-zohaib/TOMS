import {
  ArrowLeft,
  Shield,
  Users,
  Truck,
  User,
  MapPin,
  Target,
  AlertCircle,
} from "lucide-react";

interface Personnel {
  id: string;
  personnelId: string;
  name: string;
  rank: string;
  roleType: string;
  specialization: string;
  status: "Active" | "Injured" | "Missing";
  assignedTo?: string;
  assignedRole?: string;
}

interface VehicleConfig {
  id: string;
  type: string;
  category: string;
  name: string;
  crew: {
    [key: string]: string;
  };
  troopSlots: string[];
}

interface Team {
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

interface TeamDetailPageProps {
  onBack: () => void;
  team?: Team;
}

export function TeamDetailPage({ onBack, team }: TeamDetailPageProps) {
  if (!team) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg uppercase tracking-wide text-muted-foreground">
            Team Not Found
          </p>
          <button
            onClick={onBack}
            className="mt-6 px-6 py-3 bg-accent text-accent-foreground border-2 border-[#3D2817] rounded-sm hover:bg-accent/90 transition-colors uppercase tracking-wide"
          >
            Back to Teams
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-[#6B8E23] text-foreground border-[#556B2F]";
      case "Standby":
        return "bg-[#4682B4] text-foreground border-[#36648B]";
      case "Deployed":
        return "bg-[#4682B4] text-foreground border-[#36648B]";
      case "Maintenance":
        return "bg-[#B8860B] text-foreground border-[#8B6914]";
      case "Compromised":
        return "bg-destructive text-destructive-foreground border-[#6B2A2A]";
      case "Injured":
        return "bg-[#B8860B] text-foreground border-[#8B6914]";
      case "Missing":
        return "bg-destructive text-destructive-foreground border-[#6B2A2A]";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getPersonnelByIdPersistence = (personnelId: string): Personnel | undefined => {
    return team.personnel?.find((p) => p.personnelId === personnelId);
  };

  const getOnFootPersonnel = () => {
    return team.personnel?.filter(
      (p) => !p.assignedTo || p.assignedTo === "on-foot"
    ) || [];
  };

  // Infantry Vehicle Specs for display
  const infantryVehicleSpecs: any = {
    "M113 APC": { troops: 13, speed: "66 km/h", range: "480 km" },
    "APC Talha": { troops: 13, speed: "65 km/h", range: "480 km" },
    "APC Saad": { troops: 13, speed: "65 km/h", range: "500 km" },
    "BTR-70": { troops: 10, speed: "80 km/h", range: "600 km" },
    Truck: { troops: 22, speed: "80 km/h", range: "700 km" },
    "Toyota Hilux Military": { troops: 8, speed: "110 km/h", range: "800 km" },
    Pickup: { troops: 5, speed: "110 km/h", range: "800 km" },
  };

  const tankSpecs: any = {
    "Al-Khalid": {
      mainGun: "125mm",
      enginePower: "1200 HP",
      maxSpeed: "72 km/h",
      crewCapacity: 3,
    },
    "Al-Khalid I": {
      mainGun: "125mm",
      enginePower: "1200 HP",
      maxSpeed: "70 km/h",
      crewCapacity: 3,
    },
    "VT-4 (Al-Haider)": {
      mainGun: "125mm",
      enginePower: "1300 HP",
      maxSpeed: "70 km/h",
      crewCapacity: 3,
    },
    "T-80UD": {
      mainGun: "125mm",
      enginePower: "1000 HP",
      maxSpeed: "70 km/h",
      crewCapacity: 3,
    },
    "Al-Zarrar": {
      mainGun: "125mm",
      enginePower: "1000 HP",
      maxSpeed: "65 km/h",
      crewCapacity: 4,
    },
  };

  return (
    <div className="flex-1 overflow-y-auto bg-background">
      <div className="p-8 max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="mb-6 px-4 py-2 bg-muted hover:bg-muted/80 border border-border rounded-sm transition-colors flex items-center gap-2 text-sm uppercase tracking-wide"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Teams
        </button>

        {/* Team Header */}
        <div className="mb-6 bg-card border-2 border-accent rounded">
          <div className="bg-accent/20 border-b-2 border-accent px-6 py-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl tracking-wider uppercase mb-3">
                  {team.name}
                </h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                  <p className="text-sm text-muted-foreground">
                    <span className="uppercase tracking-wide">Team ID:</span>{" "}
                    <span className="font-mono text-foreground">{team.id}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <span className="uppercase tracking-wide">Category:</span>{" "}
                    <span className="text-foreground">{team.category}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <span className="uppercase tracking-wide">
                      Team Leader:
                    </span>{" "}
                    <span className="text-foreground">
                      {team.rank} {team.leader}
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <span className="uppercase tracking-wide">Branch:</span>{" "}
                    <span className="text-foreground">
                      {team.branch} - {team.secondaryType}
                    </span>
                  </p>
                  {team.secondInCommand && (
                    <p className="text-sm text-muted-foreground">
                      <span className="uppercase tracking-wide">2IC:</span>{" "}
                      <span className="text-foreground">
                        {
                          getPersonnelByIdPersistence(team.secondInCommand)
                            ?.rank
                        }{" "}
                        {
                          getPersonnelByIdPersistence(team.secondInCommand)
                            ?.name
                        }
                      </span>
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    <span className="uppercase tracking-wide">
                      Team Size:
                    </span>{" "}
                    <span className="text-foreground">
                      {team.teamSize} Personnel
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <span
                  className={`px-4 py-2 rounded-sm text-sm uppercase tracking-wide border-2 ${getStatusColor(team.status)}`}
                >
                  {team.status}
                </span>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 bg-muted/20">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-accent" />
              <span className="text-sm uppercase tracking-wide text-muted-foreground">
                Mission:
              </span>
              <span className="text-sm">
                {team.assignedMission || "No Active Mission"}
              </span>
            </div>
          </div>
        </div>

        {/* Vehicle Information */}
        {team.vehicleConfigs && team.vehicleConfigs.length > 0 && (
          <div className="mb-6 bg-card border-2 border-border rounded">
            <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
              <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                <div className="w-1 h-6 bg-accent"></div>
                <Truck className="w-6 h-6 text-accent" />
                Vehicle Assets ({team.vehicleCount})
              </h2>
            </div>

            <div className="p-6 space-y-6">
              {team.vehicleConfigs.map((vehicle, index) => {
                const spec = team.branch === "Armored" 
                  ? tankSpecs[vehicle.type]
                  : infantryVehicleSpecs[vehicle.type];

                return (
                  <div
                    key={vehicle.id}
                    className="bg-muted/10 border-2 border-border rounded-sm p-5"
                  >
                    {/* Vehicle Header */}
                    <div className="flex items-start justify-between mb-4 pb-4 border-b border-border">
                      <div>
                        <h3 className="text-xl uppercase tracking-wide mb-1">
                          {vehicle.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {vehicle.type} - {vehicle.category}
                        </p>
                        {spec && (
                          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
                            {team.branch === "Armored" ? (
                              <>
                                <span>Main Gun: {spec.mainGun}</span>
                                <span>Engine: {spec.enginePower}</span>
                                <span>Max Speed: {spec.maxSpeed}</span>
                                <span>Crew: {spec.crewCapacity}</span>
                              </>
                            ) : (
                              <>
                                <span>Troop Capacity: {spec.troops}</span>
                                <span>Speed: {spec.speed}</span>
                                <span>Range: {spec.range}</span>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="px-3 py-1 bg-accent/20 border border-accent rounded-sm text-xs uppercase tracking-wide">
                        #{index + 1}
                      </div>
                    </div>

                    {/* Crew Positions */}
                    <div className="mb-4">
                      <h4 className="text-sm uppercase tracking-wide text-muted-foreground mb-3 flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        Crew Positions
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {Object.entries(vehicle.crew).map(
                          ([role, personnelId]) => {
                            const person = getPersonnelByIdPersistence(
                              personnelId as string
                            );
                            return (
                              <div
                                key={role}
                                className="bg-card border border-accent/50 rounded-sm p-3"
                              >
                                <p className="text-xs uppercase tracking-widest text-accent mb-1">
                                  {role.replace(/([A-Z])/g, " $1").trim()}
                                </p>
                                {person ? (
                                  <>
                                    <p className="text-sm">
                                      {person.personnelId} - {person.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {person.rank} - {person.roleType}
                                    </p>
                                  </>
                                ) : (
                                  <p className="text-sm text-muted-foreground italic">
                                    Unassigned
                                  </p>
                                )}
                              </div>
                            );
                          }
                        )}
                      </div>
                    </div>

                    {/* Troop Compartment */}
                    {vehicle.troopSlots && vehicle.troopSlots.length > 0 && (
                      <div>
                        <h4 className="text-sm uppercase tracking-wide text-muted-foreground mb-3 flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          Troop Compartment ({vehicle.troopSlots.length})
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
                          {vehicle.troopSlots.map((personnelId, idx) => {
                            const person =
                              getPersonnelByIdPersistence(personnelId);
                            return (
                              <div
                                key={idx}
                                className="bg-muted/30 border border-border rounded-sm p-2"
                              >
                                {person ? (
                                  <>
                                    <p className="text-xs font-mono">
                                      {person.personnelId}
                                    </p>
                                    <p className="text-sm">{person.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {person.rank} - {person.roleType}
                                    </p>
                                  </>
                                ) : (
                                  <p className="text-xs text-muted-foreground italic">
                                    Empty Seat
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Personnel Roster */}
        {team.personnel && team.personnel.length > 0 && (
          <div className="mb-6 bg-card border-2 border-border rounded">
            <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
              <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                <div className="w-1 h-6 bg-accent"></div>
                <Users className="w-6 h-6 text-accent" />
                Complete Personnel Roster ({team.personnel.length})
              </h2>
            </div>

            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b-2 border-border">
                      <th className="text-left py-3 px-4 text-xs uppercase tracking-widest text-muted-foreground">
                        Personnel ID
                      </th>
                      <th className="text-left py-3 px-4 text-xs uppercase tracking-widest text-muted-foreground">
                        Name
                      </th>
                      <th className="text-left py-3 px-4 text-xs uppercase tracking-widest text-muted-foreground">
                        Rank
                      </th>
                      <th className="text-left py-3 px-4 text-xs uppercase tracking-widest text-muted-foreground">
                        Role Type
                      </th>
                      <th className="text-left py-3 px-4 text-xs uppercase tracking-widest text-muted-foreground">
                        Specialization
                      </th>
                      <th className="text-left py-3 px-4 text-xs uppercase tracking-widest text-muted-foreground">
                        Assignment
                      </th>
                      <th className="text-left py-3 px-4 text-xs uppercase tracking-widest text-muted-foreground">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {team.personnel.map((person) => {
                      const vehicleAssignment = team.vehicleConfigs?.find(
                        (v) => v.id === person.assignedTo
                      );

                      return (
                        <tr
                          key={person.id}
                          className="border-b border-border hover:bg-muted/10 transition-colors"
                        >
                          <td className="py-3 px-4 font-mono text-sm">
                            {person.personnelId}
                          </td>
                          <td className="py-3 px-4 text-sm">{person.name}</td>
                          <td className="py-3 px-4 text-sm">{person.rank}</td>
                          <td className="py-3 px-4 text-sm">
                            {person.roleType}
                          </td>
                          <td className="py-3 px-4 text-sm">
                            {person.specialization}
                          </td>
                          <td className="py-3 px-4 text-sm">
                            {vehicleAssignment ? (
                              <div>
                                <p className="text-accent">
                                  {vehicleAssignment.name}
                                </p>
                                {person.assignedRole && (
                                  <p className="text-xs text-muted-foreground">
                                    {person.assignedRole
                                      .replace(/([A-Z])/g, " $1")
                                      .trim()}
                                  </p>
                                )}
                              </div>
                            ) : person.assignedTo === "on-foot" ? (
                              <span className="text-muted-foreground italic">
                                On Foot
                              </span>
                            ) : (
                              <span className="text-muted-foreground italic">
                                Unassigned
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-1 rounded-sm text-xs uppercase tracking-wide ${getStatusColor(person.status)}`}
                            >
                              {person.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* On Foot Personnel Warning */}
              {getOnFootPersonnel().length > 0 && (
                <div className="mt-6 p-4 bg-[#B8860B]/20 border-2 border-[#B8860B] rounded-sm flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-[#B8860B] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm uppercase tracking-wide mb-1">
                      Warning: Personnel On Foot
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {getOnFootPersonnel().length} soldier(s) are not assigned
                      to any vehicle and are operating on foot.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Enemy Team - Estimated Information */}
        {team.category === "Enemy" && (
          <div className="mb-6 bg-card border-2 border-destructive/50 rounded">
            <div className="bg-destructive/20 border-b-2 border-destructive/50 px-6 py-4">
              <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                <div className="w-1 h-6 bg-destructive"></div>
                <AlertCircle className="w-6 h-6 text-destructive" />
                Enemy Unit Information
              </h2>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
                    Estimated Strength
                  </p>
                  <p className="text-2xl">{team.teamSize} Personnel</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
                    Reported Vehicle Type
                  </p>
                  <p className="text-2xl">{team.vehicle}</p>
                </div>
              </div>

              <div className="mt-6 p-4 bg-destructive/10 border border-destructive/30 rounded-sm">
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
                  Intelligence Note
                </p>
                <p className="text-sm text-muted-foreground">
                  This is an enemy unit. Information displayed is based on
                  intelligence estimates and may not be fully accurate.
                  Personnel details are not available for enemy units.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* No Personnel Warning for Friendly Teams */}
        {team.category === "Friendly" &&
          (!team.personnel || team.personnel.length === 0) && (
            <div className="mb-6 p-6 bg-[#B8860B]/20 border-2 border-[#B8860B] rounded-sm flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-[#B8860B] flex-shrink-0" />
              <div>
                <p className="text-sm uppercase tracking-wide mb-1">
                  No Personnel Data
                </p>
                <p className="text-xs text-muted-foreground">
                  This team was created without detailed personnel information.
                  This may be an older team entry or created with limited data.
                </p>
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
