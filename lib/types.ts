export type WeaponClass = "AR" | "SMG" | "LMG" | "Sniper" | "Marksman" | "Shotgun" | "Pistol";
export type Tier = "S" | "A" | "B" | "C" | "D";
export type Game = "bo7" | "warzone";

export interface DamageRange {
  maxRange: number;
  multiplier: number;
}

export interface Weapon {
  id: string;
  name: string;
  class: WeaponClass;
  fireRate: number;
  baseDamage: {
    head: number;
    chest: number;
    limb: number;
  };
  damageRanges: DamageRange[];
  magazineSize: number;
  reloadTime: number;
  adsTime: number;
  moveSpeed: number;
  metaNotes: string;
  suggestedUse: string;
}

export interface TierEntry {
  weaponId: string;
  tier: Tier;
  reason: string;
}

export const GAME_HP: Record<Game, number> = {
  bo7: 150,
  warzone: 300,
};

export const GAME_LABEL: Record<Game, string> = {
  bo7: "Black Ops 7",
  warzone: "Warzone",
};

export const WEAPON_CLASSES: WeaponClass[] = [
  "AR", "SMG", "LMG", "Sniper", "Marksman",
];

export const TIER_COLORS: Record<Tier, string> = {
  S: "#ffd700",
  A: "#22c55e",
  B: "#3b82f6",
  C: "#a855f7",
  D: "#6b7280",
};
