import { useState, useEffect } from 'react';
import { 
  calculateMaxAllowedGuns, 
  distributeGunsToBatteries, 
  calculateStructuredArtilleryTotalPersonnel 
} from '../logic/artillery';
import { artillerySpecs } from '../constants';
import { Personnel, VehicleConfig } from '../types/core';

interface UseArtilleryGenerationProps {
  primaryBranch: string;
  leaderName: string;
  setPersonnel: React.Dispatch<React.SetStateAction<Personnel[]>>;
  setTotalPersonnel: React.Dispatch<React.SetStateAction<number>>;
  setVehicleConfigs: React.Dispatch<React.SetStateAction<VehicleConfig[]>>;
}

export function useArtilleryGeneration({
  primaryBranch,
  leaderName,
  setPersonnel,
  setTotalPersonnel,
  setVehicleConfigs
}: UseArtilleryGenerationProps) {
  const [isStructuredArtilleryMode, setIsStructuredArtilleryMode] = useState(false);
  const [batteryCount, setBatteryCount] = useState(0);
  const [selectedGunCount, setSelectedGunCount] = useState(1);
  const [structuredArtilleryType, setStructuredArtilleryType] = useState("M109A5");

  useEffect(() => {
    if (isStructuredArtilleryMode) {
      const maxGuns = calculateMaxAllowedGuns(batteryCount);
      if (selectedGunCount > maxGuns) {
        setSelectedGunCount(maxGuns > 0 ? maxGuns : 1);
      }
    }
  }, [batteryCount, isStructuredArtilleryMode, selectedGunCount]);

  const generateStructuredArtilleryHierarchy = () => {
    if (primaryBranch !== "Artillery") return;

    if (selectedGunCount < 1) {
      alert("Error: Minimum 1 gun required.");
      return;
    }

    const maxGuns = calculateMaxAllowedGuns(batteryCount);
    if (selectedGunCount > maxGuns) {
      alert(`Error: With ${batteryCount} battery(s), maximum ${maxGuns} guns allowed.`);
      return;
    }

    const newPersonnel: Personnel[] = [];
    let personnelIndex = 0;
    
    if (batteryCount >= 2) {
      newPersonnel.push({
        id: `person-${Date.now()}-${Math.random()}-${personnelIndex}`,
        personnelId: "P-001",
        name: leaderName || "",
        rank: "Lieutenant Colonel",
        roleType: "Commander",
        specialization: "",
        status: "Active",
        assignedTo: "on-foot",
        specialRole: "Regiment Commander"
      });
      personnelIndex++;
    }

    for (let i = 0; i < batteryCount; i++) {
      newPersonnel.push({
        id: `person-${Date.now()}-${Math.random()}-${personnelIndex}`,
        personnelId: batteryCount >= 2 ? `P-${String(personnelIndex + 1).padStart(3, "0")}` : (i === 0 ? "P-001" : `P-${String(personnelIndex + 1).padStart(3, "0")}`),
        name: (batteryCount < 2 && i === 0) ? (leaderName || "") : "",
        rank: "Major",
        roleType: "Commander",
        specialization: "",
        status: "Active",
        assignedTo: "on-foot",
        specialRole: `Battery ${i + 1} Commander`
      });
      personnelIndex++;
    }

    for (let i = 0; i < selectedGunCount; i++) {
      const isGun1Captain = (batteryCount === 0 && i === 0);
      newPersonnel.push({
        id: `person-${Date.now()}-${Math.random()}-${personnelIndex}`,
        personnelId: isGun1Captain ? "P-001" : `P-${String(personnelIndex + 1).padStart(3, "0")}`,
        name: isGun1Captain ? (leaderName || "") : "",
        rank: isGun1Captain ? "Captain" : "Subedar",
        roleType: (structuredArtilleryType === "M198 Howitzer" || structuredArtilleryType === "D-30 Howitzer") ? "Section Commander" : "Commander",
        specialization: "",
        status: "Active",
        assignedTo: "on-foot",
        specialRole: `Gun ${i + 1} Commander`
      });
      personnelIndex++;
    }

    const totalPersonnelCount = calculateStructuredArtilleryTotalPersonnel(selectedGunCount, batteryCount, structuredArtilleryType);
    const spec = artillerySpecs[structuredArtilleryType];
    
    let crewRoles = ["Gunner", "Loader", "Driver"];
    if (structuredArtilleryType === "M198 Howitzer") {
      crewRoles = ["Gunner", "Assistant Gunner", "Loader", "Loader", "Ammo Handler", "Ammo Handler", "Driver"];
    } else if (structuredArtilleryType === "D-30 Howitzer") {
      crewRoles = ["Gunner", "Assistant Gunner", "Loader", "Ammo Handler", "Driver"];
    } else if (spec?.category === "Rocket Artillery") {
      crewRoles = ["Gunner", "Driver"];
    }

    while (personnelIndex < totalPersonnelCount) {
      const role = crewRoles[(personnelIndex - newPersonnel.filter(p => p.specialRole).length) % crewRoles.length];
      newPersonnel.push({
        id: `person-${Date.now()}-${Math.random()}-${personnelIndex}`,
        personnelId: `P-${String(personnelIndex + 1).padStart(3, "0")}`,
        name: "",
        rank: (role === "Gunner" || role === "Assistant Gunner") ? "Havildar" : "Naik",
        roleType: role,
        specialization: "",
        status: "Active",
        assignedTo: "on-foot"
      });
      personnelIndex++;
    }

    setPersonnel(newPersonnel);
    setTotalPersonnel(totalPersonnelCount);

    const newConfigs: VehicleConfig[] = [];
    const createGunConfig = (nameLabel: string, typeString: string): VehicleConfig => {
      const gunSpec = artillerySpecs[typeString];
      const newArtillery: VehicleConfig = {
        id: `artillery-${Date.now()}-${Math.random()}`,
        type: typeString,
        category: gunSpec?.category || '',
        name: nameLabel,
        crew: {},
        troopSlots: [],
      };
      
      if (gunSpec?.category === "Self-Propelled Artillery") {
        newArtillery.crew = { commander: "", gunner: "", loader: "", driver: "" };
      } else if (typeString === "M198 Howitzer") {
        newArtillery.crew = { sectionCommander: "", gunner: "", assistantGunner: "", loader1: "", loader2: "", ammoHandler1: "", ammoHandler2: "", driver: "" };
      } else if (typeString === "D-30 Howitzer") {
        newArtillery.crew = { sectionCommander: "", gunner: "", assistantGunner: "", loader: "", ammoHandler: "", driver: "" };
      } else if (gunSpec?.category === "Rocket Artillery") {
        newArtillery.crew = { commander: "", gunner: "", driver: "" };
      }
      return newArtillery;
    };

    if (batteryCount >= 2) {
      newConfigs.push(createGunConfig(`${structuredArtilleryType} - Regiment Command`, structuredArtilleryType));
    }

    if (batteryCount === 0) {
      for (let i = 0; i < selectedGunCount; i++) {
        newConfigs.push(createGunConfig(`${structuredArtilleryType} - Standalone Gun ${i + 1}`, structuredArtilleryType));
      }
    } else {
      const gunsPerBattery = distributeGunsToBatteries(batteryCount, selectedGunCount);
      let globalGunIndex = 1;

      for (let b = 0; b < batteryCount; b++) {
        const numGuns = gunsPerBattery[b];
        for (let g = 0; g < numGuns; g++) {
          newConfigs.push(createGunConfig(`${structuredArtilleryType} - Battery ${b + 1} / Gun ${g + 1}`, structuredArtilleryType));
          globalGunIndex++;
        }
      }
    }

    setVehicleConfigs(newConfigs);
    
    // Auto-assign P-001 initially
    if (newConfigs.length > 0 && newPersonnel[0]) {
      const commanderRole = newConfigs[0].crew.hasOwnProperty("sectionCommander") ? "sectionCommander" : "commander";
      const teamLeader = newPersonnel[0];
      const configIdx = 0;
      setVehicleConfigs(configs =>
        configs.map((c, idx) => idx === configIdx ? { ...c, crew: { ...c.crew, [commanderRole]: teamLeader.id } } : c)
      );
      setPersonnel(prev =>
        prev.map((p, idx) => idx === 0 ? { ...p, assignedTo: newConfigs[configIdx].id, assignedRole: commanderRole } : p)
      );
    }
  };

  return {
    isStructuredArtilleryMode, setIsStructuredArtilleryMode,
    batteryCount, setBatteryCount,
    selectedGunCount, setSelectedGunCount,
    structuredArtilleryType, setStructuredArtilleryType,
    generateStructuredArtilleryHierarchy
  };
}
