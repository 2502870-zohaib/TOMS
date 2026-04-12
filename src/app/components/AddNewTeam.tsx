import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Shield,
  Users,
  UserCheck,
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
  assignedTo?: string; // Asset ID or 'on-foot'
  assignedRole?: string; // Role in vehicle
  specialRole?: string; // For Armored: Regiment Commander, Squadron X Commander, Troop X Commander
}

interface VehicleConfig {
  id: string;
  type: string;
  category: string;
  name: string;
  crew: {
    [key: string]: string; // role: personnelId
  };
  troopSlots: string[]; // array of personnel IDs in troop compartment
}

interface AddNewTeamProps {
  onBack: () => void;
  onSaveTeam: (team: any) => void;
  existingTeams: any[];
}

// Pakistan Army Full Rank List
const pakistanRanks = {
  commissioned: [
    "Second Lieutenant",
    "Lieutenant",
    "Captain",
    "Major",
    "Lieutenant Colonel",
    "Colonel",
    "Brigadier",
    "Major General",
    "Lieutenant General",
    "General",
  ],
  jco: ["Subedar Major", "Subedar", "Naib Subedar"],
  nco: ["Havaldar", "Naik", "Lance Naik", "Sepoy"],
};

const allRanks = [
  ...pakistanRanks.commissioned,
  ...pakistanRanks.jco,
  ...pakistanRanks.nco,
];

// Missions
const missions = [
  "Border Surveillance",
  "Mountain Patrol",
  "Urban Recon Sweep",
  "Counter Terror Operation",
  "Base Defense",
  "Coastal Security",
  "Air Superiority",
  "Close Air Support",
  "Artillery Support",
  "Supply Line Protection",
];

// Infantry Vehicle Specs
const infantryVehicleSpecs: any = {
  // Mechanized
  "M113 APC": {
    driver: true,
    commander: true,
    gunner: false,
    troops: 13,
    speed: "66 km/h",
    range: "480 km",
  },
  "APC Talha": {
    driver: true,
    commander: true,
    gunner: false,
    troops: 13,
    speed: "65 km/h",
    range: "480 km",
  },
  "APC Saad": {
    driver: true,
    commander: true,
    gunner: false,
    troops: 13,
    speed: "65 km/h",
    range: "500 km",
  },
  "BTR-70": {
    driver: true,
    commander: true,
    gunner: true,
    troops: 10,
    speed: "80 km/h",
    range: "600 km",
  },

  // Motorized
  Truck: {
    driver: true,
    commander: false,
    gunner: false,
    troops: 22,
    speed: "80 km/h",
    range: "700 km",
  },
  "Toyota Hilux Military": {
    driver: true,
    commander: false,
    gunner: true,
    troops: 8,
    speed: "110 km/h",
    range: "800 km",
  },
  Pickup: {
    driver: true,
    commander: false,
    gunner: false,
    troops: 5,
    speed: "110 km/h",
    range: "800 km",
  },
};

// Tank specs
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

// Air Force Ranks
const airForceRanks = [
  "Pilot Officer",
  "Flying Officer",
  "Flight Lieutenant",
  "Squadron Leader",
  "Wing Commander",
  "Group Captain",
];

// Jet Specifications
const jetSpecs: any = {
  "JF-17 Thunder (JF-17A)": {
    maxSpeed: "Mach 1.6 (~1,975 km/h)",
    range: "~3,480 km ferry",
    crewCapacity: 1,
    variant: "JF-17A",
    family: "JF-17 Thunder",
  },
  "JF-17 Thunder (JF-17B)": {
    maxSpeed: "Mach 1.6 (~1,975 km/h)",
    range: "~3,300 km ferry",
    crewCapacity: 2,
    variant: "JF-17B",
    family: "JF-17 Thunder",
  },
  "JF-17 Thunder Block III": {
    maxSpeed: "Mach 1.6 (~1,975 km/h)",
    range: "~3,480 km ferry",
    crewCapacity: 1,
    variant: "Block III",
    family: "JF-17 Thunder",
  },
  "F-16C Fighting Falcon": {
    maxSpeed: "Mach 2.0 (~2,414 km/h)",
    range: "~4,220 km ferry",
    crewCapacity: 1,
    variant: "F-16C",
    family: "F-16 Fighting Falcon",
  },
  "F-16D Fighting Falcon": {
    maxSpeed: "Mach 2.0 (~2,414 km/h)",
    range: "~4,220 km ferry",
    crewCapacity: 2,
    variant: "F-16D",
    family: "F-16 Fighting Falcon",
  },
  "F-16 Block 52 Fighting Falcon": {
    maxSpeed: "Mach 2.0 (~2,414 km/h)",
    range: "~4,220 km ferry",
    crewCapacity: 1,
    variant: "Block 52",
    family: "F-16 Fighting Falcon",
  },
  "Chengdu J-10C": {
    maxSpeed: "Mach 1.8 (~2,200 km/h)",
    range: "~2,950 km ferry",
    crewCapacity: 1,
    variant: "J-10C",
    family: "J-10 Vigorous Dragon",
  },
  "Chengdu J-10S": {
    maxSpeed: "Mach 1.8 (~2,200 km/h)",
    range: "~2,950 km ferry",
    crewCapacity: 2,
    variant: "J-10S",
    family: "J-10 Vigorous Dragon",
  },
  "Dassault Mirage III ROSE": {
    maxSpeed: "Mach 2.2 (~2,350 km/h)",
    range: "~2,400 km",
    crewCapacity: 1,
    variant: "ROSE",
    family: "Dassault Mirage III ROSE",
  },
  "Dassault Mirage 5PA": {
    maxSpeed: "Mach 2.1 (~2,200 km/h)",
    range: "~2,400 km",
    crewCapacity: 1,
    variant: "5PA",
    family: "Dassault Mirage 5",
  },
  "Dassault Mirage 5PA2": {
    maxSpeed: "Mach 2.1 (~2,200 km/h)",
    range: "~2,400 km",
    crewCapacity: 1,
    variant: "5PA2",
    family: "Dassault Mirage 5",
  },
  "Dassault Mirage 5PA3": {
    maxSpeed: "Mach 2.1 (~2,200 km/h)",
    range: "~2,400 km",
    crewCapacity: 1,
    variant: "5PA3",
    family: "Dassault Mirage 5",
  },
  "Dassault Mirage 5D": {
    maxSpeed: "Mach 2.1 (~2,200 km/h)",
    range: "~2,400 km",
    crewCapacity: 2,
    variant: "5D",
    family: "Dassault Mirage 5",
  },
};

// Jet families and their variants (in display order)
const jetFamilies: any = {
  "J-10 Vigorous Dragon": ["Chengdu J-10C", "Chengdu J-10S"],
  "JF-17 Thunder": [
    "JF-17 Thunder Block III",
    "JF-17 Thunder (JF-17A)",
    "JF-17 Thunder (JF-17B)",
  ],
  "F-16 Fighting Falcon": [
    "F-16 Block 52 Fighting Falcon",
    "F-16C Fighting Falcon",
    "F-16D Fighting Falcon",
  ],
  "Dassault Mirage III ROSE": ["Dassault Mirage III ROSE"],
  "Dassault Mirage 5": [
    "Dassault Mirage 5PA",
    "Dassault Mirage 5PA2",
    "Dassault Mirage 5PA3",
    "Dassault Mirage 5D",
  ],
};

// Helicopter Specifications
const helicopterSpecs: any = {
  "Z-10ME": {
    maxSpeed: "~300 km/h",
    range: "~800 km",
    crewCapacity: 2,
    troopCapacity: 0,
    category: "Attack Helicopters",
  },
  "Bell AH-1 Cobra": {
    maxSpeed: "~280 km/h",
    range: "~560 km",
    crewCapacity: 2,
    troopCapacity: 0,
    category: "Attack Helicopters",
  },
  "Mi-35M": {
    maxSpeed: "~310 km/h",
    range: "~450 km",
    crewCapacity: 2,
    troopCapacity: 8,
    category: "Hybrid Helicopters",
    hasCrewChief: true,
  },
  "Mi-17": {
    maxSpeed: "~250 km/h",
    range: "~580 km",
    crewCapacity: 3,
    troopCapacity: 24,
    category: "Transport Helicopters",
  },
  "CH-47 Chinook": {
    maxSpeed: "~315 km/h",
    range: "~740 km",
    crewCapacity: 3,
    troopCapacity: 33,
    category: "Transport Helicopters",
  },
  "Bell 412": {
    maxSpeed: "~260 km/h",
    range: "~745 km",
    crewCapacity: 2,
    troopCapacity: 13,
    category: "Transport Helicopters",
  },
};

// Helicopter families and their variants
const helicopterFamilies: any = {
  "Attack Helicopters": ["Z-10ME", "Bell AH-1 Cobra"],
  "Transport Helicopters": ["Mi-17", "CH-47 Chinook", "Bell 412"],
  "Hybrid Helicopters": ["Mi-35M"],
};

// Artillery Specifications
const artillerySpecs: any = {
  "M109A5": {
    firingRange: "~30 km",
    operationalRange: "~350 km",
    crewCapacity: 4,
    mobility: "Tracked",
    category: "Self-Propelled Artillery",
  },
  "SH-15": {
    firingRange: "~53 km",
    operationalRange: "~600 km",
    crewCapacity: 4,
    mobility: "Wheeled",
    category: "Self-Propelled Artillery",
  },
  "M198 Howitzer": {
    firingRange: "~22 km",
    crewCapacity: 8,
    category: "Towed Artillery",
  },
  "D-30 Howitzer": {
    firingRange: "~15 km",
    crewCapacity: 6,
    category: "Towed Artillery",
  },
  "A-100 MLRS": {
    firingRange: "~100 km",
    operationalRange: "~650 km",
    crewCapacity: 3,
    category: "Rocket Artillery",
  },
  "KRL-122 MLRS": {
    firingRange: "~40 km",
    operationalRange: "~600 km",
    crewCapacity: 3,
    category: "Rocket Artillery",
  },
};

