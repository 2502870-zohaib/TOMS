import { useState, useEffect } from 'react';
import { calculateArmoredTotalTanks, calculateArmoredTotalPersonnel } from '../logic/armored';
import { tankSpecs } from '../constants';
import { Personnel, VehicleConfig } from '../types/core';

interface UseArmoredGenerationProps {
  primaryBranch: string;
  secondaryBranch: string;
  leaderName: string;
  setPersonnel: (personnel: Personnel[]) => void;
  setTotalPersonnel: (total: number) => void;
  setVehicleConfigs: (configs: VehicleConfig[]) => void;
}

export function useArmoredGeneration({
  primaryBranch,
  secondaryBranch,
  leaderName,
  setPersonnel,
  setTotalPersonnel,
  setVehicleConfigs
}: UseArmoredGenerationProps) {
  const [squadronCount, setSquadronCount] = useState(0);
  const [troopCount, setTroopCount] = useState(1);
  const [tankType, setTankType] = useState("Al-Khalid");

  // Squadron-Troop dependency validation
  useEffect(() => {
    if (primaryBranch === "Armored" && secondaryBranch === "Armored Unit") {
      let maxTroops;
      if (squadronCount === 0) {
        maxTroops = 2;
      } else {
        maxTroops = squadronCount * 3;
      }

      if (troopCount > maxTroops) {
        setTroopCount(maxTroops);
      }

      if (troopCount < 1) {
        setTroopCount(1);
      }
    }
  }, [squadronCount, primaryBranch, secondaryBranch, troopCount]);

  const createArmoredTanks = (): VehicleConfig[] => {
    const totalTanks = calculateArmoredTotalTanks(troopCount, squadronCount);
    const newTankConfigs: VehicleConfig[] = [];
    const spec = tankSpecs[tankType];

    if (squadronCount === 0) {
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
              loader: spec?.crewCapacity === 4 ? "" : undefined,
              driver: "",
            },
            troopSlots: [],
          });
        }
      }
    } else {
      if (squadronCount >= 2) {
        newTankConfigs.push({
          id: `tank-regiment-${Date.now()}-${Math.random()}`,
          type: tankType,
          category: "Tank",
          name: `${tankType} - Regiment Command`,
          crew: {
            commander: "",
            gunner: "",
            loader: spec?.crewCapacity === 4 ? "" : undefined,
            driver: "",
          },
          troopSlots: [],
        });
      }

      const troopsPerSquadron = [];
      const maxTroopsPerSquadron = 3;
      let remainingTroops = troopCount;

      for (let sq = 0; sq < squadronCount; sq++) {
        const troopsInThisSquadron = Math.min(remainingTroops, maxTroopsPerSquadron);
        troopsPerSquadron.push(troopsInThisSquadron);
        remainingTroops -= troopsInThisSquadron;
      }

      let globalTroopNumber = 1;

      for (let sq = 0; sq < squadronCount; sq++) {
        const squadronNumber = sq + 1;
        const troopsInThisSquadron = troopsPerSquadron[sq];

        newTankConfigs.push({
          id: `tank-squadron-${sq}-${Date.now()}-${Math.random()}`,
          type: tankType,
          category: "Tank",
          name: `${tankType} - Squadron ${squadronNumber} Command`,
          crew: {
            commander: "",
            gunner: "",
            loader: spec?.crewCapacity === 4 ? "" : undefined,
            driver: "",
          },
          troopSlots: [],
        });

        for (let tr = 0; tr < troopsInThisSquadron; tr++) {
          const troopNumber = globalTroopNumber;

          for (let t = 0; t < 3; t++) {
            newTankConfigs.push({
              id: `tank-${Date.now()}-${Math.random()}-${sq}-${tr}-${t}`,
              type: tankType,
              category: "Tank",
              name: `${tankType} - Squadron ${squadronNumber} / Troop ${troopNumber} / Tank ${t + 1}`,
              crew: {
                commander: "",
                gunner: "",
                loader: spec?.crewCapacity === 4 ? "" : undefined,
                driver: "",
              },
              troopSlots: [],
            });
          }

          globalTroopNumber++;
        }
      }
    }

    return newTankConfigs;
  };

  const generateArmoredHierarchy = () => {
    if (secondaryBranch !== "Armored Unit") return;

    if (troopCount < 1) {
      alert("Error: Minimum 1 troop required.");
      return;
    }

    const maxTroops = squadronCount * 3;
    if (squadronCount > 0 && troopCount > maxTroops) {
      alert(`Error: With ${squadronCount} squadron(s), maximum ${maxTroops} troops allowed.`);
      return;
    }

    const totalPersonnelCount = calculateArmoredTotalPersonnel(troopCount, squadronCount, tankType);

    const newPersonnel: Personnel[] = [];
    let personnelIndex = 0;

    if (squadronCount === 0) {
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
    } else if (squadronCount === 1) {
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
    } else {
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

    while (personnelIndex < totalPersonnelCount) {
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

    const newTankConfigs = createArmoredTanks();

    // AUTO-ASSIGN P-001 (FIX-001 & FIX-004)
    if (newTankConfigs.length > 0 && newPersonnel.length > 0) {
      const commandTank = newTankConfigs[0];
      const commander = newPersonnel[0];

      commandTank.crew.commander = commander.id;
      commander.assignedTo = commandTank.id;
      commander.assignedRole = "commander";
    }

    setPersonnel(newPersonnel);
    setTotalPersonnel(totalPersonnelCount);
    setVehicleConfigs(newTankConfigs);
  };

  return {
    squadronCount, setSquadronCount,
    troopCount, setTroopCount,
    tankType, setTankType,
    generateArmoredHierarchy
  };
}
