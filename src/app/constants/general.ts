export const pakistanRanks = {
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

export const allRanks = [
  ...pakistanRanks.commissioned,
  ...pakistanRanks.jco,
  ...pakistanRanks.nco,
];

export const missions = [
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
