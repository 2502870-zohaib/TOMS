import { tankSpecs } from "../constants";

export const calculateArmoredTotalTanks = (troopCount: number, squadronCount: number): number => {
  let tanks = troopCount * 3;
  if (squadronCount === 0) return tanks;
  if (squadronCount === 1) return tanks + 1;
  return tanks + squadronCount + 1;
};

export const calculateArmoredTotalPersonnel = (
  troopCount: number, 
  squadronCount: number, 
  tankType: string
): number => {
  const totalTanks = calculateArmoredTotalTanks(troopCount, squadronCount);
  const spec = tankSpecs[tankType];
  if (!spec) return totalTanks * 3;

  return totalTanks * spec.crewCapacity;
};

export const getMaxTroopsForSquadrons = (squadronCount: number): number => {
  if (squadronCount === 0) return 2;
  return squadronCount * 3;
};