export function AddNewTeam({
  onBack,
  onSaveTeam,
  existingTeams,
}: AddNewTeamProps) {
  // Category Selection
  const [teamCategory, setTeamCategory] = useState<
    "Friendly" | "Enemy"
  >("Friendly");

  // Basic Info
  const [teamId, setTeamId] = useState("");
  const [teamName, setTeamName] = useState("");
  const [primaryBranch, setPrimaryBranch] = useState<
    | "Infantry"
    | "Armored"
    | "Artillery"
    | "Air Support"
    | "Recon"
    | "Engineering"
    | "Logistics"
  >("Infantry");
  const [secondaryBranch, setSecondaryBranch] = useState("");
  const [leaderName, setLeaderName] = useState("");
  const [leaderRank, setLeaderRank] = useState("Captain");
  const [missionAssignment, setMissionAssignment] =
    useState("");
  const [teamStatus, setTeamStatus] = useState<
    "Active" | "Standby" | "Maintenance" | "Compromised"
  >("Active");

  // Enemy Team Fields
  const [estimatedStrength, setEstimatedStrength] =
    useState("");
  const [enemyVehicle, setEnemyVehicle] = useState("");

  // Manpower
  const [totalPersonnel, setTotalPersonnel] = useState(0);
  const [personnel, setPersonnel] = useState<Personnel[]>([]);
  const [secondInCommand, setSecondInCommand] = useState("");

  // Infantry Vehicles - Multiple Types
  const [m113Count, setM113Count] = useState(0);
  const [talhaCount, setTalhaCount] = useState(0);
  const [saadCount, setSaadCount] = useState(0);
  const [btr70Count, setBtr70Count] = useState(0);
  const [truckCount, setTruckCount] = useState(0);
  const [hiluxCount, setHiluxCount] = useState(0);
  const [pickupCount, setPickupCount] = useState(0);

  // Armored - New Hierarchical System
  const [squadronCount, setSquadronCount] = useState(0);
  const [troopCount, setTroopCount] = useState(1);
  const [tankType, setTankType] = useState("Al-Khalid"); // Default tank type

  // Squadron-Troop dependency validation
  useEffect(() => {
    if (primaryBranch === "Armored" && secondaryBranch === "Armored Unit") {
      // Calculate max troops based on squadron count
      let maxTroops;
      if (squadronCount === 0) {
        maxTroops = 2;
      } else {
        maxTroops = squadronCount * 3;
      }

      // Auto-adjust if troops exceed max
      if (troopCount > maxTroops) {
        setTroopCount(maxTroops);
      }

      // Enforce minimum 1 troop
      if (troopCount < 1) {
        setTroopCount(1);
      }
    }
  }, [squadronCount, primaryBranch, secondaryBranch]);

  // Air Support - Fighter Unit
  const [selectedJetFamily, setSelectedJetFamily] = useState("");
  const [jf17aCount, setJf17aCount] = useState(0);
  const [jf17bCount, setJf17bCount] = useState(0);
  const [jf17Block3Count, setJf17Block3Count] = useState(0);
  const [f16cCount, setF16cCount] = useState(0);
  const [f16dCount, setF16dCount] = useState(0);
  const [f16Block52Count, setF16Block52Count] = useState(0);
  const [j10cCount, setJ10cCount] = useState(0);
  const [j10sCount, setJ10sCount] = useState(0);
  const [mirage3Count, setMirage3Count] = useState(0);
  const [mirage5paCount, setMirage5paCount] = useState(0);
  const [mirage5pa2Count, setMirage5pa2Count] = useState(0);
  const [mirage5pa3Count, setMirage5pa3Count] = useState(0);
  const [mirage5dCount, setMirage5dCount] = useState(0);

  // Air Support - Helicopter Unit
  const [z10meCount, setZ10meCount] = useState(0);
  const [ah1CobraCount, setAh1CobraCount] = useState(0);
  const [mi35mCount, setMi35mCount] = useState(0);
  const [mi17Count, setMi17Count] = useState(0);
  const [ch47Count, setCh47Count] = useState(0);
  const [bell412Count, setBell412Count] = useState(0);

  // Artillery
  const [m109a5Count, setM109a5Count] = useState(0);
  const [sh15Count, setSh15Count] = useState(0);
  const [m198Count, setM198Count] = useState(0);
  const [d30Count, setD30Count] = useState(0);
  const [a100Count, setA100Count] = useState(0);
  const [krl122Count, setKrl122Count] = useState(0);

  // Vehicle Configurations
  const [vehicleConfigs, setVehicleConfigs] = useState<
    VehicleConfig[]
  >([]);

  // Generate Team ID on mount
  useEffect(() => {
    const existingTeamNumbers = existingTeams.map((team) => {
      const numPart = team.id.replace("T-", "");
      return parseInt(numPart);
    });
    let newNumber = 101;
    while (existingTeamNumbers.includes(newNumber)) {
      newNumber++;
    }
    setTeamId(`T-${newNumber}`);
  }, [existingTeams]);

  // Reset when primary branch changes
  useEffect(() => {
    setSecondaryBranch("");
    setPersonnel([]);
    setTotalPersonnel(0);
    setVehicleConfigs([]);
    setSecondInCommand("");
  }, [primaryBranch]);

  // Reset when secondary branch changes
  useEffect(() => {
    setPersonnel([]);
    setTotalPersonnel(0);
    setVehicleConfigs([]);
    setSecondInCommand("");
    
    // Update rank when switching to Air Support Fighter Unit
    if (primaryBranch === "Air Support" && secondaryBranch === "Fighter Unit") {
      setLeaderRank("Squadron Leader");
    } else if (primaryBranch === "Air Support" && secondaryBranch === "Helicopter Unit") {
      // Use Army ranks for Helicopter Unit
      setLeaderRank("Captain");
    } else if (primaryBranch !== "Air Support" && !airForceRanks.includes(leaderRank)) {
      // Keep current rank if it's not an air force rank
    } else if (primaryBranch !== "Air Support" && airForceRanks.includes(leaderRank)) {
      // Reset to Captain if switching from Air Support to another branch
      setLeaderRank("Captain");
    }
  }, [secondaryBranch]);

  // Smart personnel management - preserves data when count changes
  useEffect(() => {
    if (totalPersonnel > 0 && secondaryBranch) {
      setPersonnel(prevPersonnel => {
        const currentCount = prevPersonnel.length;
        
        // If increasing count, add new personnel
        if (totalPersonnel > currentCount) {
          const newPersonnelToAdd: Personnel[] = [];
          
          for (let i = currentCount; i < totalPersonnel; i++) {
            let defaultRole = "Rifleman";
            
            // For non-commander personnel, get first available role
            const availableRoles = getRoleOptions().filter(
              (role) =>
                role !== "Commander" &&
                role !== "Assault Commander" &&
                role !== "Vehicle Commander" &&
                role !== "Tank Commander",
            );
            defaultRole = availableRoles[0] || "Rifleman";
            
            newPersonnelToAdd.push({
              id: `person-${Date.now()}-${Math.random()}-${i}`,
              personnelId: `P-${String(i + 1).padStart(3, "0")}`,
              name: "",
              rank: "Sepoy",
              roleType: defaultRole,
              specialization: "",
              status: "Active",
              assignedTo: "on-foot",
            });
          }
          
          return [...prevPersonnel, ...newPersonnelToAdd];
        } 
        // If decreasing count, remove from bottom and clean up assignments
        else if (totalPersonnel < currentCount) {
          const personnelToKeep = prevPersonnel.slice(0, totalPersonnel);
          const personnelToRemove = prevPersonnel.slice(totalPersonnel);
          const idsToRemove = personnelToRemove.map(p => p.id);
          
          // Clean up vehicle assignments for removed personnel
          setVehicleConfigs(prevConfigs => 
            prevConfigs.map(vehicle => {
              const updatedCrew = { ...vehicle.crew };
              const updatedTroopSlots = vehicle.troopSlots ? [...vehicle.troopSlots] : [];
              
              // Remove from crew positions
              Object.keys(updatedCrew).forEach(position => {
                if (idsToRemove.includes(updatedCrew[position] as string)) {
                  updatedCrew[position] = "";
                }
              });
              
              // Remove from troop slots
              const filteredTroopSlots = updatedTroopSlots.filter(
                slotId => !idsToRemove.includes(slotId)
              );
              
              return {
                ...vehicle,
                crew: updatedCrew,
                troopSlots: filteredTroopSlots,
              };
            })
          );
          
          return personnelToKeep;
        }
        
        return prevPersonnel;
      });
    } else if (totalPersonnel === 0) {
      setPersonnel([]);
    }
  }, [totalPersonnel, secondaryBranch]);
  
  // Initialize P-001 on first load or when personnel is empty
  useEffect(() => {
    if (totalPersonnel > 0 && personnel.length === 0 && secondaryBranch) {
      let defaultRole = "Rifleman";
      
      // Set specific roles for P-001
      if (secondaryBranch === "Special Service Group (SSG)") {
        defaultRole = "Assault Commander";
      } else if (secondaryBranch === "Mechanized Infantry") {
        defaultRole = "Vehicle Commander";
      } else if (secondaryBranch === "Motorized Infantry") {
        defaultRole = "Vehicle Commander";
      } else if (
        secondaryBranch === "Regular Infantry" ||
        secondaryBranch === "Mountain Infantry"
      ) {
        defaultRole = "Commander";
      } else if (primaryBranch === "Armored") {
        defaultRole = "Tank Commander";
      } else if (primaryBranch === "Air Support" && secondaryBranch === "Fighter Unit") {
        defaultRole = "Pilot";
      } else if (primaryBranch === "Air Support" && secondaryBranch === "Helicopter Unit") {
        defaultRole = "Pilot";
      } else if (primaryBranch === "Artillery" && secondaryBranch === "Self-Propelled Artillery") {
        defaultRole = "Commander";
      } else if (primaryBranch === "Artillery" && secondaryBranch === "Towed Artillery") {
        defaultRole = "Section Commander";
      } else if (primaryBranch === "Artillery" && secondaryBranch === "Rocket Artillery") {
        defaultRole = "Commander";
      } else {
        defaultRole = "Commander";
      }
      
      const initialPersonnel: Personnel[] = Array.from(
        { length: totalPersonnel },
        (_, i) => {
          let role = defaultRole;
          
          if (i !== 0) {
            const availableRoles = getRoleOptions().filter(
              (r) =>
                r !== "Commander" &&
                r !== "Assault Commander" &&
                r !== "Vehicle Commander" &&
                r !== "Tank Commander",
            );
            role = availableRoles[0] || "Rifleman";
          }
          
          // Set default rank based on branch
          let defaultRank = "Sepoy";
          if (primaryBranch === "Air Support" && secondaryBranch === "Fighter Unit") {
            defaultRank = i === 0 ? leaderRank : "Flying Officer";
          } else if (primaryBranch === "Air Support" && secondaryBranch === "Helicopter Unit") {
            defaultRank = i === 0 ? leaderRank : "Lieutenant";
          } else {
            defaultRank = i === 0 ? leaderRank : "Sepoy";
          }
          
          return {
            id: `person-${Date.now()}-${Math.random()}-${i}`,
            personnelId: `P-${String(i + 1).padStart(3, "0")}`,
            name: i === 0 ? leaderName : "",
            rank: defaultRank,
            roleType: role,
            specialization: "",
            status: "Active",
            assignedTo: "on-foot",
          };
        },
      );
      
      setPersonnel(initialPersonnel);
    }
  }, [totalPersonnel, secondaryBranch, personnel.length]);

  // Update P-001 name when leader name changes
  useEffect(() => {
    if (personnel.length > 0 && personnel[0]) {
      setPersonnel(
        personnel.map((p, idx) =>
          idx === 0 ? { ...p, name: leaderName } : p,
        ),
      );
    }
  }, [leaderName]);

  // Update P-001 rank when leader rank changes
  useEffect(() => {
    if (personnel.length > 0 && personnel[0]) {
      setPersonnel(
        personnel.map((p, idx) =>
          idx === 0 ? { ...p, rank: leaderRank } : p,
        ),
      );
    }
  }, [leaderRank]);

  const updatePersonnel = (
    id: string,
    field: keyof Personnel,
    value: string,
  ) => {
    // If role is being changed, unassign from vehicle
    if (field === "roleType") {
      const person = personnel.find(p => p.id === id);
      const oldRole = person?.roleType;
      
      // If role is actually changing and person is assigned to a vehicle
      if (oldRole !== value && person?.assignedTo && person.assignedTo !== "on-foot") {
        // Remove from vehicle assignment
        setVehicleConfigs(prevConfigs =>
          prevConfigs.map(vehicle => {
            // Remove from crew positions
            const updatedCrew = { ...vehicle.crew };
            Object.keys(updatedCrew).forEach(position => {
              if (updatedCrew[position] === id) {
                updatedCrew[position] = "";
              }
            });
            
            // Remove from troop slots
            const updatedTroopSlots = vehicle.troopSlots 
              ? vehicle.troopSlots.filter(slotId => slotId !== id)
              : [];
            
            return {
              ...vehicle,
              crew: updatedCrew,
              troopSlots: updatedTroopSlots,
            };
          })
        );
        
        // Update personnel with new role and set to on-foot
        setPersonnel(
          personnel.map((p) =>
            p.id === id 
              ? { ...p, [field]: value, assignedTo: "on-foot", assignedRole: undefined } 
              : p,
          ),
        );
        return;
      }
    }
    
    // For all other field updates (or role update when not assigned)
    setPersonnel(
      personnel.map((p) =>
        p.id === id ? { ...p, [field]: value } : p,
      ),
    );
  };

  const getSecondaryOptions = () => {
    switch (primaryBranch) {
      case "Infantry":
        return [
          "Regular Infantry",
          "Mountain Infantry",
          "Mechanized Infantry",
          "Motorized Infantry",
          "Special Service Group (SSG)",
        ];
      case "Armored":
        return ["Armored Unit"];
      case "Artillery":
        return [
          "Self-Propelled Artillery",
          "Towed Artillery",
          "Rocket Artillery",
        ];
      case "Air Support":
        return ["Fighter Unit", "Helicopter Unit"];
      case "Recon":
        return [
          "Scout Team",
          "Sniper Team",
          "UAV Unit",
          "Signals Intelligence Unit",
        ];
      case "Engineering":
        return [
          "Combat Engineers",
          "Bomb Disposal",
          "Bridge Unit",
        ];
      case "Logistics":
        return [
          "Transport Unit",
          "Fuel Supply Unit",
          "Ration Supply Unit",
          "Signals Support Unit",
        ];
      default:
        return [];
    }
  };

  const getRoleOptions = (): string[] => {
    if (!primaryBranch || !secondaryBranch) return [];

    if (primaryBranch === "Infantry") {
      const baseRoles = [
        "Rifleman",
        "Grenadier",
        "Machine Gunner",
        "Assistant Gunner",
        "Sniper",
        "Medic",
        "Radio Operator",
        "Scout",
      ];

      if (secondaryBranch === "Regular Infantry") {
        return ["Commander", ...baseRoles];
      } else if (secondaryBranch === "Mountain Infantry") {
        return [
          "Commander",
          ...baseRoles,
          "Climber Specialist",
          "Heavy Load Carrier",
        ];
      } else if (secondaryBranch === "Mechanized Infantry") {
        return [
          "Vehicle Commander",
          ...baseRoles,
          "APC Driver",
          "APC Gunner",
        ];
      } else if (secondaryBranch === "Motorized Infantry") {
        return [
          "Vehicle Commander",
          ...baseRoles,
          "Vehicle Driver",
          "Mounted Gunner",
        ];
      } else if (
        secondaryBranch === "Special Service Group (SSG)"
      ) {
        return [
          "Assault Commander",
          "Assault Operator",
          "Sniper",
          "Breacher",
          "Communications Specialist",
          "Combat Medic",
        ];
      }
      return baseRoles;
    } else if (primaryBranch === "Armored") {
      return [
        "Tank Commander",
        "Gunner",
        "Loader",
        "Driver",
        "Technical Support",
      ];
    } else if (primaryBranch === "Air Support") {
      if (secondaryBranch === "Fighter Unit") {
        return ["Pilot", "Co-Pilot"];
      } else if (secondaryBranch === "Helicopter Unit") {
        // Return all possible helicopter roles - will be filtered in UI based on helicopter type
        return ["Pilot", "Co-Pilot", "Gunner", "Crew Chief"];
      }
    } else if (primaryBranch === "Artillery") {
      if (secondaryBranch === "Self-Propelled Artillery") {
        return ["Commander", "Gunner", "Loader", "Driver"];
      } else if (secondaryBranch === "Towed Artillery") {
        return ["Section Commander", "Gunner", "Assistant Gunner", "Loader", "Ammo Handler", "Driver"];
      } else if (secondaryBranch === "Rocket Artillery") {
        return ["Commander", "Gunner", "Driver"];
      }
    }

    return [];
  };

  const initializeInfantryVehicles = () => {
    const newConfigs: VehicleConfig[] = [];
    const existingVehicles = [...vehicleConfigs];
    const vehicleTypeOrder = ["M113 APC", "APC Talha", "APC Saad", "BTR-70", "Truck", "Toyota Hilux Military", "Pickup"];
    
    // Build desired vehicle counts
    const desiredCounts: { [key: string]: number } = {};
    if (secondaryBranch === "Mechanized Infantry") {
      desiredCounts["M113 APC"] = m113Count;
      desiredCounts["APC Talha"] = talhaCount;
      desiredCounts["APC Saad"] = saadCount;
      desiredCounts["BTR-70"] = btr70Count;
    } else if (secondaryBranch === "Motorized Infantry") {
      desiredCounts["Truck"] = truckCount;
      desiredCounts["Toyota Hilux Military"] = hiluxCount;
      desiredCounts["Pickup"] = pickupCount;
    }

    // Track personnel whose vehicles were removed
    const personnelToReassign: string[] = [];

    // Process each vehicle type
    for (const vehicleType of vehicleTypeOrder) {
      const desiredCount = desiredCounts[vehicleType] || 0;
      const existingOfType = existingVehicles.filter(v => v.type === vehicleType);
      
      // Keep existing vehicles of this type (up to desired count)
      for (let i = 0; i < desiredCount; i++) {
        if (i < existingOfType.length) {
          // Keep existing vehicle with all assignments
          newConfigs.push(existingOfType[i]);
        } else {
          // Create new vehicle
          const spec = infantryVehicleSpecs[vehicleType];
          const crewCount =
            (spec.driver ? 1 : 0) +
            (spec.commander ? 1 : 0) +
            (spec.gunner ? 1 : 0);
          const availableSeats = spec.troops - crewCount;
          
          const newVehicle: VehicleConfig = {
            id: `vehicle-${Date.now()}-${Math.random()}`,
            type: vehicleType,
            category: secondaryBranch === "Mechanized Infantry" ? "Mechanized" : "Motorized",
            name: `${vehicleType} ${i + 1}`,
            crew: {},
            troopSlots: new Array(availableSeats).fill(""),
          };

          // Initialize crew structure based on vehicle type
          if (spec.commander) newVehicle.crew.commander = "";
          if (spec.driver) newVehicle.crew.driver = "";
          if (spec.gunner) newVehicle.crew.gunner = "";

          newConfigs.push(newVehicle);
        }
      }

      // Vehicles of this type that were removed (count decreased)
      for (let i = desiredCount; i < existingOfType.length; i++) {
        const removedVehicle = existingOfType[i];
        // Collect all personnel from this vehicle to reassign
        Object.values(removedVehicle.crew).forEach(pId => {
          if (pId) personnelToReassign.push(pId);
        });
        removedVehicle.troopSlots.forEach(pId => {
          if (pId) personnelToReassign.push(pId);
        });
      }
    }

    // Reset removed personnel to on-foot
    if (personnelToReassign.length > 0) {
      setPersonnel(prev => 
        prev.map(p => 
          personnelToReassign.includes(p.id)
            ? { ...p, assignedTo: "on-foot", assignedRole: undefined }
            : p
        )
      );
    }

    setVehicleConfigs(newConfigs);

    // Handle P-001 assignment
    if (newConfigs.length > 0 && personnel[0]) {
      const teamLeader = personnel[0];
      
      // Check if P-001's vehicle still exists
      const teamLeaderVehicleExists = newConfigs.some(v => v.id === teamLeader.assignedTo);
      
      if (!teamLeaderVehicleExists || !teamLeader.assignedTo || teamLeader.assignedTo === "on-foot") {
        // Auto-assign P-001 to first vehicle commander (for Mechanized Infantry)
        if (secondaryBranch === "Mechanized Infantry") {
          // Find first vehicle with empty commander slot or reassign to first vehicle
          const firstVehicle = newConfigs[0];
          
          // Update vehicle config
          setVehicleConfigs(configs => 
            configs.map((c, idx) => 
              idx === 0
                ? { ...c, crew: { ...c.crew, commander: teamLeader.id } }
                : c
            )
          );

          // Update personnel
          setPersonnel(prev =>
            prev.map((p, idx) =>
              idx === 0
                ? {
                    ...p,
                    assignedTo: firstVehicle.id,
                    assignedRole: "commander",
                  }
                : p
            )
          );
        }
      }
    }
  };

  // Old tank initialization - no longer used with new Armored Unit system
  // Kept for reference only
  const initializeArmoredVehicles = () => {
    // This function is deprecated - use generateArmoredHierarchy instead
    return;
  };

  const initializeFighterJets = () => {
    if (!selectedJetFamily) return;

    const newConfigs: VehicleConfig[] = [];
    const existingJets = [...vehicleConfigs];
    
    // Define jet variants for the selected family
    const jetVariants = jetFamilies[selectedJetFamily] || [];
    
    // Build desired jet counts based on selected family
    const desiredCounts: { [key: string]: number } = {};
    
    if (selectedJetFamily === "JF-17 Thunder") {
      desiredCounts["JF-17 Thunder (JF-17A)"] = jf17aCount;
      desiredCounts["JF-17 Thunder (JF-17B)"] = jf17bCount;
      desiredCounts["JF-17 Thunder Block III"] = jf17Block3Count;
    } else if (selectedJetFamily === "F-16 Fighting Falcon") {
      desiredCounts["F-16C Fighting Falcon"] = f16cCount;
      desiredCounts["F-16D Fighting Falcon"] = f16dCount;
      desiredCounts["F-16 Block 52 Fighting Falcon"] = f16Block52Count;
    } else if (selectedJetFamily === "J-10 Vigorous Dragon") {
      desiredCounts["Chengdu J-10C"] = j10cCount;
      desiredCounts["Chengdu J-10S"] = j10sCount;
    } else if (selectedJetFamily === "Dassault Mirage III ROSE") {
      desiredCounts["Dassault Mirage III ROSE"] = mirage3Count;
    } else if (selectedJetFamily === "Dassault Mirage 5") {
      desiredCounts["Dassault Mirage 5PA"] = mirage5paCount;
      desiredCounts["Dassault Mirage 5PA2"] = mirage5pa2Count;
      desiredCounts["Dassault Mirage 5PA3"] = mirage5pa3Count;
      desiredCounts["Dassault Mirage 5D"] = mirage5dCount;
    }

    // Track personnel whose jets were removed
    const personnelToReassign: string[] = [];

    // Process each jet variant
    for (const jetType of jetVariants) {
      const desiredCount = desiredCounts[jetType] || 0;
      const existingOfType = existingJets.filter(j => j.type === jetType);
      
      // Keep existing jets of this type (up to desired count)
      for (let i = 0; i < desiredCount; i++) {
        if (i < existingOfType.length) {
          // Keep existing jet with all assignments
          newConfigs.push(existingOfType[i]);
        } else {
          // Create new jet
          const spec = jetSpecs[jetType];
          const crewCapacity = spec.crewCapacity;
          
          const newJet: VehicleConfig = {
            id: `jet-${Date.now()}-${Math.random()}`,
            type: jetType,
            category: "Fighter Jet",
            name: `${jetType} ${i + 1}`,
            crew: {
              pilot: "",
              ...(crewCapacity === 2 ? { copilot: "" } : {}),
            },
            troopSlots: [],
          };

          newConfigs.push(newJet);
        }
      }

      // Jets of this type that were removed (count decreased)
      for (let i = desiredCount; i < existingOfType.length; i++) {
        const removedJet = existingOfType[i];
        // Collect all personnel from this jet to reassign
        Object.values(removedJet.crew).forEach(pId => {
          if (pId) personnelToReassign.push(pId);
        });
      }
    }

    // Reset removed personnel to on-foot
    if (personnelToReassign.length > 0) {
      setPersonnel(prev => 
        prev.map(p => 
          personnelToReassign.includes(p.id)
            ? { ...p, assignedTo: "on-foot", assignedRole: undefined }
            : p
        )
      );
    }

    setVehicleConfigs(newConfigs);

    // Handle P-001 assignment
    if (newConfigs.length > 0 && personnel[0]) {
      const teamLeader = personnel[0];
      
      // Check if P-001's jet still exists
      const teamLeaderJetExists = newConfigs.some(j => j.id === teamLeader.assignedTo);
      
      if (!teamLeaderJetExists || !teamLeader.assignedTo || teamLeader.assignedTo === "on-foot") {
        // Auto-assign P-001 to first jet pilot
        const firstJet = newConfigs[0];
        
        // Update jet config
        setVehicleConfigs(configs => 
          configs.map((c, idx) => 
            idx === 0
              ? { ...c, crew: { ...c.crew, pilot: teamLeader.id } }
              : c
          )
        );

        // Update personnel
        setPersonnel(prev =>
          prev.map((p, idx) =>
            idx === 0
              ? {
                  ...p,
                  assignedTo: firstJet.id,
                  assignedRole: "pilot",
                }
              : p
          )
        );
      }
    }
  };

  const initializeHelicopters = () => {
    const newConfigs: VehicleConfig[] = [];
    const existingHelicopters = [...vehicleConfigs];

    // All helicopter types in order
    const helicopterVariants = ["Z-10ME", "Bell AH-1 Cobra", "Mi-35M", "Mi-17", "CH-47 Chinook", "Bell 412"];

    // Build desired helicopter counts
    const desiredCounts: { [key: string]: number } = {
      "Z-10ME": z10meCount,
      "Bell AH-1 Cobra": ah1CobraCount,
      "Mi-35M": mi35mCount,
      "Mi-17": mi17Count,
      "CH-47 Chinook": ch47Count,
      "Bell 412": bell412Count,
    };

    // Track personnel whose helicopters were removed
    const personnelToReassign: string[] = [];

    // Process each helicopter variant
    for (const helicopterType of helicopterVariants) {
      const desiredCount = desiredCounts[helicopterType] || 0;
      const existingOfType = existingHelicopters.filter(h => h.type === helicopterType);

      // Keep existing helicopters of this type (up to desired count)
      for (let i = 0; i < desiredCount; i++) {
        if (i < existingOfType.length) {
          // Keep existing helicopter with all assignments
          newConfigs.push(existingOfType[i]);
        } else {
          // Create new helicopter
          const spec = helicopterSpecs[helicopterType];
          const troopCapacity = spec.troopCapacity || 0;

          const newHelicopter: VehicleConfig = {
            id: `helicopter-${Date.now()}-${Math.random()}`,
            type: helicopterType,
            category: spec.category,
            name: `${helicopterType} ${i + 1}`,
            crew: {},
            troopSlots: troopCapacity > 0 ? new Array(troopCapacity).fill("") : [],
          };

          // Initialize crew positions based on helicopter type
          if (helicopterType === "Z-10ME" || helicopterType === "Bell AH-1 Cobra") {
            // Attack helicopters: Pilot + Gunner only
            newHelicopter.crew = {
              pilot: "",
              gunner: "",
            };
          } else if (helicopterType === "Mi-35M") {
            // Hybrid: Pilot + Gunner + optional Crew Chief
            newHelicopter.crew = {
              pilot: "",
              gunner: "",
              crewChief: "",
            };
          } else if (helicopterType === "Mi-17" || helicopterType === "CH-47 Chinook") {
            // Transport: Pilot + Co-Pilot + Crew Chief
            newHelicopter.crew = {
              pilot: "",
              copilot: "",
              crewChief: "",
            };
          } else if (helicopterType === "Bell 412") {
            // Transport (2 crew): Pilot + Co-Pilot only
            newHelicopter.crew = {
              pilot: "",
              copilot: "",
            };
          }

          newConfigs.push(newHelicopter);
        }
      }

      // Helicopters of this type that were removed (count decreased)
      for (let i = desiredCount; i < existingOfType.length; i++) {
        const removedHelicopter = existingOfType[i];
        // Collect all personnel from this helicopter to reassign
        Object.values(removedHelicopter.crew).forEach(pId => {
          if (pId) personnelToReassign.push(pId);
        });
        // Collect personnel from troop slots
        removedHelicopter.troopSlots?.forEach(pId => {
          if (pId) personnelToReassign.push(pId);
        });
      }
    }

    // Reset removed personnel to on-foot
    if (personnelToReassign.length > 0) {
      setPersonnel(prev =>
        prev.map(p =>
          personnelToReassign.includes(p.id)
            ? { ...p, assignedTo: "on-foot", assignedRole: undefined }
            : p
        )
      );
    }

    setVehicleConfigs(newConfigs);

    // Handle P-001 assignment
    if (newConfigs.length > 0 && personnel[0]) {
      const teamLeader = personnel[0];

      // Check if P-001's helicopter still exists
      const teamLeaderHelicopterExists = newConfigs.some(h => h.id === teamLeader.assignedTo);

      if (!teamLeaderHelicopterExists || !teamLeader.assignedTo || teamLeader.assignedTo === "on-foot") {
        // Auto-assign P-001 to first helicopter pilot
        const firstHelicopter = newConfigs[0];

        // Update helicopter config
        setVehicleConfigs(configs =>
          configs.map((c, idx) =>
            idx === 0
              ? { ...c, crew: { ...c.crew, pilot: teamLeader.id } }
              : c
          )
        );

        // Update personnel
        setPersonnel(prev =>
          prev.map((p, idx) =>
            idx === 0
              ? {
                  ...p,
                  assignedTo: firstHelicopter.id,
                  assignedRole: "pilot",
                }
              : p
          )
        );
      }
    }
  };

  const initializeArtillery = () => {
    const newConfigs: VehicleConfig[] = [];
    const existingArtillery = [...vehicleConfigs];

    // All artillery types in order
    const artilleryTypes = ["M109A5", "SH-15", "M198 Howitzer", "D-30 Howitzer", "A-100 MLRS", "KRL-122 MLRS"];

    // Build desired artillery counts
    const desiredCounts: { [key: string]: number } = {
      "M109A5": m109a5Count,
      "SH-15": sh15Count,
      "M198 Howitzer": m198Count,
      "D-30 Howitzer": d30Count,
      "A-100 MLRS": a100Count,
      "KRL-122 MLRS": krl122Count,
    };

    // Track personnel whose artillery pieces were removed
    const personnelToReassign: string[] = [];

    // Process each artillery type
    for (const artilleryType of artilleryTypes) {
      const desiredCount = desiredCounts[artilleryType] || 0;
      const existingOfType = existingArtillery.filter(a => a.type === artilleryType);

      // Keep existing artillery pieces of this type (up to desired count)
      for (let i = 0; i < desiredCount; i++) {
        if (i < existingOfType.length) {
          // Keep existing artillery piece with all assignments
          newConfigs.push(existingOfType[i]);
        } else {
          // Create new artillery piece
          const spec = artillerySpecs[artilleryType];

          const newArtillery: VehicleConfig = {
            id: `artillery-${Date.now()}-${Math.random()}`,
            type: artilleryType,
            category: spec.category,
            name: `${artilleryType} ${i + 1}`,
            crew: {},
            troopSlots: [],
          };

          // Initialize crew positions based on artillery type
          if (spec.category === "Self-Propelled Artillery") {
            newArtillery.crew = {
              commander: "",
              gunner: "",
              loader: "",
              driver: "",
            };
          } else if (artilleryType === "M198 Howitzer") {
            newArtillery.crew = {
              sectionCommander: "",
              gunner: "",
              assistantGunner: "",
              loader1: "",
              loader2: "",
              ammoHandler1: "",
              ammoHandler2: "",
              driver: "",
            };
          } else if (artilleryType === "D-30 Howitzer") {
            newArtillery.crew = {
              sectionCommander: "",
              gunner: "",
              assistantGunner: "",
              loader: "",
              ammoHandler: "",
              driver: "",
            };
          } else if (spec.category === "Rocket Artillery") {
            newArtillery.crew = {
              commander: "",
              gunner: "",
              driver: "",
            };
          }

          newConfigs.push(newArtillery);
        }
      }

      // Artillery pieces of this type that were removed (count decreased)
      for (let i = desiredCount; i < existingOfType.length; i++) {
        const removedArtillery = existingOfType[i];
        // Collect all personnel from this artillery piece to reassign
        Object.values(removedArtillery.crew).forEach(pId => {
          if (pId) personnelToReassign.push(pId);
        });
      }
    }

    // Reset removed personnel to on-foot
    if (personnelToReassign.length > 0) {
      setPersonnel(prev =>
        prev.map(p =>
          personnelToReassign.includes(p.id)
            ? { ...p, assignedTo: "on-foot", assignedRole: undefined }
            : p
        )
      );
    }

    setVehicleConfigs(newConfigs);

    // Handle P-001 assignment
    if (newConfigs.length > 0 && personnel[0]) {
      const teamLeader = personnel[0];

      // Check if P-001's artillery piece still exists
      const teamLeaderArtilleryExists = newConfigs.some(a => a.id === teamLeader.assignedTo);

      if (!teamLeaderArtilleryExists || !teamLeader.assignedTo || teamLeader.assignedTo === "on-foot") {
        // Auto-assign P-001 to first artillery piece commander/section commander
        const firstArtillery = newConfigs[0];
        const commanderRole = firstArtillery.crew.hasOwnProperty("sectionCommander") ? "sectionCommander" : "commander";

        // Update artillery config
        setVehicleConfigs(configs =>
          configs.map((c, idx) =>
            idx === 0
              ? { ...c, crew: { ...c.crew, [commanderRole]: teamLeader.id } }
              : c
          )
        );

        // Update personnel
        setPersonnel(prev =>
          prev.map((p, idx) =>
            idx === 0
              ? {
                  ...p,
                  assignedTo: firstArtillery.id,
                  assignedRole: commanderRole,
                }
              : p
          )
        );
      }
    }
  };

  // Armored Unit Auto-Generation System
  const calculateArmoredTotalTanks = () => {
    // Base formula: (Troops × 3) + Squadrons
    // Regiment Commander Tank: +1 if Squadrons ≥ 2

    let tanks = troopCount * 3; // Base troop tanks

    if (squadronCount === 0) {
      // No squadron layer: only troop tanks
      return tanks;
    } else if (squadronCount === 1) {
      // 1 Squadron: add 1 squadron command tank
      return tanks + 1;
    } else {
      // 2+ Squadrons: add squadron command tanks + 1 regiment command tank
      return tanks + squadronCount + 1;
    }
  };

  const calculateArmoredTotalPersonnel = () => {
    const totalTanks = calculateArmoredTotalTanks();
    // Each tank needs 3 or 4 crew depending on tank type
    const spec = tankSpecs[tankType];
    if (!spec) return totalTanks * 3; // Default to 3 per tank

    return totalTanks * spec.crewCapacity;
  };

  const getMaxTroopsForSquadrons = () => {
    if (squadronCount === 0) return 2;
    return squadronCount * 3;
  };

  const generateArmoredHierarchy = () => {
    if (secondaryBranch !== "Armored Unit") return;

    // Validate: Prevent invalid state
    if (troopCount < 1) {
      alert("Error: Minimum 1 troop required.");
      return;
    }

    const maxTroops = squadronCount * 3;
    if (squadronCount > 0 && troopCount > maxTroops) {
      alert(`Error: With ${squadronCount} squadron(s), maximum ${maxTroops} troops allowed.`);
      return;
    }

    const totalTanks = calculateArmoredTotalTanks();
    const totalPersonnelCount = calculateArmoredTotalPersonnel();

    // Generate personnel with strict rank and role assignments
    const newPersonnel: Personnel[] = [];
    let personnelIndex = 0;

    // CASE 1: Zero Squadrons (Special Case)
    if (squadronCount === 0) {
      // P-001 is Troop Commander with rank Captain (FIXED)
      newPersonnel.push({
        id: `person-${Date.now()}-${Math.random()}-${personnelIndex}`,
        personnelId: "P-001",
        name: leaderName || "",
        rank: "Captain",
        roleType: "Tank Commander",
        specialization: "",
        status: "Active",
        assignedTo: "on-foot",
        specialRole: "Troop 1 Commander",
      });
      personnelIndex++;

      // Additional troop commanders if more than 1 troop
      for (let i = 1; i < troopCount; i++) {
        newPersonnel.push({
          id: `person-${Date.now()}-${Math.random()}-${personnelIndex}`,
          personnelId: `P-${String(personnelIndex + 1).padStart(3, "0")}`,
          name: "",
          rank: "Captain",
          roleType: "Tank Commander",
          specialization: "",
          status: "Active",
          assignedTo: "on-foot",
          specialRole: `Troop ${i + 1} Commander`,
        });
        personnelIndex++;
      }
    }
    // CASE 2: One Squadron
    else if (squadronCount === 1) {
      // P-001 is Squadron Commander with rank Major (FIXED)
      newPersonnel.push({
        id: `person-${Date.now()}-${Math.random()}-${personnelIndex}`,
        personnelId: "P-001",
        name: leaderName || "",
        rank: "Major",
        roleType: "Tank Commander",
        specialization: "",
        status: "Active",
        assignedTo: "on-foot",
        specialRole: "Squadron 1 Commander",
      });
      personnelIndex++;

      // Troop Commanders
      for (let i = 0; i < troopCount; i++) {
        newPersonnel.push({
          id: `person-${Date.now()}-${Math.random()}-${personnelIndex}`,
          personnelId: `P-${String(personnelIndex + 1).padStart(3, "0")}`,
          name: "",
          rank: "Captain",
          roleType: "Tank Commander",
          specialization: "",
          status: "Active",
          assignedTo: "on-foot",
          specialRole: `Troop ${i + 1} Commander`,
        });
        personnelIndex++;
      }
    }
    // CASE 3: Two or More Squadrons
    else {
      // P-001 is Regiment Commander with rank Lieutenant Colonel (FIXED)
      newPersonnel.push({
        id: `person-${Date.now()}-${Math.random()}-${personnelIndex}`,
        personnelId: "P-001",
        name: leaderName || "",
        rank: "Lieutenant Colonel",
        roleType: "Tank Commander",
        specialization: "",
        status: "Active",
        assignedTo: "on-foot",
        specialRole: "Regiment Commander",
      });
      personnelIndex++;

      // Squadron Commanders
      for (let i = 0; i < squadronCount; i++) {
        newPersonnel.push({
          id: `person-${Date.now()}-${Math.random()}-${personnelIndex}`,
          personnelId: `P-${String(personnelIndex + 1).padStart(3, "0")}`,
          name: "",
          rank: "Major",
          roleType: "Tank Commander",
          specialization: "",
          status: "Active",
          assignedTo: "on-foot",
          specialRole: `Squadron ${i + 1} Commander`,
        });
        personnelIndex++;
      }

      // Troop Commanders
      for (let i = 0; i < troopCount; i++) {
        newPersonnel.push({
          id: `person-${Date.now()}-${Math.random()}-${personnelIndex}`,
          personnelId: `P-${String(personnelIndex + 1).padStart(3, "0")}`,
          name: "",
          rank: "Captain",
          roleType: "Tank Commander",
          specialization: "",
          status: "Active",
          assignedTo: "on-foot",
          specialRole: `Troop ${i + 1} Commander`,
        });
        personnelIndex++;
      }
    }

    // Remaining crew members
    while (personnelIndex < totalPersonnelCount) {
      // Cycle through: Gunner, Loader, Driver
      const crewRoles = ["Gunner", "Loader", "Driver"];
      const role = crewRoles[(personnelIndex - newPersonnel.filter(p => p.specialRole).length) % crewRoles.length];

      newPersonnel.push({
        id: `person-${Date.now()}-${Math.random()}-${personnelIndex}`,
        personnelId: `P-${String(personnelIndex + 1).padStart(3, "0")}`,
        name: "",
        rank: "Havildar",
        roleType: role,
        specialization: "",
        status: "Active",
        assignedTo: "on-foot",
      });
      personnelIndex++;
    }

    setPersonnel(newPersonnel);
    setTotalPersonnel(totalPersonnelCount);

    // Generate tanks
    generateArmoredTanks();
  };

  const generateArmoredTanks = () => {
    const totalTanks = calculateArmoredTotalTanks();
    const newTankConfigs: VehicleConfig[] = [];
    const spec = tankSpecs[tankType];

    // CASE 1: No Squadrons (Troop-level only)
    if (squadronCount === 0) {
      // Only create troop tanks (3 per troop)
      for (let troop = 0; troop < troopCount; troop++) {
        for (let tank = 0; tank < 3; tank++) {
          newTankConfigs.push({
            id: `tank-${Date.now()}-${Math.random()}-${troop}-${tank}`,
            type: tankType,
            category: "Tank",
            name: `${tankType} - Troop ${troop + 1} / Tank ${tank + 1}`,
            crew: {
              commander: "",
              gunner: "",
              loader: spec.crewCapacity === 4 ? "" : undefined,
              driver: "",
            },
            troopSlots: [],
          });
        }
      }
    }
    // CASE 2 & 3: Squadrons exist
    else {
      // Add Regiment Command Tank (only if squadrons >= 2)
      if (squadronCount >= 2) {
        newTankConfigs.push({
          id: `tank-regiment-${Date.now()}-${Math.random()}`,
          type: tankType,
          category: "Tank",
          name: `${tankType} - Regiment Command`,
          crew: {
            commander: "",
            gunner: "",
            loader: spec.crewCapacity === 4 ? "" : undefined,
            driver: "",
          },
          troopSlots: [],
        });
      }

      // Distribute troops across squadrons
      const troopsPerSquadron = [];
      const maxTroopsPerSquadron = 3;
      let remainingTroops = troopCount;

      for (let sq = 0; sq < squadronCount; sq++) {
        const troopsInThisSquadron = Math.min(remainingTroops, maxTroopsPerSquadron);
        troopsPerSquadron.push(troopsInThisSquadron);
        remainingTroops -= troopsInThisSquadron;
      }

      let globalTroopNumber = 1;

      // Create squadron command tanks and troop tanks
      for (let sq = 0; sq < squadronCount; sq++) {
        const squadronNumber = sq + 1;
        const troopsInThisSquadron = troopsPerSquadron[sq];

        // Squadron command tank
        newTankConfigs.push({
          id: `tank-squadron-${sq}-${Date.now()}-${Math.random()}`,
          type: tankType,
          category: "Tank",
          name: `${tankType} - Squadron ${squadronNumber} Command`,
          crew: {
            commander: "",
            gunner: "",
            loader: spec.crewCapacity === 4 ? "" : undefined,
            driver: "",
          },
          troopSlots: [],
        });

        // Troop tanks for this squadron
        for (let tr = 0; tr < troopsInThisSquadron; tr++) {
          const troopNumber = globalTroopNumber;

          // Each troop has 3 tanks
          for (let t = 0; t < 3; t++) {
            newTankConfigs.push({
              id: `tank-${Date.now()}-${Math.random()}-${sq}-${tr}-${t}`,
              type: tankType,
              category: "Tank",
              name: `${tankType} - Squadron ${squadronNumber} / Troop ${troopNumber} / Tank ${t + 1}`,
              crew: {
                commander: "",
                gunner: "",
                loader: spec.crewCapacity === 4 ? "" : undefined,
                driver: "",
              },
              troopSlots: [],
            });
          }

          globalTroopNumber++;
        }
      }
    }

    setVehicleConfigs(newTankConfigs);
  };

  const assignCrewMember = (
    vehicleId: string,
    role: string,
    personnelId: string,
  ) => {
    // Find the person currently in this role (if any)
    const targetVehicle = vehicleConfigs.find((v) => v.id === vehicleId);
    const previousPersonInRole = targetVehicle?.crew[role];

    // If setting to empty, reset the previous person's assignment to on-foot
    if (!personnelId || personnelId === "") {
      if (previousPersonInRole) {
        setPersonnel((prev) =>
          prev.map((p) =>
            p.id === previousPersonInRole
              ? { ...p, assignedTo: "on-foot", assignedRole: undefined }
              : p,
          ),
        );
      }

      // Clear the role
      setVehicleConfigs((configs) =>
        configs.map((config) =>
          config.id === vehicleId
            ? {
                ...config,
                crew: { ...config.crew, [role]: "" },
              }
            : config,
        ),
      );
      return;
    }

    // Clear previous assignment for the NEW personnel being assigned
    const previousVehicle = vehicleConfigs.find(
      (v) =>
        Object.values(v.crew).includes(personnelId) ||
        v.troopSlots.includes(personnelId),
    );

    if (previousVehicle) {
      // Remove from crew
      const updatedCrew = { ...previousVehicle.crew };
      Object.keys(updatedCrew).forEach((key) => {
        if (updatedCrew[key] === personnelId)
          updatedCrew[key] = "";
      });

      // Remove from troop slots
      const updatedSlots = previousVehicle.troopSlots.map(
        (id) => (id === personnelId ? "" : id),
      );

      setVehicleConfigs((configs) =>
        configs.map((c) =>
          c.id === previousVehicle.id
            ? {
                ...c,
                crew: updatedCrew,
                troopSlots: updatedSlots,
              }
            : c,
        ),
      );
    }

    // If there was someone in this role before, reset them to on-foot
    if (previousPersonInRole && previousPersonInRole !== personnelId) {
      setPersonnel((prev) =>
        prev.map((p) =>
          p.id === previousPersonInRole
            ? { ...p, assignedTo: "on-foot", assignedRole: undefined }
            : p,
        ),
      );
    }

    // Update vehicle config with new crew member
    setVehicleConfigs((configs) =>
      configs.map((config) =>
        config.id === vehicleId
          ? {
              ...config,
              crew: { ...config.crew, [role]: personnelId },
            }
          : config,
      ),
    );

    // Update personnel assignment
    setPersonnel((prev) =>
      prev.map((p) =>
        p.id === personnelId
          ? { ...p, assignedTo: vehicleId, assignedRole: role }
          : p,
      ),
    );
  };

  const assignTroopSlot = (
    vehicleId: string,
    slotIndex: number,
    personnelId: string,
  ) => {
    // Find the person currently in this slot (if any)
    const targetVehicle = vehicleConfigs.find((v) => v.id === vehicleId);
    const previousPersonInSlot = targetVehicle?.troopSlots[slotIndex];

    // If setting to empty, reset the previous person's assignment to on-foot
    if (!personnelId || personnelId === "") {
      if (previousPersonInSlot) {
        setPersonnel((prev) =>
          prev.map((p) =>
            p.id === previousPersonInSlot
              ? { ...p, assignedTo: "on-foot", assignedRole: undefined }
              : p,
          ),
        );
      }

      // Clear the slot
      setVehicleConfigs((configs) =>
        configs.map((config) => {
          if (config.id === vehicleId) {
            const newSlots = [...config.troopSlots];
            newSlots[slotIndex] = "";
            return { ...config, troopSlots: newSlots };
          }
          return config;
        }),
      );
      return;
    }

    // Clear previous assignment for the NEW personnel being assigned
    const previousVehicle = vehicleConfigs.find(
      (v) =>
        Object.values(v.crew).includes(personnelId) ||
        v.troopSlots.includes(personnelId),
    );

    if (previousVehicle) {
      // Remove from crew
      const updatedCrew = { ...previousVehicle.crew };
      Object.keys(updatedCrew).forEach((key) => {
        if (updatedCrew[key] === personnelId)
          updatedCrew[key] = "";
      });

      // Remove from troop slots
      const updatedSlots = previousVehicle.troopSlots.map(
        (id) => (id === personnelId ? "" : id),
      );

      setVehicleConfigs((configs) =>
        configs.map((c) =>
          c.id === previousVehicle.id
            ? {
                ...c,
                crew: updatedCrew,
                troopSlots: updatedSlots,
              }
            : c,
        ),
      );
    }

    // If there was someone in this slot before, reset them to on-foot
    if (previousPersonInSlot && previousPersonInSlot !== personnelId) {
      setPersonnel((prev) =>
        prev.map((p) =>
          p.id === previousPersonInSlot
            ? { ...p, assignedTo: "on-foot", assignedRole: undefined }
            : p,
        ),
      );
    }

    // Assign the new slot
    setVehicleConfigs((configs) =>
      configs.map((config) => {
        if (config.id === vehicleId) {
          const newSlots = [...config.troopSlots];
          newSlots[slotIndex] = personnelId;
          return { ...config, troopSlots: newSlots };
        }
        return config;
      }),
    );

    // Update the new personnel assignment
    setPersonnel((prev) =>
      prev.map((p) =>
        p.id === personnelId
          ? {
              ...p,
              assignedTo: vehicleId,
              assignedRole: `seat-${slotIndex + 1}`,
            }
          : p,
      ),
    );
  };

  const getAvailablePersonnelForRole = (
    role: string,
    currentVehicleId?: string,
  ) => {
    // Get currently assigned person for this role in this vehicle
    const currentVehicle = vehicleConfigs.find(
      (v) => v.id === currentVehicleId,
    );
    const currentlyAssignedId = currentVehicle?.crew[role];

    if (secondaryBranch === "Mechanized Infantry") {
      if (role === "commander") {
        return personnel.filter(
          (p) =>
            p.roleType === "Vehicle Commander" &&
            (!p.assignedTo ||
              p.assignedTo === "on-foot" ||
              p.id === currentlyAssignedId),
        );
      } else if (role === "driver") {
        return personnel.filter(
          (p) =>
            p.roleType === "APC Driver" &&
            (!p.assignedTo ||
              p.assignedTo === "on-foot" ||
              p.id === currentlyAssignedId),
        );
      } else if (role === "gunner") {
        return personnel.filter(
          (p) =>
            p.roleType === "APC Gunner" &&
            (!p.assignedTo ||
              p.assignedTo === "on-foot" ||
              p.id === currentlyAssignedId),
        );
      }
    } else if (secondaryBranch === "Motorized Infantry") {
      if (role === "driver") {
        return personnel.filter(
          (p) =>
            p.roleType === "Vehicle Driver" &&
            (!p.assignedTo ||
              p.assignedTo === "on-foot" ||
              p.id === currentlyAssignedId),
        );
      } else if (role === "gunner") {
        return personnel.filter(
          (p) =>
            p.roleType === "Mounted Gunner" &&
            (!p.assignedTo ||
              p.assignedTo === "on-foot" ||
              p.id === currentlyAssignedId),
        );
      }
    } else if (primaryBranch === "Armored") {
      if (role === "commander") {
        return personnel.filter(
          (p) =>
            p.roleType === "Tank Commander" &&
            (!p.assignedTo ||
              p.assignedTo === "on-foot" ||
              p.id === currentlyAssignedId),
        );
      } else if (role === "gunner") {
        return personnel.filter(
          (p) =>
            p.roleType === "Gunner" &&
            (!p.assignedTo ||
              p.assignedTo === "on-foot" ||
              p.id === currentlyAssignedId),
        );
      } else if (role === "loader") {
        // Loader can be filled by Loader or Technical Support
        return personnel.filter(
          (p) =>
            (p.roleType === "Loader" || p.roleType === "Technical Support") &&
            (!p.assignedTo ||
              p.assignedTo === "on-foot" ||
              p.id === currentlyAssignedId),
        );
      } else if (role === "driver") {
        // Driver can be filled by Driver or Technical Support
        return personnel.filter(
          (p) =>
            (p.roleType === "Driver" || p.roleType === "Technical Support") &&
            (!p.assignedTo ||
              p.assignedTo === "on-foot" ||
              p.id === currentlyAssignedId),
        );
      }
    } else if (primaryBranch === "Air Support" && secondaryBranch === "Fighter Unit") {
      if (role === "pilot") {
        return personnel.filter(
          (p) =>
            p.roleType === "Pilot" &&
            (!p.assignedTo ||
              p.assignedTo === "on-foot" ||
              p.id === currentlyAssignedId),
        );
      } else if (role === "copilot") {
        return personnel.filter(
          (p) =>
            p.roleType === "Co-Pilot" &&
            (!p.assignedTo ||
              p.assignedTo === "on-foot" ||
              p.id === currentlyAssignedId),
        );
      }
    } else if (primaryBranch === "Air Support" && secondaryBranch === "Helicopter Unit") {
      // Get helicopter type for rank restrictions
      const currentHelicopter = vehicleConfigs.find(v => v.id === currentVehicleId);
      const helicopterType = currentHelicopter?.type;
      const isAttackHelicopter = helicopterType === "Z-10ME" || helicopterType === "Bell AH-1 Cobra";

      if (role === "pilot") {
        return personnel.filter(
          (p) => {
            // Pilot must be Officer rank
            const isOfficer = pakistanRanks.commissioned.includes(p.rank);
            return (
              p.roleType === "Pilot" &&
              isOfficer &&
              (!p.assignedTo ||
                p.assignedTo === "on-foot" ||
                p.id === currentlyAssignedId)
            );
          }
        );
      } else if (role === "copilot") {
        return personnel.filter(
          (p) => {
            // Co-Pilot must be Officer rank
            const isOfficer = pakistanRanks.commissioned.includes(p.rank);
            return (
              p.roleType === "Co-Pilot" &&
              isOfficer &&
              (!p.assignedTo ||
                p.assignedTo === "on-foot" ||
                p.id === currentlyAssignedId)
            );
          }
        );
      } else if (role === "gunner") {
        return personnel.filter(
          (p) => {
            // Gunner can be Officer or JCO
            const isOfficerOrJCO = pakistanRanks.commissioned.includes(p.rank) ||
                                   pakistanRanks.jco.includes(p.rank);
            // For attack helicopters, only Officers
            const rankValid = isAttackHelicopter
              ? pakistanRanks.commissioned.includes(p.rank)
              : isOfficerOrJCO;

            return (
              p.roleType === "Gunner" &&
              rankValid &&
              (!p.assignedTo ||
                p.assignedTo === "on-foot" ||
                p.id === currentlyAssignedId)
            );
          }
        );
      } else if (role === "crewChief") {
        return personnel.filter(
          (p) => {
            // Crew Chief can be JCO or NCO
            const isJCOorNCO = pakistanRanks.jco.includes(p.rank) ||
                               pakistanRanks.nco.includes(p.rank);
            return (
              p.roleType === "Crew Chief" &&
              isJCOorNCO &&
              (!p.assignedTo ||
                p.assignedTo === "on-foot" ||
                p.id === currentlyAssignedId)
            );
          }
        );
      }
    } else if (primaryBranch === "Artillery") {
      // Artillery role assignments with rank restrictions
      if (role === "commander" || role === "sectionCommander") {
        return personnel.filter(
          (p) => {
            // Commander can be Officer or Senior JCO
            const isOfficer = pakistanRanks.commissioned.includes(p.rank);
            const isSeniorJCO = ["Subedar", "Subedar Major"].includes(p.rank);
            const hasCorrectRole = p.roleType === "Commander" || p.roleType === "Section Commander";

            return (
              hasCorrectRole &&
              (isOfficer || isSeniorJCO) &&
              (!p.assignedTo ||
                p.assignedTo === "on-foot" ||
                p.id === currentlyAssignedId)
            );
          }
        );
      } else if (role === "gunner") {
        return personnel.filter(
          (p) => {
            // Gunner can be JCO or NCO
            const isJCOorNCO = pakistanRanks.jco.includes(p.rank) || pakistanRanks.nco.includes(p.rank);
            return (
              p.roleType === "Gunner" &&
              isJCOorNCO &&
              (!p.assignedTo ||
                p.assignedTo === "on-foot" ||
                p.id === currentlyAssignedId)
            );
          }
        );
      } else if (role === "assistantGunner") {
        return personnel.filter(
          (p) => {
            // Assistant Gunner must be NCO
            const isNCO = pakistanRanks.nco.includes(p.rank);
            return (
              p.roleType === "Assistant Gunner" &&
              isNCO &&
              (!p.assignedTo ||
                p.assignedTo === "on-foot" ||
                p.id === currentlyAssignedId)
            );
          }
        );
      } else if (role === "loader" || role === "loader1" || role === "loader2") {
        return personnel.filter(
          (p) => {
            // Loader must be NCO
            const isNCO = pakistanRanks.nco.includes(p.rank);
            return (
              p.roleType === "Loader" &&
              isNCO &&
              (!p.assignedTo ||
                p.assignedTo === "on-foot" ||
                p.id === currentlyAssignedId)
            );
          }
        );
      } else if (role === "ammoHandler" || role === "ammoHandler1" || role === "ammoHandler2") {
        return personnel.filter(
          (p) => {
            // Ammo Handler must be NCO
            const isNCO = pakistanRanks.nco.includes(p.rank);
            return (
              p.roleType === "Ammo Handler" &&
              isNCO &&
              (!p.assignedTo ||
                p.assignedTo === "on-foot" ||
                p.id === currentlyAssignedId)
            );
          }
        );
      } else if (role === "driver") {
        return personnel.filter(
          (p) => {
            // Driver must be NCO
            const isNCO = pakistanRanks.nco.includes(p.rank);
            return (
              p.roleType === "Driver" &&
              isNCO &&
              (!p.assignedTo ||
                p.assignedTo === "on-foot" ||
                p.id === currentlyAssignedId)
            );
          }
        );
      }
    }

    return personnel.filter(
      (p) =>
        !p.assignedTo ||
        p.assignedTo === "on-foot" ||
        p.id === currentlyAssignedId,
    );
  };

  const getAvailablePersonnelForSeat = (
    currentVehicleId: string,
    currentSeatIndex: number,
  ) => {
    // Get currently assigned person for this seat
    const currentVehicle = vehicleConfigs.find(
      (v) => v.id === currentVehicleId,
    );
    const currentlyAssignedId =
      currentVehicle?.troopSlots[currentSeatIndex];

    // Any personnel can be assigned to seats, except those already assigned somewhere else
    return personnel.filter(
      (p) =>
        !p.assignedTo ||
        p.assignedTo === "on-foot" ||
        p.id === currentlyAssignedId,
    );
  };

  const getOnFootPersonnel = () => {
    return personnel.filter(
      (p) => !p.assignedTo || p.assignedTo === "on-foot",
    );
  };

  const handleSave = () => {
    // Validation for infantry with vehicles
    if (
      (secondaryBranch === "Mechanized Infantry" ||
        secondaryBranch === "Motorized Infantry") &&
      vehicleConfigs.length > 0
    ) {
      const onFoot = getOnFootPersonnel();
      if (onFoot.length > 0) {
        const confirmSave = window.confirm(
          `Warning: ${onFoot.length} soldier(s) are still "On Foot" and not assigned to any vehicle.\n\n` +
            `Personnel on foot:\n${onFoot.map((p) => `${p.personnelId} - ${p.name || "Unnamed"}`).join("\n")}\n\n` +
            `Do you want to proceed with saving?`,
        );
        if (!confirmSave) return;
      }

      // Check mandatory crew positions
      for (const vehicle of vehicleConfigs) {
        const spec = infantryVehicleSpecs[vehicle.type];
        if (spec.driver && !vehicle.crew.driver) {
          alert(
            `Error: ${vehicle.name} requires a Driver. Please assign a driver before saving.`,
          );
          return;
        }
        if (spec.commander && !vehicle.crew.commander) {
          alert(
            `Error: ${vehicle.name} requires a Commander. Please assign a commander before saving.`,
          );
          return;
        }
        if (spec.gunner && !vehicle.crew.gunner) {
          alert(
            `Error: ${vehicle.name} requires a Gunner. Please assign a gunner before saving.`,
          );
          return;
        }
      }
    }

    // Validation for armored vehicles
    if (
      primaryBranch === "Armored" &&
      vehicleConfigs.length > 0
    ) {
      const onFoot = getOnFootPersonnel();
      if (onFoot.length > 0) {
        const confirmSave = window.confirm(
          `Warning: ${onFoot.length} personnel are still unassigned and not assigned to any tank.\\n\\n` +
            `Unassigned personnel:\\n${onFoot.map((p) => `${p.personnelId} - ${p.name || "Unnamed"}`).join("\\n")}\\n\\n` +
            `Do you want to proceed with saving?`,
        );
        if (!confirmSave) return;
      }

      // Check mandatory crew positions for tanks
      for (const vehicle of vehicleConfigs) {
        if (!vehicle.crew.commander) {
          alert(
            `Error: ${vehicle.name} requires a Tank Commander. Please assign a commander before saving.`,
          );
          return;
        }
        if (!vehicle.crew.gunner) {
          alert(
            `Error: ${vehicle.name} requires a Gunner. Please assign a gunner before saving.`,
          );
          return;
        }
        if (!vehicle.crew.driver) {
          alert(
            `Error: ${vehicle.name} requires a Driver. Please assign a driver before saving.`,
          );
          return;
        }
        // Check loader only for Al-Zarrar
        if (vehicle.type === "Al-Zarrar" && !vehicle.crew.loader) {
          alert(
            `Error: ${vehicle.name} requires a Loader. Please assign a loader before saving.`,
          );
          return;
        }
      }
    }

    // Validation for Fighter Unit
    if (
      primaryBranch === "Air Support" &&
      secondaryBranch === "Fighter Unit" &&
      vehicleConfigs.length > 0
    ) {
      const onFoot = getOnFootPersonnel();
      if (onFoot.length > 0) {
        const confirmSave = window.confirm(
          `Warning: ${onFoot.length} personnel are on Standby Crew (not assigned to aircraft).\\n\\n` +
            `Unassigned personnel:\\n${onFoot.map((p) => `${p.personnelId} - ${p.name || "Unnamed"}`).join("\\n")}\\n\\n` +
            `Do you want to proceed with saving?`,
        );
        if (!confirmSave) return;
      }

      // Check mandatory crew positions for jets
      for (const vehicle of vehicleConfigs) {
        if (!vehicle.crew.pilot) {
          alert(
            `Error: ${vehicle.name} requires a Pilot. Please assign a pilot before saving.`,
          );
          return;
        }
        // Check copilot for 2-crew jets
        const spec = jetSpecs[vehicle.type];
        if (spec && spec.crewCapacity === 2 && !vehicle.crew.copilot) {
          alert(
            `Error: ${vehicle.name} requires a Co-Pilot. Please assign a co-pilot before saving.`,
          );
          return;
        }
      }
    }

    // Validation for Helicopter Unit
    if (
      primaryBranch === "Air Support" &&
      secondaryBranch === "Helicopter Unit" &&
      vehicleConfigs.length > 0
    ) {
      const onFoot = getOnFootPersonnel();
      if (onFoot.length > 0) {
        const confirmSave = window.confirm(
          `Warning: ${onFoot.length} personnel are on Standby Crew (not assigned to helicopters).\\n\\n` +
            `Unassigned personnel:\\n${onFoot.map((p) => `${p.personnelId} - ${p.name || "Unnamed"}`).join("\\n")}\\n\\n` +
            `Do you want to proceed with saving?`,
        );
        if (!confirmSave) return;
      }

      // Check mandatory crew positions for helicopters
      for (const vehicle of vehicleConfigs) {
        const spec = helicopterSpecs[vehicle.type];
        if (!vehicle.crew.pilot) {
          alert(
            `Error: ${vehicle.name} requires a Pilot. Please assign a pilot before saving.`,
          );
          return;
        }

        // Check gunner for attack and hybrid helicopters
        if ((vehicle.type === "Z-10ME" || vehicle.type === "Bell AH-1 Cobra" || vehicle.type === "Mi-35M") && !vehicle.crew.gunner) {
          alert(
            `Error: ${vehicle.name} requires a Gunner. Please assign a gunner before saving.`,
          );
          return;
        }

        // Check copilot for transport helicopters (except Bell 412)
        if ((vehicle.type === "Mi-17" || vehicle.type === "CH-47 Chinook" || vehicle.type === "Bell 412") && !vehicle.crew.copilot) {
          alert(
            `Error: ${vehicle.name} requires a Co-Pilot. Please assign a co-pilot before saving.`,
          );
          return;
        }

        // Check crew chief for transport helicopters (except Bell 412)
        if ((vehicle.type === "Mi-17" || vehicle.type === "CH-47 Chinook") && !vehicle.crew.crewChief) {
          alert(
            `Error: ${vehicle.name} requires a Crew Chief. Please assign a crew chief before saving.`,
          );
          return;
        }
      }
    }

    // Validation for Artillery
    if (
      primaryBranch === "Artillery" &&
      vehicleConfigs.length > 0
    ) {
      const onFoot = getOnFootPersonnel();
      if (onFoot.length > 0) {
        const confirmSave = window.confirm(
          `Warning: ${onFoot.length} personnel are unassigned.\\n\\n` +
            `Unassigned personnel:\\n${onFoot.map((p) => `${p.personnelId} - ${p.name || "Unnamed"}`).join("\\n")}\\n\\n` +
            `Do you want to proceed with saving?`,
        );
        if (!confirmSave) return;
      }

      // Check mandatory crew positions for artillery
      for (const vehicle of vehicleConfigs) {
        const spec = artillerySpecs[vehicle.type];

        // Check commander or section commander
        if (vehicle.crew.hasOwnProperty("commander") && !vehicle.crew.commander) {
          alert(
            `Error: ${vehicle.name} requires a Commander. Please assign a commander before saving.`,
          );
          return;
        }
        if (vehicle.crew.hasOwnProperty("sectionCommander") && !vehicle.crew.sectionCommander) {
          alert(
            `Error: ${vehicle.name} requires a Section Commander. Please assign a section commander before saving.`,
          );
          return;
        }

        // Check gunner
        if (!vehicle.crew.gunner) {
          alert(
            `Error: ${vehicle.name} requires a Gunner. Please assign a gunner before saving.`,
          );
          return;
        }

        // Check driver
        if (!vehicle.crew.driver) {
          alert(
            `Error: ${vehicle.name} requires a Driver. Please assign a driver before saving.`,
          );
          return;
        }

        // Check loader for SPH
        if (spec.category === "Self-Propelled Artillery" && !vehicle.crew.loader) {
          alert(
            `Error: ${vehicle.name} requires a Loader. Please assign a loader before saving.`,
          );
          return;
        }

        // Check assistant gunner for towed artillery
        if (spec.category === "Towed Artillery" && !vehicle.crew.assistantGunner) {
          alert(
            `Error: ${vehicle.name} requires an Assistant Gunner. Please assign an assistant gunner before saving.`,
          );
          return;
        }

        // Check loaders for M198
        if (vehicle.type === "M198 Howitzer") {
          if (!vehicle.crew.loader1 || !vehicle.crew.loader2) {
            alert(
              `Error: ${vehicle.name} requires 2 Loaders. Please assign both loaders before saving.`,
            );
            return;
          }
          if (!vehicle.crew.ammoHandler1 || !vehicle.crew.ammoHandler2) {
            alert(
              `Error: ${vehicle.name} requires 2 Ammo Handlers. Please assign both ammo handlers before saving.`,
            );
            return;
          }
        }

        // Check loader for D-30
        if (vehicle.type === "D-30 Howitzer") {
          if (!vehicle.crew.loader) {
            alert(
              `Error: ${vehicle.name} requires a Loader. Please assign a loader before saving.`,
            );
            return;
          }
          if (!vehicle.crew.ammoHandler) {
            alert(
              `Error: ${vehicle.name} requires an Ammo Handler. Please assign an ammo handler before saving.`,
            );
            return;
          }
        }
      }
    }

    let vehicleCategory:
      | "Air Vehicle"
      | "Helicopter"
      | "Ground Light Vehicle"
      | "Ground Heavy Vehicle" = "Ground Heavy Vehicle";
    let vehicleName = "";
    let finalVehicleCount = 0;

    if (teamCategory === "Enemy") {
      const newTeam = {
        id: teamId,
        name: teamName || "Unnamed Enemy Unit",
        leader: "Unknown",
        rank: "Unknown",
        status: teamStatus,
        vehicle: enemyVehicle || "Unknown",
        assignedMission:
          missionAssignment || "No Active Mission",
        category: teamCategory,
        branch: primaryBranch,
        secondaryType: secondaryBranch || "Unknown",
        vehicleCategory: "Ground Heavy Vehicle" as any,
        vehicleName: enemyVehicle || "Unknown",
        vehicleCount: 0,
        teamSize: parseInt(estimatedStrength) || 0,
      };
      onSaveTeam(newTeam);
      onBack();
      return;
    }

    // Friendly teams
    if (primaryBranch === "Infantry") {
      if (secondaryBranch === "Mechanized Infantry") {
        vehicleCategory = "Ground Heavy Vehicle";
        vehicleName =
          vehicleConfigs.length > 0
            ? vehicleConfigs[0].type
            : "APC";
        finalVehicleCount = vehicleConfigs.length;
      } else if (secondaryBranch === "Motorized Infantry") {
        vehicleCategory = "Ground Light Vehicle";
        vehicleName =
          vehicleConfigs.length > 0
            ? vehicleConfigs[0].type
            : "Truck";
        finalVehicleCount = vehicleConfigs.length;
      } else {
        vehicleName = "None";
        finalVehicleCount = 0;
      }
    } else if (primaryBranch === "Armored") {
      vehicleCategory = "Ground Heavy Vehicle";
      vehicleName = tankType;
      finalVehicleCount = vehicleConfigs.length;
    } else if (primaryBranch === "Air Support") {
      if (secondaryBranch === "Fighter Unit") {
        vehicleCategory = "Air Vehicle";
        vehicleName = selectedJetFamily || "Fighter Jet";
        finalVehicleCount = vehicleConfigs.length;
      } else if (secondaryBranch === "Helicopter Unit") {
        vehicleCategory = "Helicopter";
        vehicleName = vehicleConfigs.length > 0 ? vehicleConfigs[0].type : "Helicopter";
        finalVehicleCount = vehicleConfigs.length;
      }
    } else if (primaryBranch === "Artillery") {
      vehicleCategory = "Ground Heavy Vehicle";
      vehicleName = vehicleConfigs.length > 0 ? vehicleConfigs[0].type : "Artillery";
      finalVehicleCount = vehicleConfigs.length;
    }

    const newTeam = {
      id: teamId,
      name: teamName || "Unnamed Team",
      leader: leaderName || "Unassigned",
      rank: leaderRank,
      status: teamStatus,
      vehicle: vehicleName,
      assignedMission: missionAssignment || "No Active Mission",
      category: teamCategory,
      branch: primaryBranch,
      secondaryType: secondaryBranch,
      vehicleCategory: vehicleCategory,
      vehicleName: vehicleName,
      vehicleCount: finalVehicleCount,
      teamSize: totalPersonnel,
      personnel: personnel,
      vehicleConfigs: vehicleConfigs,
      secondInCommand: secondInCommand,
    };

    onSaveTeam(newTeam);
    onBack();
  };

  const handleReset = () => {
    setTeamName("");
    setPrimaryBranch("Infantry");
    setSecondaryBranch("");
    setLeaderName("");
    setLeaderRank("Captain");
    setMissionAssignment("");
    setTeamStatus("Active");
    setTotalPersonnel(0);
    setPersonnel([]);
    setVehicleConfigs([]);
    setSecondInCommand("");
    setEstimatedStrength("");
    setEnemyVehicle("");
    setM113Count(0);
    setTalhaCount(0);
    setSaadCount(0);
    setBtr70Count(0);
    setTruckCount(0);
    setHiluxCount(0);
    setPickupCount(0);
    setSelectedJetFamily("");
    setJf17aCount(0);
    setJf17bCount(0);
    setJf17Block3Count(0);
    setF16cCount(0);
    setF16dCount(0);
    setF16Block52Count(0);
    setJ10cCount(0);
    setJ10sCount(0);
    setMirage3Count(0);
    setMirage5paCount(0);
    setMirage5pa2Count(0);
    setMirage5pa3Count(0);
    setMirage5dCount(0);
    setZ10meCount(0);
    setAh1CobraCount(0);
    setMi35mCount(0);
    setMi17Count(0);
    setCh47Count(0);
    setBell412Count(0);
    setM109a5Count(0);
    setSh15Count(0);
    setM198Count(0);
    setD30Count(0);
    setA100Count(0);
    setKrl122Count(0);
    setSquadronCount(0);
    setTroopCount(1);
    setTankType("Al-Khalid");
  };

  return (
    <div className="flex-1 overflow-y-auto bg-background">
      <div className="p-8 max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="mb-6 px-4 py-2 bg-muted hover:bg-muted/80 border border-border rounded-sm transition-colors flex items-center gap-2 text-sm uppercase tracking-wide"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Teams
        </button>

        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl tracking-wider uppercase mb-2 flex items-center gap-3">
            <Shield className="w-8 h-8 text-accent" />
            Add New Team
          </h1>
          <p className="text-sm text-muted-foreground uppercase tracking-wide">
            Create and configure a new tactical team
          </p>
        </div>

        {/* CATEGORY SELECTION */}
        <div className="mb-6 bg-card border-2 border-border rounded">
          <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
            <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
              <div className="w-1 h-6 bg-accent"></div>
              Team Category
            </h2>
          </div>
          <div className="p-6">
            <div className="flex gap-4">
              <button
                onClick={() => setTeamCategory("Friendly")}
                className={`flex-1 px-6 py-4 border-2 rounded-sm uppercase tracking-wide transition-all ${
                  teamCategory === "Friendly"
                    ? "bg-[#6B8E23] text-foreground border-[#556B2F]"
                    : "bg-card border-border hover:border-accent"
                }`}
              >
                Friendly
              </button>
              <button
                onClick={() => setTeamCategory("Enemy")}
                className={`flex-1 px-6 py-4 border-2 rounded-sm uppercase tracking-wide transition-all ${
                  teamCategory === "Enemy"
                    ? "bg-destructive text-destructive-foreground border-[#6B2A2A]"
                    : "bg-card border-border hover:border-accent"
                }`}
              >
                Enemy
              </button>
            </div>
          </div>
        </div>

        {/* ENEMY TEAM STRUCTURE */}
        {teamCategory === "Enemy" && (
          <div className="mb-6 bg-card border-2 border-border rounded">
            <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
              <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                <div className="w-1 h-6 bg-destructive"></div>
                Enemy Unit Information
              </h2>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                  Team ID (Auto Generated)
                </label>
                <input
                  type="text"
                  value={teamId}
                  disabled
                  className="w-full px-4 py-3 bg-muted/30 border-2 border-border rounded-sm text-foreground font-mono cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                  Team Name
                </label>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Enemy designation"
                  className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                />
              </div>

              <div>
                <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                  Estimated Strength
                </label>
                <input
                  type="number"
                  value={estimatedStrength}
                  onChange={(e) =>
                    setEstimatedStrength(e.target.value)
                  }
                  placeholder="Number of personnel"
                  className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                />
              </div>

              <div>
                <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                  Branch
                </label>
                <select
                  value={primaryBranch}
                  onChange={(e) =>
                    setPrimaryBranch(e.target.value as any)
                  }
                  className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground cursor-pointer"
                >
                  <option value="Infantry">Infantry</option>
                  <option value="Armored">Armored</option>
                  <option value="Artillery">Artillery</option>
                  <option value="Air Support">
                    Air Support
                  </option>
                  <option value="Recon">Recon</option>
                  <option value="Engineering">
                    Engineering
                  </option>
                  <option value="Logistics">Logistics</option>
                </select>
              </div>

              <div>
                <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                  Vehicle (Optional)
                </label>
                <input
                  type="text"
                  value={enemyVehicle}
                  onChange={(e) =>
                    setEnemyVehicle(e.target.value)
                  }
                  placeholder="Vehicle type if known"
                  className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                />
              </div>

              <div>
                <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                  Status
                </label>
                <select
                  value={teamStatus}
                  onChange={(e) =>
                    setTeamStatus(e.target.value as any)
                  }
                  className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Standby">Standby</option>
                  <option value="Maintenance">
                    Maintenance
                  </option>
                  <option value="Compromised">
                    Compromised
                  </option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                  Mission (Optional)
                </label>
                <select
                  value={missionAssignment}
                  onChange={(e) =>
                    setMissionAssignment(e.target.value)
                  }
                  className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground cursor-pointer"
                >
                  <option value="">No Mission Assigned</option>
                  {missions.map((mission) => (
                    <option key={mission} value={mission}>
                      {mission}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* FRIENDLY TEAM STRUCTURE */}
        {teamCategory === "Friendly" && (
          <>
            {/* Basic Information */}
            <div className="mb-6 bg-card border-2 border-border rounded">
              <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
                <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                  <div className="w-1 h-6 bg-accent"></div>
                  Basic Team Information
                </h2>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                    Team ID (Auto Generated)
                  </label>
                  <input
                    type="text"
                    value={teamId}
                    disabled
                    className="w-full px-4 py-3 bg-muted/30 border-2 border-border rounded-sm text-foreground font-mono cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                    Team Name
                  </label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) =>
                      setTeamName(e.target.value)
                    }
                    placeholder="Enter team name"
                    className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                    Primary Branch
                  </label>
                  <select
                    value={primaryBranch}
                    onChange={(e) =>
                      setPrimaryBranch(e.target.value as any)
                    }
                    className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground cursor-pointer"
                  >
                    <option value="Infantry">Infantry</option>
                    <option value="Armored">Armored</option>
                    <option value="Artillery">Artillery</option>
                    <option value="Air Support">
                      Air Support
                    </option>
                    <option value="Recon">Recon</option>
                    <option value="Engineering">
                      Engineering
                    </option>
                    <option value="Logistics">Logistics</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                    Secondary Branch
                  </label>
                  <select
                    value={secondaryBranch}
                    onChange={(e) =>
                      setSecondaryBranch(e.target.value)
                    }
                    className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground cursor-pointer"
                  >
                    <option value="">
                      Select Secondary Type
                    </option>
                    {getSecondaryOptions().map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                    Team Leader Name
                  </label>
                  <input
                    type="text"
                    value={leaderName}
                    onChange={(e) =>
                      setLeaderName(e.target.value)
                    }
                    placeholder="e.g., Capt. Ahmed Khan"
                    className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                    Team Leader Rank
                  </label>
                  <select
                    value={leaderRank}
                    onChange={(e) =>
                      setLeaderRank(e.target.value)
                    }
                    className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground cursor-pointer"
                  >
                    {primaryBranch === "Air Support" && secondaryBranch === "Fighter Unit" ? (
                      <optgroup label="Pakistan Air Force Ranks">
                        {airForceRanks.map((rank) => (
                          <option key={rank} value={rank}>
                            {rank}
                          </option>
                        ))}
                      </optgroup>
                    ) : primaryBranch === "Air Support" && secondaryBranch === "Helicopter Unit" ? (
                      <>
                        <optgroup label="Commissioned Officers">
                          {pakistanRanks.commissioned.map(
                            (rank) => (
                              <option key={rank} value={rank}>
                                {rank}
                              </option>
                            ),
                          )}
                        </optgroup>
                        <optgroup label="Junior Commissioned Officers">
                          {pakistanRanks.jco.map((rank) => (
                            <option key={rank} value={rank}>
                              {rank}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Non-Commissioned Officers">
                          {pakistanRanks.nco.map((rank) => (
                            <option key={rank} value={rank}>
                              {rank}
                            </option>
                          ))}
                        </optgroup>
                      </>
                    ) : (
                      <>
                        <optgroup label="Commissioned Officers">
                          {pakistanRanks.commissioned.map(
                            (rank) => (
                              <option key={rank} value={rank}>
                                {rank}
                              </option>
                            ),
                          )}
                        </optgroup>
                        <optgroup label="Junior Commissioned Officers">
                          {pakistanRanks.jco.map((rank) => (
                            <option key={rank} value={rank}>
                              {rank}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Non-Commissioned Officers">
                          {pakistanRanks.nco.map((rank) => (
                            <option key={rank} value={rank}>
                              {rank}
                            </option>
                          ))}
                        </optgroup>
                      </>
                    )}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                    Assign to Mission (Optional)
                  </label>
                  <select
                    value={missionAssignment}
                    onChange={(e) =>
                      setMissionAssignment(e.target.value)
                    }
                    className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground cursor-pointer"
                  >
                    <option value="">
                      No Mission Assigned
                    </option>
                    {missions.map((mission) => (
                      <option key={mission} value={mission}>
                        {mission}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* MANPOWER CREATION */}
            {secondaryBranch && (
              <div className="mb-6 bg-card border-2 border-accent rounded">
                <div className="bg-accent/20 border-b-2 border-accent px-6 py-4">
                  <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                    <div className="w-1 h-6 bg-accent"></div>
                    <Users className="w-6 h-6 text-accent" />
                    Manpower Creation (Mandatory)
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wide">
                    {secondaryBranch ===
                    "Special Service Group (SSG)"
                      ? 'P-001 will be auto-assigned as "Assault Commander" (Fixed)'
                      : secondaryBranch ===
                          "Mechanized Infantry" ||
                        secondaryBranch ===
                          "Motorized Infantry"
                        ? 'P-001 will be auto-assigned as "Vehicle Commander" (Fixed)'
                        : secondaryBranch ===
                              "Regular Infantry" ||
                            secondaryBranch ===
                              "Mountain Infantry"
                          ? 'P-001 will be auto-assigned as "Commander" (Fixed)'
                          : 'P-001 will be auto-assigned as "Commander"'}
                  </p>
                </div>
                <div className="p-6">
                  <div className="mb-6">
                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                      Total Personnel Count
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={totalPersonnel || ""}
                      onChange={(e) =>
                        setTotalPersonnel(
                          parseInt(e.target.value) || 0,
                        )
                      }
                      placeholder="Enter total number of personnel"
                      className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                    />
                  </div>

                  {/* Personnel Table */}
                  {personnel.length > 0 && (
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-sm uppercase tracking-wide">
                          Personnel Roster
                        </h3>
                        <span className="text-xs text-muted-foreground">
                          {personnel.length} Personnel
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full border-2 border-border">
                          <thead className="bg-muted/20 border-b-2 border-border">
                            <tr>
                              <th className="px-3 py-2 text-left text-xs uppercase tracking-widest">
                                Personnel ID
                              </th>
                              <th className="px-3 py-2 text-left text-xs uppercase tracking-widest">
                                Name
                              </th>
                              <th className="px-3 py-2 text-left text-xs uppercase tracking-widest">
                                Rank
                              </th>
                              <th className="px-3 py-2 text-left text-xs uppercase tracking-widest">
                                Role Type
                              </th>
                              <th className="px-3 py-2 text-left text-xs uppercase tracking-widest">
                                Specialization
                              </th>
                              <th className="px-3 py-2 text-left text-xs uppercase tracking-widest">
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {personnel.map((person, idx) => (
                              <tr
                                key={person.id}
                                className="border-b border-border hover:bg-muted/10"
                              >
                                <td className="px-3 py-2 font-mono text-sm">
                                  {person.personnelId}
                                </td>
                                <td className="px-3 py-2">
                                  <input
                                    type="text"
                                    value={person.name}
                                    onChange={(e) =>
                                      updatePersonnel(
                                        person.id,
                                        "name",
                                        e.target.value,
                                      )
                                    }
                                    placeholder={
                                      idx === 0
                                        ? "Auto-filled from Team Leader"
                                        : "Name"
                                    }
                                    disabled={idx === 0}
                                    className="w-full px-2 py-1 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                  />
                                </td>
                                <td className="px-3 py-2">
                                  <select
                                    value={person.rank}
                                    onChange={(e) =>
                                      updatePersonnel(
                                        person.id,
                                        "rank",
                                        e.target.value,
                                      )
                                    }
                                    disabled={idx === 0}
                                    className="w-full px-2 py-1 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    {(primaryBranch === "Air Support" && secondaryBranch === "Fighter Unit"
                                      ? airForceRanks
                                      : primaryBranch === "Air Support" && secondaryBranch === "Helicopter Unit"
                                        ? allRanks
                                        : allRanks
                                    ).map((rank) => (
                                      <option
                                        key={rank}
                                        value={rank}
                                      >
                                        {rank}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="px-3 py-2">
                                  <select
                                    value={person.roleType}
                                    onChange={(e) =>
                                      updatePersonnel(
                                        person.id,
                                        "roleType",
                                        e.target.value,
                                      )
                                    }
                                    disabled={idx === 0}
                                    className="w-full px-2 py-1 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    {idx === 0 ? (
                                      <option
                                        value={person.roleType}
                                      >
                                        {person.roleType}
                                      </option>
                                    ) : (
                                      getRoleOptions()
                                        .filter(
                                          (role) => {
                                            // Filter out commander roles for non-P-001 personnel
                                            if (primaryBranch === "Air Support" && secondaryBranch === "Fighter Unit") {
                                              // For Air Support Fighter Unit, all roles are available
                                              return true;
                                            }

                                            if (primaryBranch === "Air Support" && secondaryBranch === "Helicopter Unit") {
                                              // For Helicopter Unit, all roles are available to non-P-001 personnel
                                              return true;
                                            }

                                            if (primaryBranch === "Artillery") {
                                              // For Artillery, all roles are available to non-P-001 personnel
                                              return true;
                                            }

                                            // Allow Vehicle Commander for Mechanized/Motorized Infantry
                                            if (role === "Vehicle Commander" &&
                                                (secondaryBranch === "Mechanized Infantry" || secondaryBranch === "Motorized Infantry")) {
                                              return true;
                                            }

                                            // Allow Tank Commander for Armored branch
                                            if (role === "Tank Commander" && primaryBranch === "Armored") {
                                              return true;
                                            }

                                            // Filter out other commander roles
                                            return role !== "Commander" &&
                                                   role !== "Assault Commander" &&
                                                   role !== "Vehicle Commander" &&
                                                   role !== "Tank Commander" &&
                                                   role !== "Section Commander";
                                          }
                                        )
                                        .map((role) => (
                                          <option
                                            key={role}
                                            value={role}
                                          >
                                            {role}
                                          </option>
                                        ))
                                    )}
                                  </select>
                                </td>
                                <td className="px-3 py-2">
                                  <input
                                    type="text"
                                    value={
                                      person.specialization
                                    }
                                    onChange={(e) =>
                                      updatePersonnel(
                                        person.id,
                                        "specialization",
                                        e.target.value,
                                      )
                                    }
                                    placeholder="Optional"
                                    className="w-full px-2 py-1 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm"
                                  />
                                </td>
                                <td className="px-3 py-2">
                                  <select
                                    value={person.status}
                                    onChange={(e) =>
                                      updatePersonnel(
                                        person.id,
                                        "status",
                                        e.target.value as any,
                                      )
                                    }
                                    className="w-full px-2 py-1 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                  >
                                    <option value="Active">
                                      Active
                                    </option>
                                    <option value="Injured">
                                      Injured
                                    </option>
                                    <option value="Missing">
                                      Missing
                                    </option>
                                  </select>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Second-in-Command Selection */}
                      <div className="mt-6">
                        <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <UserCheck className="w-4 h-4 text-accent" />
                          Select Second-in-Command
                        </label>
                        <select
                          value={secondInCommand}
                          onChange={(e) =>
                            setSecondInCommand(e.target.value)
                          }
                          className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground cursor-pointer"
                        >
                          <option value="">Select 2IC</option>
                          {personnel
                            .filter(
                              (p) => p.id !== personnel[0]?.id,
                            )
                            .map((person) => (
                              <option
                                key={person.id}
                                value={person.id}
                              >
                                {person.personnelId} -{" "}
                                {person.name || "Unnamed"} (
                                {person.rank})
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* INFANTRY VEHICLES - MECHANIZED */}
            {personnel.length > 0 &&
              secondaryBranch === "Mechanized Infantry" && (
                <div className="mb-6 bg-card border-2 border-border rounded">
                  <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
                    <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                      <div className="w-1 h-6 bg-accent"></div>
                      Mechanized Infantry Vehicles
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      P-001 will be assigned as Vehicle
                      Commander of first vehicle
                    </p>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                          M113 APC Count
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={m113Count}
                          onChange={(e) =>
                            setM113Count(
                              parseInt(e.target.value) || 0,
                            )
                          }
                          className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Driver • Commander • Troops: 13 •
                          Speed: 66 km/h
                        </p>
                      </div>

                      <div>
                        <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                          APC Talha Count
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={talhaCount}
                          onChange={(e) =>
                            setTalhaCount(
                              parseInt(e.target.value) || 0,
                            )
                          }
                          className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Driver • Commander • Troops: 13 •
                          Speed: 65 km/h
                        </p>
                      </div>

                      <div>
                        <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                          APC Saad Count
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={saadCount}
                          onChange={(e) =>
                            setSaadCount(
                              parseInt(e.target.value) || 0,
                            )
                          }
                          className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Driver • Commander • Troops: 13 •
                          Speed: 65 km/h
                        </p>
                      </div>

                      <div>
                        <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                          BTR-70 Count
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={btr70Count}
                          onChange={(e) =>
                            setBtr70Count(
                              parseInt(e.target.value) || 0,
                            )
                          }
                          className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Driver • Commander • Gunner • Troops:
                          10 • Speed: 80 km/h
                        </p>
                      </div>
                    </div>

                    {(m113Count > 0 ||
                      talhaCount > 0 ||
                      saadCount > 0 ||
                      btr70Count > 0) && (
                      <button
                        onClick={initializeInfantryVehicles}
                        className="px-6 py-3 bg-accent text-accent-foreground border-2 border-[#3D2817] rounded-sm hover:bg-accent/90 transition-all uppercase tracking-wide"
                      >
                        Initialize Vehicle Assignments
                      </button>
                    )}

                    {/* Vehicle Crew Assignments */}
                    {vehicleConfigs.length > 0 && (
                      <div className="mt-6 space-y-4">
                        <h3 className="text-sm uppercase tracking-wide flex items-center gap-2">
                          <Shield className="w-4 h-4 text-accent" />
                          Vehicle Crew Assignments
                        </h3>

                        {vehicleConfigs.map((vehicle, idx) => {
                          const spec =
                            infantryVehicleSpecs[vehicle.type];

                          // Skip if spec is not found (shouldn't happen but safety check)
                          if (!spec) return null;

                          return (
                            <div
                              key={vehicle.id}
                              className="p-4 bg-muted/10 border-2 border-border rounded"
                            >
                              <h4 className="text-sm uppercase tracking-wide mb-4">
                                {vehicle.name}{" "}
                                {idx === 0 &&
                                  "(Commander Auto-Assigned)"}
                              </h4>

                              {/* Crew Positions */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                {spec.commander && (
                                  <div>
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Vehicle Commander{" "}
                                      {idx === 0 && "(P-001) *"}
                                    </label>
                                    <select
                                      value={
                                        vehicle.crew
                                          .commander || ""
                                      }
                                      onChange={(e) =>
                                        assignCrewMember(
                                          vehicle.id,
                                          "commander",
                                          e.target.value,
                                        )
                                      }
                                      disabled={idx === 0}
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer disabled:opacity-50"
                                    >
                                      <option value="">
                                        Select Commander
                                      </option>
                                      {getAvailablePersonnelForRole(
                                        "commander",
                                        vehicle.id,
                                      ).map((p) => (
                                        <option
                                          key={p.id}
                                          value={p.id}
                                        >
                                          {p.personnelId} -{" "}
                                          {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}

                                {spec.driver && (
                                  <div>
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Driver *
                                    </label>
                                    <select
                                      value={
                                        vehicle.crew.driver ||
                                        ""
                                      }
                                      onChange={(e) =>
                                        assignCrewMember(
                                          vehicle.id,
                                          "driver",
                                          e.target.value,
                                        )
                                      }
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">
                                        Select Driver
                                      </option>
                                      {getAvailablePersonnelForRole(
                                        "driver",
                                        vehicle.id,
                                      ).map((p) => (
                                        <option
                                          key={p.id}
                                          value={p.id}
                                        >
                                          {p.personnelId} -{" "}
                                          {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}

                                {spec.gunner && (
                                  <div>
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Gunner *
                                    </label>
                                    <select
                                      value={
                                        vehicle.crew.gunner ||
                                        ""
                                      }
                                      onChange={(e) =>
                                        assignCrewMember(
                                          vehicle.id,
                                          "gunner",
                                          e.target.value,
                                        )
                                      }
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">
                                        Select Gunner
                                      </option>
                                      {getAvailablePersonnelForRole(
                                        "gunner",
                                        vehicle.id,
                                      ).map((p) => (
                                        <option
                                          key={p.id}
                                          value={p.id}
                                        >
                                          {p.personnelId} -{" "}
                                          {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}
                              </div>

                              {/* Troop Seats */}
                              <div className="p-4 bg-accent/10 border-l-4 border-accent">
                                <p className="text-xs uppercase tracking-wide mb-3">
                                  Troop Compartment Seats (
                                  {vehicle.troopSlots.length}{" "}
                                  available)
                                </p>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                  {vehicle.troopSlots.map(
                                    (
                                      assignedPersonnelId,
                                      seatIdx,
                                    ) => {
                                      const assignedPerson = personnel.find(
                                        (p) => p.id === assignedPersonnelId
                                      );
                                      return (
                                        <div key={seatIdx} className="border border-border rounded-sm p-2 bg-card">
                                          <label className="block mb-1 text-xs uppercase tracking-widest text-muted-foreground">
                                            Seat {seatIdx + 1}
                                          </label>
                                          {assignedPerson && (
                                            <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                              <p className="text-xs font-mono text-accent">{assignedPerson.personnelId}</p>
                                              <p className="text-xs font-medium">{assignedPerson.name || "Unnamed"}</p>
                                              <p className="text-xs text-muted-foreground">{assignedPerson.rank}</p>
                                              <p className="text-xs text-muted-foreground">{assignedPerson.roleType}</p>
                                            </div>
                                          )}
                                          <select
                                            value={
                                              assignedPersonnelId || ""
                                            }
                                            onChange={(e) =>
                                              assignTroopSlot(
                                                vehicle.id,
                                                seatIdx,
                                                e.target.value,
                                              )
                                            }
                                            className="w-full px-2 py-1 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-xs cursor-pointer"
                                          >
                                            <option value="">
                                              {assignedPerson ? "Change/Remove" : "Empty"}
                                            </option>
                                            {getAvailablePersonnelForSeat(
                                              vehicle.id,
                                              seatIdx,
                                            ).map((p) => (
                                              <option
                                                key={p.id}
                                                value={p.id}
                                              >
                                                {p.personnelId} -{" "}
                                                {p.name ||
                                                  "Unnamed"} ({p.rank}, {p.roleType})
                                              </option>
                                            ))}
                                          </select>
                                        </div>
                                      );
                                    },
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {/* On Foot Personnel */}
                        {getOnFootPersonnel().length > 0 && (
                          <div className="p-4 bg-destructive/10 border-2 border-destructive rounded">
                            <div className="flex items-center gap-2 mb-3">
                              <AlertCircle className="w-5 h-5 text-destructive" />
                              <h4 className="text-sm uppercase tracking-wide">
                                On Foot (
                                {getOnFootPersonnel().length}{" "}
                                Personnel)
                              </h4>
                            </div>
                            <div className="space-y-1">
                              {getOnFootPersonnel().map((p) => (
                                <p
                                  key={p.id}
                                  className="text-xs font-mono"
                                >
                                  {p.personnelId} -{" "}
                                  {p.name || "Unnamed"} (
                                  {p.roleType})
                                </p>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

            {/* INFANTRY VEHICLES - MOTORIZED */}
            {personnel.length > 0 &&
              secondaryBranch === "Motorized Infantry" && (
                <div className="mb-6 bg-card border-2 border-border rounded">
                  <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
                    <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                      <div className="w-1 h-6 bg-accent"></div>
                      Motorized Infantry Vehicles
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      P-001 is Team Commander and starts "On
                      Foot" until assigned to a seat
                    </p>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                      <div>
                        <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                          Truck Count
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={truckCount}
                          onChange={(e) =>
                            setTruckCount(
                              parseInt(e.target.value) || 0,
                            )
                          }
                          className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Driver • Troops: 22 • Speed: 80 km/h
                        </p>
                      </div>

                      <div>
                        <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                          Toyota Hilux Military Count
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={hiluxCount}
                          onChange={(e) =>
                            setHiluxCount(
                              parseInt(e.target.value) || 0,
                            )
                          }
                          className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Driver • Mounted Gunner • Troops: 8 •
                          Speed: 110 km/h
                        </p>
                      </div>

                      <div>
                        <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                          Pickup Count
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={pickupCount}
                          onChange={(e) =>
                            setPickupCount(
                              parseInt(e.target.value) || 0,
                            )
                          }
                          className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Driver • Troops: 5 • Speed: 110 km/h
                        </p>
                      </div>
                    </div>

                    {(truckCount > 0 ||
                      hiluxCount > 0 ||
                      pickupCount > 0) && (
                      <button
                        onClick={initializeInfantryVehicles}
                        className="px-6 py-3 bg-accent text-accent-foreground border-2 border-[#3D2817] rounded-sm hover:bg-accent/90 transition-all uppercase tracking-wide"
                      >
                        Initialize Vehicle Assignments
                      </button>
                    )}

                    {/* Vehicle Crew Assignments */}
                    {vehicleConfigs.length > 0 && (
                      <div className="mt-6 space-y-4">
                        <h3 className="text-sm uppercase tracking-wide flex items-center gap-2">
                          <Shield className="w-4 h-4 text-accent" />
                          Vehicle Crew Assignments
                        </h3>

                        {vehicleConfigs.map((vehicle) => {
                          const spec =
                            infantryVehicleSpecs[vehicle.type];

                          // Skip if spec is not found (shouldn't happen but safety check)
                          if (!spec) return null;

                          return (
                            <div
                              key={vehicle.id}
                              className="p-4 bg-muted/10 border-2 border-border rounded"
                            >
                              <h4 className="text-sm uppercase tracking-wide mb-4">
                                {vehicle.name}
                              </h4>

                              {/* Crew Positions */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                {spec.driver && (
                                  <div>
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Driver *
                                    </label>
                                    <select
                                      value={
                                        vehicle.crew.driver ||
                                        ""
                                      }
                                      onChange={(e) =>
                                        assignCrewMember(
                                          vehicle.id,
                                          "driver",
                                          e.target.value,
                                        )
                                      }
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">
                                        Select Driver
                                      </option>
                                      {getAvailablePersonnelForRole(
                                        "driver",
                                        vehicle.id,
                                      ).map((p) => (
                                        <option
                                          key={p.id}
                                          value={p.id}
                                        >
                                          {p.personnelId} -{" "}
                                          {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}

                                {spec.gunner && (
                                  <div>
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Mounted Gunner *
                                    </label>
                                    <select
                                      value={
                                        vehicle.crew.gunner ||
                                        ""
                                      }
                                      onChange={(e) =>
                                        assignCrewMember(
                                          vehicle.id,
                                          "gunner",
                                          e.target.value,
                                        )
                                      }
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">
                                        Select Gunner
                                      </option>
                                      {getAvailablePersonnelForRole(
                                        "gunner",
                                        vehicle.id,
                                      ).map((p) => (
                                        <option
                                          key={p.id}
                                          value={p.id}
                                        >
                                          {p.personnelId} -{" "}
                                          {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}
                              </div>

                              {/* Troop Seats */}
                              <div className="p-4 bg-accent/10 border-l-4 border-accent">
                                <p className="text-xs uppercase tracking-wide mb-3">
                                  Troop Compartment Seats (
                                  {vehicle.troopSlots.length}{" "}
                                  available)
                                </p>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                  {vehicle.troopSlots.map(
                                    (
                                      assignedPersonnelId,
                                      seatIdx,
                                    ) => {
                                      const assignedPerson = personnel.find(
                                        (p) => p.id === assignedPersonnelId
                                      );
                                      return (
                                        <div key={seatIdx} className="border border-border rounded-sm p-2 bg-card">
                                          <label className="block mb-1 text-xs uppercase tracking-widest text-muted-foreground">
                                            Seat {seatIdx + 1}
                                          </label>
                                          {assignedPerson && (
                                            <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                              <p className="text-xs font-mono text-accent">{assignedPerson.personnelId}</p>
                                              <p className="text-xs font-medium">{assignedPerson.name || "Unnamed"}</p>
                                              <p className="text-xs text-muted-foreground">{assignedPerson.rank}</p>
                                              <p className="text-xs text-muted-foreground">{assignedPerson.roleType}</p>
                                            </div>
                                          )}
                                          <select
                                            value={
                                              assignedPersonnelId || ""
                                            }
                                            onChange={(e) =>
                                              assignTroopSlot(
                                                vehicle.id,
                                                seatIdx,
                                                e.target.value,
                                              )
                                            }
                                            className="w-full px-2 py-1 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-xs cursor-pointer"
                                          >
                                            <option value="">
                                              {assignedPerson ? "Change/Remove" : "Empty"}
                                            </option>
                                            {getAvailablePersonnelForSeat(
                                              vehicle.id,
                                              seatIdx,
                                            ).map((p) => (
                                              <option
                                                key={p.id}
                                                value={p.id}
                                              >
                                                {p.personnelId} -{" "}
                                                {p.name ||
                                                  "Unnamed"} ({p.rank}, {p.roleType})
                                              </option>
                                            ))}
                                          </select>
                                        </div>
                                      );
                                    },
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {/* On Foot Personnel */}
                        {getOnFootPersonnel().length > 0 && (
                          <div className="p-4 bg-destructive/10 border-2 border-destructive rounded">
                            <div className="flex items-center gap-2 mb-3">
                              <AlertCircle className="w-5 h-5 text-destructive" />
                              <h4 className="text-sm uppercase tracking-wide">
                                On Foot (
                                {getOnFootPersonnel().length}{" "}
                                Personnel)
                              </h4>
                            </div>
                            <div className="space-y-1">
                              {getOnFootPersonnel().map((p) => (
                                <p
                                  key={p.id}
                                  className="text-xs font-mono"
                                >
                                  {p.personnelId} -{" "}
                                  {p.name || "Unnamed"} (
                                  {p.roleType})
                                </p>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

            {/* ARMORED UNIT - NEW HIERARCHICAL SYSTEM */}
            {primaryBranch === "Armored" &&
              secondaryBranch === "Armored Unit" && (
                <div className="mb-6 bg-card border-2 border-border rounded">
                  <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
                    <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                      <div className="w-1 h-6 bg-accent"></div>
                      Armored Unit Configuration
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      {squadronCount === 0
                        ? "Troop → Tank structure (No squadron layer)"
                        : squadronCount === 1
                          ? "Squadron → Troop → Tank structure"
                          : "Regiment → Squadron → Troop → Tank hierarchy"}
                    </p>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                      <div>
                        <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                          Tank Type
                        </label>
                        <select
                          value={tankType}
                          onChange={(e) =>
                            setTankType(e.target.value)
                          }
                          className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground cursor-pointer"
                        >
                          <option value="Al-Khalid">
                            Al-Khalid
                          </option>
                          <option value="Al-Khalid I">
                            Al-Khalid I
                          </option>
                          <option value="VT-4 (Al-Haider)">
                            VT-4 (Al-Haider)
                          </option>
                          <option value="T-80UD">T-80UD</option>
                          <option value="Al-Zarrar">
                            Al-Zarrar
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                          Number of Squadrons (0-3)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="3"
                          value={squadronCount}
                          onChange={(e) => {
                            const newSquadronCount = parseInt(e.target.value) || 0;
                            setSquadronCount(newSquadronCount);
                          }}
                          className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          {squadronCount === 0 ? "No squadron layer" : `Each squadron gets 1 command tank`}
                        </p>
                      </div>

                      <div>
                        <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                          Total Number of Troops (Max: {squadronCount === 0 ? 2 : squadronCount * 3})
                        </label>
                        <input
                          type="number"
                          min="1"
                          max={squadronCount === 0 ? 2 : squadronCount * 3}
                          value={troopCount}
                          onChange={(e) => {
                            const newTroopCount = parseInt(e.target.value) || 1;
                            const maxTroops = squadronCount === 0 ? 2 : squadronCount * 3;

                            // Enforce minimum 1
                            if (newTroopCount < 1) {
                              setTroopCount(1);
                            }
                            // Enforce max limit
                            else if (newTroopCount > maxTroops) {
                              setTroopCount(maxTroops);
                            } else {
                              setTroopCount(newTroopCount);
                            }
                          }}
                          className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Each troop = 3 tanks {squadronCount === 0 ? "(max 2 troops without squadrons)" : `(max ${squadronCount * 3} troops for ${squadronCount} squadron${squadronCount > 1 ? 's' : ''})`}
                        </p>
                      </div>
                    </div>

                    {/* Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-accent/10 border border-accent rounded">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Total Tanks</p>
                        <p className="text-2xl font-bold text-accent">{calculateArmoredTotalTanks()}</p>
                        <p className="text-xs text-muted-foreground">({troopCount} × 3) + {squadronCount}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Total Personnel</p>
                        <p className="text-2xl font-bold text-accent">{calculateArmoredTotalPersonnel()}</p>
                        <p className="text-xs text-muted-foreground">{calculateArmoredTotalTanks()} tanks × crew size</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Command Structure</p>
                        <p className="text-sm font-bold text-accent">
                          {squadronCount === 0 ? "Troop Level" : squadronCount === 1 ? "Squadron" : "Regiment"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {squadronCount === 0
                            ? `${troopCount} Troop${troopCount > 1 ? 's' : ''} Only`
                            : squadronCount === 1
                              ? `1 Squadron + ${troopCount} Troop${troopCount > 1 ? 's' : ''}`
                              : `1 Regiment + ${squadronCount} Squadrons + ${troopCount} Troop${troopCount > 1 ? 's' : ''}`}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={generateArmoredHierarchy}
                      className="px-6 py-3 bg-accent text-accent-foreground border-2 border-[#3D2817] rounded-sm hover:bg-accent/90 transition-all uppercase tracking-wide"
                    >
                      Generate Armored Unit Hierarchy
                    </button>

                    {/* Tank Crew Assignments */}
                    {vehicleConfigs.length > 0 &&
                      primaryBranch === "Armored" && (
                        <div className="mt-6 space-y-4">
                          <h3 className="text-sm uppercase tracking-wide flex items-center gap-2">
                            <Shield className="w-4 h-4 text-accent" />
                            Tank Crew Assignments
                          </h3>

                          {vehicleConfigs.map((vehicle, idx) => {
                            const spec = tankSpecs[vehicle.type];
                            const hasLoader =
                              vehicle.type === "Al-Zarrar";

                            // Skip if spec is not found (shouldn't happen but safety check)
                            if (!spec) return null;

                            return (
                              <div
                                key={vehicle.id}
                                className="p-4 bg-muted/10 border-2 border-border rounded"
                              >
                                <h4 className="text-sm uppercase tracking-wide mb-4">
                                  {vehicle.name}{" "}
                                  {idx === 0 &&
                                    "(Commander Auto-Assigned)"}
                                </h4>

                                {/* Crew Positions */}
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                  {/* Tank Commander */}
                                  <div className="border border-border rounded-sm p-3 bg-card">
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Tank Commander{" "}
                                      {idx === 0 && "(P-001) *"}
                                    </label>
                                    {vehicle.crew.commander && personnel.find(p => p.id === vehicle.crew.commander) && (
                                      <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                        <p className="text-xs font-mono text-accent">
                                          {personnel.find(p => p.id === vehicle.crew.commander)?.personnelId}
                                        </p>
                                        <p className="text-xs font-medium">
                                          {personnel.find(p => p.id === vehicle.crew.commander)?.name || "Unnamed"}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {personnel.find(p => p.id === vehicle.crew.commander)?.rank}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {personnel.find(p => p.id === vehicle.crew.commander)?.roleType}
                                        </p>
                                      </div>
                                    )}
                                    <select
                                      value={
                                        vehicle.crew.commander || ""
                                      }
                                      onChange={(e) =>
                                        assignCrewMember(
                                          vehicle.id,
                                          "commander",
                                          e.target.value,
                                        )
                                      }
                                      disabled={idx === 0}
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer disabled:opacity-50"
                                    >
                                      <option value="">
                                        {vehicle.crew.commander ? "Change/Remove" : "Select Commander"}
                                      </option>
                                      {getAvailablePersonnelForRole(
                                        "commander",
                                        vehicle.id,
                                      ).map((p) => (
                                        <option
                                          key={p.id}
                                          value={p.id}
                                        >
                                          {p.personnelId} -{" "}
                                          {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  {/* Gunner */}
                                  <div className="border border-border rounded-sm p-3 bg-card">
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Gunner *
                                    </label>
                                    {vehicle.crew.gunner && personnel.find(p => p.id === vehicle.crew.gunner) && (
                                      <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                        <p className="text-xs font-mono text-accent">
                                          {personnel.find(p => p.id === vehicle.crew.gunner)?.personnelId}
                                        </p>
                                        <p className="text-xs font-medium">
                                          {personnel.find(p => p.id === vehicle.crew.gunner)?.name || "Unnamed"}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {personnel.find(p => p.id === vehicle.crew.gunner)?.rank}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {personnel.find(p => p.id === vehicle.crew.gunner)?.roleType}
                                        </p>
                                      </div>
                                    )}
                                    <select
                                      value={
                                        vehicle.crew.gunner || ""
                                      }
                                      onChange={(e) =>
                                        assignCrewMember(
                                          vehicle.id,
                                          "gunner",
                                          e.target.value,
                                        )
                                      }
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">
                                        {vehicle.crew.gunner ? "Change/Remove" : "Select Gunner"}
                                      </option>
                                      {getAvailablePersonnelForRole(
                                        "gunner",
                                        vehicle.id,
                                      ).map((p) => (
                                        <option
                                          key={p.id}
                                          value={p.id}
                                        >
                                          {p.personnelId} -{" "}
                                          {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  {/* Loader (only for Al-Zarrar) */}
                                  {hasLoader && (
                                    <div className="border border-border rounded-sm p-3 bg-card">
                                      <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                        Loader *
                                      </label>
                                      {vehicle.crew.loader && personnel.find(p => p.id === vehicle.crew.loader) && (
                                        <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                          <p className="text-xs font-mono text-accent">
                                            {personnel.find(p => p.id === vehicle.crew.loader)?.personnelId}
                                          </p>
                                          <p className="text-xs font-medium">
                                            {personnel.find(p => p.id === vehicle.crew.loader)?.name || "Unnamed"}
                                          </p>
                                          <p className="text-xs text-muted-foreground">
                                            {personnel.find(p => p.id === vehicle.crew.loader)?.rank}
                                          </p>
                                          <p className="text-xs text-muted-foreground">
                                            {personnel.find(p => p.id === vehicle.crew.loader)?.roleType}
                                          </p>
                                        </div>
                                      )}
                                      <select
                                        value={
                                          vehicle.crew.loader || ""
                                        }
                                        onChange={(e) =>
                                          assignCrewMember(
                                            vehicle.id,
                                            "loader",
                                            e.target.value,
                                          )
                                        }
                                        className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                      >
                                        <option value="">
                                          {vehicle.crew.loader ? "Change/Remove" : "Select Loader"}
                                        </option>
                                        {getAvailablePersonnelForRole(
                                          "loader",
                                          vehicle.id,
                                        ).map((p) => (
                                          <option
                                            key={p.id}
                                            value={p.id}
                                          >
                                            {p.personnelId} -{" "}
                                            {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  )}

                                  {/* Driver */}
                                  <div className="border border-border rounded-sm p-3 bg-card">
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Driver *
                                    </label>
                                    {vehicle.crew.driver && personnel.find(p => p.id === vehicle.crew.driver) && (
                                      <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                        <p className="text-xs font-mono text-accent">
                                          {personnel.find(p => p.id === vehicle.crew.driver)?.personnelId}
                                        </p>
                                        <p className="text-xs font-medium">
                                          {personnel.find(p => p.id === vehicle.crew.driver)?.name || "Unnamed"}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {personnel.find(p => p.id === vehicle.crew.driver)?.rank}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {personnel.find(p => p.id === vehicle.crew.driver)?.roleType}
                                        </p>
                                      </div>
                                    )}
                                    <select
                                      value={
                                        vehicle.crew.driver || ""
                                      }
                                      onChange={(e) =>
                                        assignCrewMember(
                                          vehicle.id,
                                          "driver",
                                          e.target.value,
                                        )
                                      }
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">
                                        {vehicle.crew.driver ? "Change/Remove" : "Select Driver"}
                                      </option>
                                      {getAvailablePersonnelForRole(
                                        "driver",
                                        vehicle.id,
                                      ).map((p) => (
                                        <option
                                          key={p.id}
                                          value={p.id}
                                        >
                                          {p.personnelId} -{" "}
                                          {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </div>

                                {/* Tank Specifications */}
                                <div className="mt-4 p-3 bg-accent/10 border-l-4 border-accent">
                                  <p className="text-xs uppercase tracking-wide mb-2">
                                    Tank Specifications
                                  </p>
                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                                    <div>
                                      <span className="text-muted-foreground">Main Gun:</span>{" "}
                                      <span className="font-mono">{spec.mainGun}</span>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground">Engine:</span>{" "}
                                      <span className="font-mono">{spec.enginePower}</span>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground">Max Speed:</span>{" "}
                                      <span className="font-mono">{spec.maxSpeed}</span>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground">Crew:</span>{" "}
                                      <span className="font-mono">{spec.crewCapacity}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}

                          {/* On Foot Personnel */}
                          {getOnFootPersonnel().length > 0 && (
                            <div className="p-4 bg-destructive/10 border-2 border-destructive rounded">
                              <div className="flex items-center gap-2 mb-3">
                                <AlertCircle className="w-5 h-5 text-destructive" />
                                <h4 className="text-sm uppercase tracking-wide">
                                  Unassigned Personnel (
                                  {getOnFootPersonnel().length})
                                </h4>
                              </div>
                              <div className="space-y-1">
                                {getOnFootPersonnel().map((p) => (
                                  <p
                                    key={p.id}
                                    className="text-xs font-mono"
                                  >
                                    {p.personnelId} -{" "}
                                    {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                  </p>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                  </div>
                </div>
              )}

            {/* FIGHTER UNIT JETS */}
            {personnel.length > 0 &&
              primaryBranch === "Air Support" &&
              secondaryBranch === "Fighter Unit" && (
                <div className="mb-6 bg-card border-2 border-border rounded">
                  <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
                    <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                      <div className="w-1 h-6 bg-accent"></div>
                      Fighter Jet Assets
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      P-001 will be assigned as Pilot of first jet
                    </p>
                  </div>
                  <div className="p-6">
                    <div className="mb-6">
                      <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                        Select Jet Family
                      </label>
                      <select
                        value={selectedJetFamily}
                        onChange={(e) => {
                          setSelectedJetFamily(e.target.value);
                          setJf17aCount(0);
                          setJf17bCount(0);
                          setJf17Block3Count(0);
                          setF16cCount(0);
                          setF16dCount(0);
                          setF16Block52Count(0);
                          setJ10cCount(0);
                          setJ10sCount(0);
                          setMirage3Count(0);
                          setMirage5paCount(0);
                          setMirage5pa2Count(0);
                          setMirage5pa3Count(0);
                          setMirage5dCount(0);
                          // Don't reset vehicleConfigs - preserve crew assignments when switching families
                        }}
                        className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground cursor-pointer"
                      >
                        <option value="">Select Jet Family</option>
                        {Object.keys(jetFamilies).map((family) => (
                          <option key={family} value={family}>
                            {family}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* J-10 Vigorous Dragon Variants */}
                    {selectedJetFamily === "J-10 Vigorous Dragon" && (
                      <div className="space-y-4 mb-6">
                        <h3 className="text-sm uppercase tracking-wide text-muted-foreground">J-10 Vigorous Dragon Variants</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">Chengdu J-10C</h4>
                            <p className="text-xs text-muted-foreground mb-1">Speed: Mach 1.8</p>
                            <p className="text-xs text-muted-foreground mb-1">Range: ~2,950 km</p>
                            <p className="text-xs text-muted-foreground mb-3">Crew: 1 (Pilot)</p>
                            <input type="number" min="0" max="10" value={j10cCount} onChange={(e) => setJ10cCount(parseInt(e.target.value) || 0)} className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground" placeholder="Count" />
                          </div>
                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">Chengdu J-10S</h4>
                            <p className="text-xs text-muted-foreground mb-1">Speed: Mach 1.8</p>
                            <p className="text-xs text-muted-foreground mb-1">Range: ~2,950 km</p>
                            <p className="text-xs text-muted-foreground mb-3">Crew: 2 (Pilot + Co-Pilot)</p>
                            <input type="number" min="0" max="10" value={j10sCount} onChange={(e) => setJ10sCount(parseInt(e.target.value) || 0)} className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground" placeholder="Count" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* JF-17 Thunder Variants */}
                    {selectedJetFamily === "JF-17 Thunder" && (
                      <div className="space-y-4 mb-6">
                        <h3 className="text-sm uppercase tracking-wide text-muted-foreground">
                          JF-17 Thunder Variants
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">
                              JF-17 Block III
                            </h4>
                            <p className="text-xs text-muted-foreground mb-1">
                              Speed: Mach 1.6
                            </p>
                            <p className="text-xs text-muted-foreground mb-1">
                              Range: ~3,480 km
                            </p>
                            <p className="text-xs text-muted-foreground mb-3">
                              Crew: 1 (Pilot)
                            </p>
                            <input
                              type="number"
                              min="0"
                              max="10"
                              value={jf17Block3Count}
                              onChange={(e) =>
                                setJf17Block3Count(parseInt(e.target.value) || 0)
                              }
                              className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                              placeholder="Count"
                            />
                          </div>

                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">
                              JF-17A
                            </h4>
                            <p className="text-xs text-muted-foreground mb-1">
                              Speed: Mach 1.6
                            </p>
                            <p className="text-xs text-muted-foreground mb-1">
                              Range: ~3,480 km
                            </p>
                            <p className="text-xs text-muted-foreground mb-3">
                              Crew: 1 (Pilot)
                            </p>
                            <input
                              type="number"
                              min="0"
                              max="10"
                              value={jf17aCount}
                              onChange={(e) =>
                                setJf17aCount(parseInt(e.target.value) || 0)
                              }
                              className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                              placeholder="Count"
                            />
                          </div>

                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">
                              JF-17B
                            </h4>
                            <p className="text-xs text-muted-foreground mb-1">
                              Speed: Mach 1.6
                            </p>
                            <p className="text-xs text-muted-foreground mb-1">
                              Range: ~3,300 km
                            </p>
                            <p className="text-xs text-muted-foreground mb-3">
                              Crew: 2 (Pilot + Co-Pilot)
                            </p>
                            <input
                              type="number"
                              min="0"
                              max="10"
                              value={jf17bCount}
                              onChange={(e) =>
                                setJf17bCount(parseInt(e.target.value) || 0)
                              }
                              className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                              placeholder="Count"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* F-16 Fighting Falcon Variants */}
                    {selectedJetFamily === "F-16 Fighting Falcon" && (
                      <div className="space-y-4 mb-6">
                        <h3 className="text-sm uppercase tracking-wide text-muted-foreground">
                          F-16 Fighting Falcon Variants
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">F-16 Block 52</h4>
                            <p className="text-xs text-muted-foreground mb-1">Speed: Mach 2.0</p>
                            <p className="text-xs text-muted-foreground mb-1">Range: ~4,220 km</p>
                            <p className="text-xs text-muted-foreground mb-3">Crew: 1 (Pilot)</p>
                            <input type="number" min="0" max="10" value={f16Block52Count} onChange={(e) => setF16Block52Count(parseInt(e.target.value) || 0)} className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground" placeholder="Count" />
                          </div>
                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">F-16C</h4>
                            <p className="text-xs text-muted-foreground mb-1">Speed: Mach 2.0</p>
                            <p className="text-xs text-muted-foreground mb-1">Range: ~4,220 km</p>
                            <p className="text-xs text-muted-foreground mb-3">Crew: 1 (Pilot)</p>
                            <input type="number" min="0" max="10" value={f16cCount} onChange={(e) => setF16cCount(parseInt(e.target.value) || 0)} className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground" placeholder="Count" />
                          </div>
                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">F-16D</h4>
                            <p className="text-xs text-muted-foreground mb-1">Speed: Mach 2.0</p>
                            <p className="text-xs text-muted-foreground mb-1">Range: ~4,220 km</p>
                            <p className="text-xs text-muted-foreground mb-3">Crew: 2 (Pilot + Co-Pilot)</p>
                            <input type="number" min="0" max="10" value={f16dCount} onChange={(e) => setF16dCount(parseInt(e.target.value) || 0)} className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground" placeholder="Count" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Dassault Mirage III ROSE */}
                    {selectedJetFamily === "Dassault Mirage III ROSE" && (
                      <div className="space-y-4 mb-6">
                        <h3 className="text-sm uppercase tracking-wide text-muted-foreground">Dassault Mirage III ROSE</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">Mirage III ROSE</h4>
                            <p className="text-xs text-muted-foreground mb-1">Speed: Mach 2.2</p>
                            <p className="text-xs text-muted-foreground mb-1">Range: ~2,400 km</p>
                            <p className="text-xs text-muted-foreground mb-3">Crew: 1 (Pilot)</p>
                            <input type="number" min="0" max="10" value={mirage3Count} onChange={(e) => setMirage3Count(parseInt(e.target.value) || 0)} className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground" placeholder="Count" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Dassault Mirage 5 Variants */}
                    {selectedJetFamily === "Dassault Mirage 5" && (
                      <div className="space-y-4 mb-6">
                        <h3 className="text-sm uppercase tracking-wide text-muted-foreground">Dassault Mirage 5 Variants</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">Mirage 5PA</h4>
                            <p className="text-xs text-muted-foreground mb-1">Speed: Mach 2.1</p>
                            <p className="text-xs text-muted-foreground mb-1">Range: ~2,400 km</p>
                            <p className="text-xs text-muted-foreground mb-3">Crew: 1 (Pilot)</p>
                            <input type="number" min="0" max="10" value={mirage5paCount} onChange={(e) => setMirage5paCount(parseInt(e.target.value) || 0)} className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground" placeholder="Count" />
                          </div>
                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">Mirage 5PA2</h4>
                            <p className="text-xs text-muted-foreground mb-1">Speed: Mach 2.1</p>
                            <p className="text-xs text-muted-foreground mb-1">Range: ~2,400 km</p>
                            <p className="text-xs text-muted-foreground mb-3">Crew: 1 (Pilot)</p>
                            <input type="number" min="0" max="10" value={mirage5pa2Count} onChange={(e) => setMirage5pa2Count(parseInt(e.target.value) || 0)} className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground" placeholder="Count" />
                          </div>
                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">Mirage 5PA3</h4>
                            <p className="text-xs text-muted-foreground mb-1">Speed: Mach 2.1</p>
                            <p className="text-xs text-muted-foreground mb-1">Range: ~2,400 km</p>
                            <p className="text-xs text-muted-foreground mb-3">Crew: 1 (Pilot)</p>
                            <input type="number" min="0" max="10" value={mirage5pa3Count} onChange={(e) => setMirage5pa3Count(parseInt(e.target.value) || 0)} className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground" placeholder="Count" />
                          </div>
                          <div className="p-4 bg-muted/10 border-2 border-border rounded">
                            <h4 className="text-xs uppercase tracking-wide mb-2">Mirage 5D</h4>
                            <p className="text-xs text-muted-foreground mb-1">Speed: Mach 2.1</p>
                            <p className="text-xs text-muted-foreground mb-1">Range: ~2,400 km</p>
                            <p className="text-xs text-muted-foreground mb-3">Crew: 2 (Pilot + Co-Pilot)</p>
                            <input type="number" min="0" max="10" value={mirage5dCount} onChange={(e) => setMirage5dCount(parseInt(e.target.value) || 0)} className="w-full px-3 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground" placeholder="Count" />
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedJetFamily && (jf17aCount + jf17bCount + jf17Block3Count + f16cCount + f16dCount + f16Block52Count + j10cCount + j10sCount + mirage3Count + mirage5paCount + mirage5pa2Count + mirage5pa3Count + mirage5dCount) > 0 && (
                      <button
                        onClick={initializeFighterJets}
                        className="px-6 py-3 mb-6 bg-accent text-accent-foreground border-2 border-[#3D2817] rounded-sm hover:bg-accent/90 transition-all uppercase tracking-wide"
                      >
                        Initialize Jet Crew Assignments
                      </button>
                    )}

                    {/* Jet Crew Assignments */}
                    {vehicleConfigs.length > 0 && primaryBranch === "Air Support" && secondaryBranch === "Fighter Unit" && (
                      <div className="mt-6 space-y-4">
                        <h3 className="text-sm uppercase tracking-wide flex items-center gap-2">
                          <Shield className="w-4 h-4 text-accent" />
                          Jet Crew Assignments
                        </h3>

                        {vehicleConfigs.map((jet, idx) => {
                          const spec = jetSpecs[jet.type];
                          const hasCopilot = spec && spec.crewCapacity === 2;
                          if (!spec) return null;

                          return (
                            <div key={jet.id} className="p-4 bg-muted/10 border-2 border-border rounded">
                              <h4 className="text-sm uppercase tracking-wide mb-4">
                                {jet.name} {idx === 0 && "(Pilot Auto-Assigned)"}
                              </h4>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Pilot */}
                                <div className="border border-border rounded-sm p-3 bg-card">
                                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                    Pilot {idx === 0 && "(P-001) *"}
                                  </label>
                                  {jet.crew.pilot && personnel.find(p => p.id === jet.crew.pilot) && (
                                    <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                      <p className="text-xs font-mono text-accent">{personnel.find(p => p.id === jet.crew.pilot)?.personnelId}</p>
                                      <p className="text-xs font-medium">{personnel.find(p => p.id === jet.crew.pilot)?.name || "Unnamed"}</p>
                                      <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === jet.crew.pilot)?.rank}</p>
                                      <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === jet.crew.pilot)?.roleType}</p>
                                    </div>
                                  )}
                                  <select value={jet.crew.pilot || ""} onChange={(e) => assignCrewMember(jet.id, "pilot", e.target.value)} disabled={idx === 0} className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer disabled:opacity-50">
                                    <option value="">{jet.crew.pilot ? "Change/Remove" : "Select Pilot"}</option>
                                    {getAvailablePersonnelForRole("pilot", jet.id).map((p) => (
                                      <option key={p.id} value={p.id}>{p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})</option>
                                    ))}
                                  </select>
                                </div>

                                {/* Co-Pilot */}
                                {hasCopilot && (
                                  <div className="border border-border rounded-sm p-3 bg-card">
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">Co-Pilot *</label>
                                    {jet.crew.copilot && personnel.find(p => p.id === jet.crew.copilot) && (
                                      <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                        <p className="text-xs font-mono text-accent">{personnel.find(p => p.id === jet.crew.copilot)?.personnelId}</p>
                                        <p className="text-xs font-medium">{personnel.find(p => p.id === jet.crew.copilot)?.name || "Unnamed"}</p>
                                        <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === jet.crew.copilot)?.rank}</p>
                                        <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === jet.crew.copilot)?.roleType}</p>
                                      </div>
                                    )}
                                    <select value={jet.crew.copilot || ""} onChange={(e) => assignCrewMember(jet.id, "copilot", e.target.value)} className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer">
                                      <option value="">{jet.crew.copilot ? "Change/Remove" : "Select Co-Pilot"}</option>
                                      {getAvailablePersonnelForRole("copilot", jet.id).map((p) => (
                                        <option key={p.id} value={p.id}>{p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})</option>
                                      ))}
                                    </select>
                                  </div>
                                )}
                              </div>

                              {/* Jet Specs */}
                              <div className="mt-4 p-3 bg-accent/5 border border-accent/20 rounded-sm">
                                <div className="grid grid-cols-3 gap-4 text-xs">
                                  <div><p className="text-muted-foreground">Max Speed</p><p className="font-medium">{spec.maxSpeed}</p></div>
                                  <div><p className="text-muted-foreground">Range</p><p className="font-medium">{spec.range}</p></div>
                                  <div><p className="text-muted-foreground">Crew Capacity</p><p className="font-medium">{spec.crewCapacity}</p></div>
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {/* Standby Crew Personnel */}
                        {getOnFootPersonnel().length > 0 && (
                          <div className="p-4 bg-destructive/10 border-2 border-destructive rounded">
                            <div className="flex items-center gap-2 mb-3">
                              <AlertCircle className="w-5 h-5 text-destructive" />
                              <h4 className="text-sm uppercase tracking-wide">
                                Standby Crew (
                                {getOnFootPersonnel().length}{" "}
                                Personnel)
                              </h4>
                            </div>
                            <div className="space-y-1">
                              {getOnFootPersonnel().map((p) => (
                                <p
                                  key={p.id}
                                  className="text-xs font-mono"
                                >
                                  {p.personnelId} -{" "}
                                  {p.name || "Unnamed"} (
                                  {p.roleType})
                                </p>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

            {/* HELICOPTER UNIT SECTION */}
            {primaryBranch === "Air Support" &&
              secondaryBranch === "Helicopter Unit" && (
                <div className="mb-6 bg-card border-2 border-border rounded">
                  <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
                    <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                      <div className="w-1 h-6 bg-accent"></div>
                      Helicopter Assets
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      P-001 will be assigned as Pilot of first helicopter
                    </p>
                  </div>
                  <div className="p-6">
                    <h3 className="text-sm uppercase tracking-wide flex items-center gap-2 mb-4">
                      <div className="w-1 h-4 bg-accent"></div>
                      Helicopter Types & Count
                    </h3>

                    <div className="space-y-4">
                      {/* Attack Helicopters */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                            Z-10ME Count
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="20"
                            value={z10meCount}
                            onChange={(e) => setZ10meCount(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Crew: 2 (Pilot + Gunner) • Speed: ~300 km/h • Range: ~800 km
                          </p>
                        </div>

                        <div>
                          <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                            Bell AH-1 Cobra Count
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="20"
                            value={ah1CobraCount}
                            onChange={(e) => setAh1CobraCount(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Crew: 2 (Pilot + Gunner) • Speed: ~280 km/h • Range: ~560 km
                          </p>
                        </div>
                      </div>

                      {/* Hybrid Helicopter */}
                      <div>
                        <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                          Mi-35M Count
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="20"
                          value={mi35mCount}
                          onChange={(e) => setMi35mCount(parseInt(e.target.value) || 0)}
                          className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Crew: 2 (Pilot + Gunner) + Optional Crew Chief • Troops: 8 • Speed: ~310 km/h • Range: ~450 km
                        </p>
                      </div>

                      {/* Transport Helicopters */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                            Mi-17 Count
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="20"
                            value={mi17Count}
                            onChange={(e) => setMi17Count(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Crew: 3 (Pilot + Co-Pilot + Crew Chief) • Troops: 24 • Speed: ~250 km/h
                          </p>
                        </div>

                        <div>
                          <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                            CH-47 Chinook Count
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="20"
                            value={ch47Count}
                            onChange={(e) => setCh47Count(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Crew: 3 (Pilot + Co-Pilot + Crew Chief) • Troops: 33 • Speed: ~315 km/h
                          </p>
                        </div>

                        <div>
                          <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                            Bell 412 Count
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="20"
                            value={bell412Count}
                            onChange={(e) => setBell412Count(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Crew: 2 (Pilot + Co-Pilot) • Troops: 13 • Speed: ~260 km/h
                          </p>
                        </div>
                      </div>
                    </div>

                    {(z10meCount > 0 || ah1CobraCount > 0 || mi35mCount > 0 || mi17Count > 0 || ch47Count > 0 || bell412Count > 0) && (
                      <button
                        onClick={initializeHelicopters}
                        className="mt-4 px-6 py-3 bg-accent text-accent-foreground border-2 border-[#3D2817] rounded-sm hover:bg-accent/90 transition-all uppercase tracking-wide"
                      >
                        Initialize Helicopter Assignments
                      </button>
                    )}

                    {/* HELICOPTER CREW ASSIGNMENTS */}
                    {vehicleConfigs.length > 0 && primaryBranch === "Air Support" && secondaryBranch === "Helicopter Unit" && (
                      <div className="mt-6 space-y-4">
                        <h3 className="text-sm uppercase tracking-wide flex items-center gap-2">
                          <Shield className="w-4 h-4 text-accent" />
                          Helicopter Crew Assignments
                        </h3>

                        {vehicleConfigs.map((helicopter, idx) => {
                          const spec = helicopterSpecs[helicopter.type];
                          const isAttackHelicopter = helicopter.type === "Z-10ME" || helicopter.type === "Bell AH-1 Cobra";

                          return (
                            <div
                              key={helicopter.id}
                              className="p-4 bg-muted/10 border-2 border-border rounded"
                            >
                              <h4 className="text-sm uppercase tracking-wide mb-4">
                                {helicopter.name}
                              </h4>

                              {/* Crew Positions */}
                              <div className="space-y-3">
                                {/* Pilot */}
                                <div className="border border-border rounded-sm p-3 bg-card">
                                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                    Pilot {idx === 0 && "(P-001)"} *
                                  </label>
                                  {helicopter.crew.pilot && personnel.find(p => p.id === helicopter.crew.pilot) && (
                                    <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                      <p className="text-xs font-mono text-accent">
                                        {personnel.find(p => p.id === helicopter.crew.pilot)?.personnelId}
                                      </p>
                                      <p className="text-xs font-medium">
                                        {personnel.find(p => p.id === helicopter.crew.pilot)?.name || "Unnamed"}
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                        {personnel.find(p => p.id === helicopter.crew.pilot)?.rank} - {personnel.find(p => p.id === helicopter.crew.pilot)?.roleType}
                                      </p>
                                    </div>
                                  )}
                                  <select
                                    value={helicopter.crew.pilot || ""}
                                    onChange={(e) =>
                                      assignCrewMember(helicopter.id, "pilot", e.target.value)
                                    }
                                    className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                  >
                                    <option value="">Select Pilot</option>
                                    {getAvailablePersonnelForRole("pilot", helicopter.id).map((p) => (
                                      <option key={p.id} value={p.id}>
                                        {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                {/* Co-Pilot (for transport helicopters) */}
                                {helicopter.crew.hasOwnProperty("copilot") && (
                                  <div className="border border-border rounded-sm p-3 bg-card">
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Co-Pilot *
                                    </label>
                                    {helicopter.crew.copilot && personnel.find(p => p.id === helicopter.crew.copilot) && (
                                      <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                        <p className="text-xs font-mono text-accent">
                                          {personnel.find(p => p.id === helicopter.crew.copilot)?.personnelId}
                                        </p>
                                        <p className="text-xs font-medium">
                                          {personnel.find(p => p.id === helicopter.crew.copilot)?.name || "Unnamed"}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {personnel.find(p => p.id === helicopter.crew.copilot)?.rank} - {personnel.find(p => p.id === helicopter.crew.copilot)?.roleType}
                                        </p>
                                      </div>
                                    )}
                                    <select
                                      value={helicopter.crew.copilot || ""}
                                      onChange={(e) =>
                                        assignCrewMember(helicopter.id, "copilot", e.target.value)
                                      }
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">Select Co-Pilot</option>
                                      {getAvailablePersonnelForRole("copilot", helicopter.id).map((p) => (
                                        <option key={p.id} value={p.id}>
                                          {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}

                                {/* Gunner (for attack and hybrid helicopters) */}
                                {helicopter.crew.hasOwnProperty("gunner") && (
                                  <div className="border border-border rounded-sm p-3 bg-card">
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Gunner *
                                    </label>
                                    {helicopter.crew.gunner && personnel.find(p => p.id === helicopter.crew.gunner) && (
                                      <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                        <p className="text-xs font-mono text-accent">
                                          {personnel.find(p => p.id === helicopter.crew.gunner)?.personnelId}
                                        </p>
                                        <p className="text-xs font-medium">
                                          {personnel.find(p => p.id === helicopter.crew.gunner)?.name || "Unnamed"}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {personnel.find(p => p.id === helicopter.crew.gunner)?.rank} - {personnel.find(p => p.id === helicopter.crew.gunner)?.roleType}
                                        </p>
                                      </div>
                                    )}
                                    <select
                                      value={helicopter.crew.gunner || ""}
                                      onChange={(e) =>
                                        assignCrewMember(helicopter.id, "gunner", e.target.value)
                                      }
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">Select Gunner</option>
                                      {getAvailablePersonnelForRole("gunner", helicopter.id).map((p) => (
                                        <option key={p.id} value={p.id}>
                                          {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}

                                {/* Crew Chief (for transport and hybrid helicopters) */}
                                {helicopter.crew.hasOwnProperty("crewChief") && (
                                  <div className="border border-border rounded-sm p-3 bg-card">
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Crew Chief {helicopter.type === "Mi-35M" ? "(Optional)" : "*"}
                                    </label>
                                    {helicopter.crew.crewChief && personnel.find(p => p.id === helicopter.crew.crewChief) && (
                                      <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                        <p className="text-xs font-mono text-accent">
                                          {personnel.find(p => p.id === helicopter.crew.crewChief)?.personnelId}
                                        </p>
                                        <p className="text-xs font-medium">
                                          {personnel.find(p => p.id === helicopter.crew.crewChief)?.name || "Unnamed"}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {personnel.find(p => p.id === helicopter.crew.crewChief)?.rank} - {personnel.find(p => p.id === helicopter.crew.crewChief)?.roleType}
                                        </p>
                                      </div>
                                    )}
                                    <select
                                      value={helicopter.crew.crewChief || ""}
                                      onChange={(e) =>
                                        assignCrewMember(helicopter.id, "crewChief", e.target.value)
                                      }
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">Select Crew Chief</option>
                                      {getAvailablePersonnelForRole("crewChief", helicopter.id).map((p) => (
                                        <option key={p.id} value={p.id}>
                                          {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}

                        {/* Total Troop Capacity Summary */}
                        <div className="p-4 bg-accent/10 border-2 border-accent rounded">
                          <h4 className="text-sm uppercase tracking-wide mb-2 flex items-center gap-2">
                            <Users className="w-4 h-4 text-accent" />
                            Total Troop Capacity
                          </h4>
                          <p className="text-2xl font-bold text-accent">
                            {vehicleConfigs.reduce((total, heli) => {
                              const spec = helicopterSpecs[heli.type];
                              return total + (spec?.troopCapacity || 0);
                            }, 0)} Troops
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Combined capacity of all helicopters in this unit
                          </p>
                        </div>

                        {/* Standby Crew Section */}
                        {getOnFootPersonnel().length > 0 && (
                          <div className="p-4 bg-muted/20 border-2 border-dashed border-border rounded">
                            <h4 className="text-sm uppercase tracking-wide mb-3 flex items-center gap-2">
                              <UserCheck className="w-4 h-4 text-muted-foreground" />
                              Standby Crew (On-Foot Personnel)
                            </h4>
                            <div className="space-y-2">
                              {getOnFootPersonnel().map((p) => (
                                <div
                                  key={p.id}
                                  className="p-2 bg-card border border-border rounded-sm flex justify-between items-center"
                                >
                                  <div>
                                    <p className="text-xs font-mono text-accent">{p.personnelId}</p>
                                    <p className="text-xs">{p.name || "Unnamed"} - {p.rank} - {p.roleType}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

            {/* ARTILLERY SECTION */}
            {primaryBranch === "Artillery" && secondaryBranch && (
              <div className="mb-6 bg-card border-2 border-border rounded">
                <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
                  <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                    <div className="w-1 h-6 bg-accent"></div>
                    Artillery Assets
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    P-001 will be assigned as {secondaryBranch === "Towed Artillery" ? "Section Commander" : "Commander"} of first artillery piece
                  </p>
                </div>
                <div className="p-6">
                  <h3 className="text-sm uppercase tracking-wide flex items-center gap-2 mb-4">
                    <div className="w-1 h-4 bg-accent"></div>
                    Artillery Types & Count
                  </h3>

                  <div className="space-y-4">
                    {/* Self-Propelled Artillery */}
                    {secondaryBranch === "Self-Propelled Artillery" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                            M109A5 Count
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="20"
                            value={m109a5Count}
                            onChange={(e) => setM109a5Count(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Firing Range: ~30 km • Operational: ~350 km • Crew: 4 • Tracked
                          </p>
                        </div>

                        <div>
                          <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                            SH-15 Count
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="20"
                            value={sh15Count}
                            onChange={(e) => setSh15Count(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Firing Range: ~53 km • Operational: ~600 km • Crew: 4 • Wheeled
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Towed Artillery */}
                    {secondaryBranch === "Towed Artillery" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                            M198 Howitzer Count
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="20"
                            value={m198Count}
                            onChange={(e) => setM198Count(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Firing Range: ~22 km • Crew: 8
                          </p>
                        </div>

                        <div>
                          <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                            D-30 Howitzer Count
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="20"
                            value={d30Count}
                            onChange={(e) => setD30Count(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Firing Range: ~15 km • Crew: 6
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Rocket Artillery */}
                    {secondaryBranch === "Rocket Artillery" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                            A-100 MLRS Count
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="20"
                            value={a100Count}
                            onChange={(e) => setA100Count(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Firing Range: ~100 km • Operational: ~650 km • Crew: 3
                          </p>
                        </div>

                        <div>
                          <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                            KRL-122 MLRS Count
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="20"
                            value={krl122Count}
                            onChange={(e) => setKrl122Count(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Firing Range: ~40 km • Operational: ~600 km • Crew: 3
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {(m109a5Count > 0 || sh15Count > 0 || m198Count > 0 || d30Count > 0 || a100Count > 0 || krl122Count > 0) && (
                    <button
                      onClick={initializeArtillery}
                      className="mt-4 px-6 py-3 bg-accent text-accent-foreground border-2 border-[#3D2817] rounded-sm hover:bg-accent/90 transition-all uppercase tracking-wide"
                    >
                      Initialize Artillery Assignments
                    </button>
                  )}

                  {/* ARTILLERY CREW ASSIGNMENTS */}
                  {vehicleConfigs.length > 0 && primaryBranch === "Artillery" && (
                    <div className="mt-6 space-y-4">
                      <h3 className="text-sm uppercase tracking-wide flex items-center gap-2">
                        <Shield className="w-4 h-4 text-accent" />
                        Artillery Crew Assignments
                      </h3>

                      {vehicleConfigs.map((artillery, idx) => {
                        const spec = artillerySpecs[artillery.type];

                        return (
                          <div
                            key={artillery.id}
                            className="p-4 bg-muted/10 border-2 border-border rounded"
                          >
                            <h4 className="text-sm uppercase tracking-wide mb-4">
                              {artillery.name}
                            </h4>

                            {/* Crew Positions */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                              {/* Commander / Section Commander */}
                              {(artillery.crew.hasOwnProperty("commander") || artillery.crew.hasOwnProperty("sectionCommander")) && (
                                <div className="border border-border rounded-sm p-3 bg-card">
                                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                    {artillery.crew.hasOwnProperty("sectionCommander") ? "Section Commander" : "Commander"} {idx === 0 && "(P-001)"} *
                                  </label>
                                  {(() => {
                                    const role = artillery.crew.hasOwnProperty("sectionCommander") ? "sectionCommander" : "commander";
                                    const assignedId = artillery.crew[role];
                                    const assignedPerson = personnel.find(p => p.id === assignedId);
                                    return (
                                      <>
                                        {assignedPerson && (
                                          <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                            <p className="text-xs font-mono text-accent">{assignedPerson.personnelId}</p>
                                            <p className="text-xs font-medium">{assignedPerson.name || "Unnamed"}</p>
                                            <p className="text-xs text-muted-foreground">{assignedPerson.rank} - {assignedPerson.roleType}</p>
                                          </div>
                                        )}
                                        <select
                                          value={assignedId || ""}
                                          onChange={(e) => assignCrewMember(artillery.id, role, e.target.value)}
                                          className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                        >
                                          <option value="">Select {artillery.crew.hasOwnProperty("sectionCommander") ? "Section Commander" : "Commander"}</option>
                                          {getAvailablePersonnelForRole(role, artillery.id).map((p) => (
                                            <option key={p.id} value={p.id}>
                                              {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                            </option>
                                          ))}
                                        </select>
                                      </>
                                    );
                                  })()}
                                </div>
                              )}

                              {/* Gunner */}
                              <div className="border border-border rounded-sm p-3 bg-card">
                                <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                  Gunner *
                                </label>
                                {artillery.crew.gunner && personnel.find(p => p.id === artillery.crew.gunner) && (
                                  <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                    <p className="text-xs font-mono text-accent">{personnel.find(p => p.id === artillery.crew.gunner)?.personnelId}</p>
                                    <p className="text-xs font-medium">{personnel.find(p => p.id === artillery.crew.gunner)?.name || "Unnamed"}</p>
                                    <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === artillery.crew.gunner)?.rank} - {personnel.find(p => p.id === artillery.crew.gunner)?.roleType}</p>
                                  </div>
                                )}
                                <select
                                  value={artillery.crew.gunner || ""}
                                  onChange={(e) => assignCrewMember(artillery.id, "gunner", e.target.value)}
                                  className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                >
                                  <option value="">Select Gunner</option>
                                  {getAvailablePersonnelForRole("gunner", artillery.id).map((p) => (
                                    <option key={p.id} value={p.id}>
                                      {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {/* Assistant Gunner (Towed Artillery only) */}
                              {artillery.crew.hasOwnProperty("assistantGunner") && (
                                <div className="border border-border rounded-sm p-3 bg-card">
                                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                    Assistant Gunner *
                                  </label>
                                  {artillery.crew.assistantGunner && personnel.find(p => p.id === artillery.crew.assistantGunner) && (
                                    <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                      <p className="text-xs font-mono text-accent">{personnel.find(p => p.id === artillery.crew.assistantGunner)?.personnelId}</p>
                                      <p className="text-xs font-medium">{personnel.find(p => p.id === artillery.crew.assistantGunner)?.name || "Unnamed"}</p>
                                      <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === artillery.crew.assistantGunner)?.rank} - {personnel.find(p => p.id === artillery.crew.assistantGunner)?.roleType}</p>
                                    </div>
                                  )}
                                  <select
                                    value={artillery.crew.assistantGunner || ""}
                                    onChange={(e) => assignCrewMember(artillery.id, "assistantGunner", e.target.value)}
                                    className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                  >
                                    <option value="">Select Assistant Gunner</option>
                                    {getAvailablePersonnelForRole("assistantGunner", artillery.id).map((p) => (
                                      <option key={p.id} value={p.id}>
                                        {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              )}

                              {/* Loader (SPH only) */}
                              {artillery.crew.hasOwnProperty("loader") && !artillery.crew.hasOwnProperty("loader1") && (
                                <div className="border border-border rounded-sm p-3 bg-card">
                                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                    Loader *
                                  </label>
                                  {artillery.crew.loader && personnel.find(p => p.id === artillery.crew.loader) && (
                                    <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                      <p className="text-xs font-mono text-accent">{personnel.find(p => p.id === artillery.crew.loader)?.personnelId}</p>
                                      <p className="text-xs font-medium">{personnel.find(p => p.id === artillery.crew.loader)?.name || "Unnamed"}</p>
                                      <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === artillery.crew.loader)?.rank} - {personnel.find(p => p.id === artillery.crew.loader)?.roleType}</p>
                                    </div>
                                  )}
                                  <select
                                    value={artillery.crew.loader || ""}
                                    onChange={(e) => assignCrewMember(artillery.id, "loader", e.target.value)}
                                    className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                  >
                                    <option value="">Select Loader</option>
                                    {getAvailablePersonnelForRole("loader", artillery.id).map((p) => (
                                      <option key={p.id} value={p.id}>
                                        {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              )}

                              {/* Loader 1 & 2 (M198 only) */}
                              {artillery.crew.hasOwnProperty("loader1") && (
                                <>
                                  <div className="border border-border rounded-sm p-3 bg-card">
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Loader 1 *
                                    </label>
                                    {artillery.crew.loader1 && personnel.find(p => p.id === artillery.crew.loader1) && (
                                      <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                        <p className="text-xs font-mono text-accent">{personnel.find(p => p.id === artillery.crew.loader1)?.personnelId}</p>
                                        <p className="text-xs font-medium">{personnel.find(p => p.id === artillery.crew.loader1)?.name || "Unnamed"}</p>
                                        <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === artillery.crew.loader1)?.rank} - {personnel.find(p => p.id === artillery.crew.loader1)?.roleType}</p>
                                      </div>
                                    )}
                                    <select
                                      value={artillery.crew.loader1 || ""}
                                      onChange={(e) => assignCrewMember(artillery.id, "loader1", e.target.value)}
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">Select Loader 1</option>
                                      {getAvailablePersonnelForRole("loader1", artillery.id).map((p) => (
                                        <option key={p.id} value={p.id}>
                                          {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  <div className="border border-border rounded-sm p-3 bg-card">
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Loader 2 *
                                    </label>
                                    {artillery.crew.loader2 && personnel.find(p => p.id === artillery.crew.loader2) && (
                                      <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                        <p className="text-xs font-mono text-accent">{personnel.find(p => p.id === artillery.crew.loader2)?.personnelId}</p>
                                        <p className="text-xs font-medium">{personnel.find(p => p.id === artillery.crew.loader2)?.name || "Unnamed"}</p>
                                        <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === artillery.crew.loader2)?.rank} - {personnel.find(p => p.id === artillery.crew.loader2)?.roleType}</p>
                                      </div>
                                    )}
                                    <select
                                      value={artillery.crew.loader2 || ""}
                                      onChange={(e) => assignCrewMember(artillery.id, "loader2", e.target.value)}
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">Select Loader 2</option>
                                      {getAvailablePersonnelForRole("loader2", artillery.id).map((p) => (
                                        <option key={p.id} value={p.id}>
                                          {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </>
                              )}

                              {/* Ammo Handler (D-30 only) */}
                              {artillery.crew.hasOwnProperty("ammoHandler") && !artillery.crew.hasOwnProperty("ammoHandler1") && (
                                <div className="border border-border rounded-sm p-3 bg-card">
                                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                    Ammo Handler *
                                  </label>
                                  {artillery.crew.ammoHandler && personnel.find(p => p.id === artillery.crew.ammoHandler) && (
                                    <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                      <p className="text-xs font-mono text-accent">{personnel.find(p => p.id === artillery.crew.ammoHandler)?.personnelId}</p>
                                      <p className="text-xs font-medium">{personnel.find(p => p.id === artillery.crew.ammoHandler)?.name || "Unnamed"}</p>
                                      <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === artillery.crew.ammoHandler)?.rank} - {personnel.find(p => p.id === artillery.crew.ammoHandler)?.roleType}</p>
                                    </div>
                                  )}
                                  <select
                                    value={artillery.crew.ammoHandler || ""}
                                    onChange={(e) => assignCrewMember(artillery.id, "ammoHandler", e.target.value)}
                                    className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                  >
                                    <option value="">Select Ammo Handler</option>
                                    {getAvailablePersonnelForRole("ammoHandler", artillery.id).map((p) => (
                                      <option key={p.id} value={p.id}>
                                        {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              )}

                              {/* Ammo Handler 1 & 2 (M198 only) */}
                              {artillery.crew.hasOwnProperty("ammoHandler1") && (
                                <>
                                  <div className="border border-border rounded-sm p-3 bg-card">
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Ammo Handler 1 *
                                    </label>
                                    {artillery.crew.ammoHandler1 && personnel.find(p => p.id === artillery.crew.ammoHandler1) && (
                                      <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                        <p className="text-xs font-mono text-accent">{personnel.find(p => p.id === artillery.crew.ammoHandler1)?.personnelId}</p>
                                        <p className="text-xs font-medium">{personnel.find(p => p.id === artillery.crew.ammoHandler1)?.name || "Unnamed"}</p>
                                        <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === artillery.crew.ammoHandler1)?.rank} - {personnel.find(p => p.id === artillery.crew.ammoHandler1)?.roleType}</p>
                                      </div>
                                    )}
                                    <select
                                      value={artillery.crew.ammoHandler1 || ""}
                                      onChange={(e) => assignCrewMember(artillery.id, "ammoHandler1", e.target.value)}
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">Select Ammo Handler 1</option>
                                      {getAvailablePersonnelForRole("ammoHandler1", artillery.id).map((p) => (
                                        <option key={p.id} value={p.id}>
                                          {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  <div className="border border-border rounded-sm p-3 bg-card">
                                    <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                      Ammo Handler 2 *
                                    </label>
                                    {artillery.crew.ammoHandler2 && personnel.find(p => p.id === artillery.crew.ammoHandler2) && (
                                      <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                        <p className="text-xs font-mono text-accent">{personnel.find(p => p.id === artillery.crew.ammoHandler2)?.personnelId}</p>
                                        <p className="text-xs font-medium">{personnel.find(p => p.id === artillery.crew.ammoHandler2)?.name || "Unnamed"}</p>
                                        <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === artillery.crew.ammoHandler2)?.rank} - {personnel.find(p => p.id === artillery.crew.ammoHandler2)?.roleType}</p>
                                      </div>
                                    )}
                                    <select
                                      value={artillery.crew.ammoHandler2 || ""}
                                      onChange={(e) => assignCrewMember(artillery.id, "ammoHandler2", e.target.value)}
                                      className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                    >
                                      <option value="">Select Ammo Handler 2</option>
                                      {getAvailablePersonnelForRole("ammoHandler2", artillery.id).map((p) => (
                                        <option key={p.id} value={p.id}>
                                          {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </>
                              )}

                              {/* Driver */}
                              <div className="border border-border rounded-sm p-3 bg-card">
                                <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                                  Driver *
                                </label>
                                {artillery.crew.driver && personnel.find(p => p.id === artillery.crew.driver) && (
                                  <div className="mb-2 p-2 bg-accent/20 border border-accent/50 rounded-sm">
                                    <p className="text-xs font-mono text-accent">{personnel.find(p => p.id === artillery.crew.driver)?.personnelId}</p>
                                    <p className="text-xs font-medium">{personnel.find(p => p.id === artillery.crew.driver)?.name || "Unnamed"}</p>
                                    <p className="text-xs text-muted-foreground">{personnel.find(p => p.id === artillery.crew.driver)?.rank} - {personnel.find(p => p.id === artillery.crew.driver)?.roleType}</p>
                                  </div>
                                )}
                                <select
                                  value={artillery.crew.driver || ""}
                                  onChange={(e) => assignCrewMember(artillery.id, "driver", e.target.value)}
                                  className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                                >
                                  <option value="">Select Driver</option>
                                  {getAvailablePersonnelForRole("driver", artillery.id).map((p) => (
                                    <option key={p.id} value={p.id}>
                                      {p.personnelId} - {p.name || "Unnamed"} ({p.rank}, {p.roleType})
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {/* Standby Crew Section */}
                      {getOnFootPersonnel().length > 0 && (
                        <div className="p-4 bg-muted/20 border-2 border-dashed border-border rounded">
                          <h4 className="text-sm uppercase tracking-wide mb-3 flex items-center gap-2">
                            <UserCheck className="w-4 h-4 text-muted-foreground" />
                            Unassigned Personnel
                          </h4>
                          <div className="space-y-2">
                            {getOnFootPersonnel().map((p) => (
                              <div
                                key={p.id}
                                className="p-2 bg-card border border-border rounded-sm flex justify-between items-center"
                              >
                                <div>
                                  <p className="text-xs font-mono text-accent">{p.personnelId}</p>
                                  <p className="text-xs">{p.name || "Unnamed"} - {p.rank} - {p.roleType}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STATUS SECTION */}
            <div className="mb-6 bg-card border-2 border-border rounded">
              <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
                <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
                  <div className="w-1 h-6 bg-accent"></div>
                  Team Status
                </h2>
              </div>
              <div className="p-6">
                <div>
                  <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                    Status
                  </label>
                  <select
                    value={teamStatus}
                    onChange={(e) =>
                      setTeamStatus(e.target.value as any)
                    }
                    className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Standby">Standby</option>
                    <option value="Maintenance">
                      Maintenance
                    </option>
                    <option value="Compromised">
                      Compromised
                    </option>
                  </select>

                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="p-3 bg-[#6B8E23]/20 border border-[#6B8E23] rounded-sm">
                      <p className="text-xs uppercase tracking-wide">
                        Active = Green
                      </p>
                    </div>
                    <div className="p-3 bg-[#4682B4]/20 border border-[#4682B4] rounded-sm">
                      <p className="text-xs uppercase tracking-wide">
                        Standby = Blue
                      </p>
                    </div>
                    <div className="p-3 bg-[#B8860B]/20 border border-[#B8860B] rounded-sm">
                      <p className="text-xs uppercase tracking-wide">
                        Maintenance = Yellow
                      </p>
                    </div>
                    <div className="p-3 bg-destructive/20 border border-destructive rounded-sm">
                      <p className="text-xs uppercase tracking-wide">
                        Compromised = Red
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* BOTTOM BUTTONS */}
        <div className="flex justify-end gap-4 pb-8">
          <button
            onClick={onBack}
            className="px-8 py-4 bg-muted text-foreground border-2 border-border rounded-sm hover:bg-muted/80 transition-colors uppercase tracking-wide"
          >
            Cancel
          </button>

          <button
            onClick={handleReset}
            className="px-8 py-4 bg-muted text-foreground border-2 border-border rounded-sm hover:bg-muted/80 transition-colors uppercase tracking-wide"
          >
            Reset
          </button>

          <button
            onClick={handleSave}
            className="px-8 py-4 bg-accent text-accent-foreground border-2 border-[#3D2817] rounded-sm hover:bg-accent/90 transition-all uppercase tracking-wide relative overflow-hidden group"
          >
            <span className="relative z-10 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Save Team
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
          </button>
        </div>
      </div>
    </div>
  );
}