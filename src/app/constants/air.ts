export const airForceRanks = [
  "Pilot Officer",
  "Flying Officer",
  "Flight Lieutenant",
  "Squadron Leader",
  "Wing Commander",
  "Group Captain",
];

export const jetSpecs: any = {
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

export const jetFamilies: any = {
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

export const helicopterSpecs: any = {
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

export const helicopterFamilies: any = {
  "Attack Helicopters": ["Z-10ME", "Bell AH-1 Cobra"],
  "Transport Helicopters": ["Mi-17", "CH-47 Chinook", "Bell 412"],
  "Hybrid Helicopters": ["Mi-35M"],
};
