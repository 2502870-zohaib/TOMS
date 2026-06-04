import { artillerySpecs } from "../constants";

export const calculateMaxAllowedGuns = (batteries: number) => batteries === 0 ? 2 : batteries * 3;

export const calculateRequiresCommandGun = (batteries: number) => batteries >= 2;

export const distributeGunsToBatteries = (batteries: number, totalSelectedGuns: number) => {
  if (batteries === 0) return [];
  const distribution = new Array(batteries).fill(0);
  for (let i = 0; i < totalSelectedGuns; i++) {
      distribution[i % batteries] += 1;
  }
  return distribution;
};

export const calculateStructuredArtilleryTotalPersonnel = (
  selectedGunCount: number,
  batteryCount: number,
  structuredArtilleryType: string
): number => {
  const totalGuns = selectedGunCount + (calculateRequiresCommandGun(batteryCount) ? 1 : 0);
  const spec = artillerySpecs[structuredArtilleryType];
  if (!spec) return totalGuns * 4;

  let membersPerGun = 0;
  if (spec.category === "Self-Propelled Artillery" || spec.category === "Rocket Artillery") {
    membersPerGun = spec.category === "Rocket Artillery" ? 3 : 4;
  } else if (structuredArtilleryType === "M198 Howitzer") {
    membersPerGun = 8;
  } else if (structuredArtilleryType === "D-30 Howitzer") {
    membersPerGun = 6;
  }
  return totalGuns * membersPerGun;
};
