import type { Weapon, TierEntry, Game, WeaponClass } from "./types";
import { GAME_HP } from "./types";
import bo7Weapons from "@/data/bo7/weapons.json";
import bo7Tiers from "@/data/bo7/tiers.json";
import wzWeapons from "@/data/warzone/weapons.json";
import wzTiers from "@/data/warzone/tiers.json";

export function getWeapons(game: Game): Weapon[] {
  return (game === "bo7" ? bo7Weapons : wzWeapons) as Weapon[];
}

export function getTiers(game: Game): TierEntry[] {
  return (game === "bo7" ? bo7Tiers : wzTiers) as TierEntry[];
}

export function getWeapon(game: Game, slug: string): Weapon | undefined {
  return getWeapons(game).find((w) => w.id === slug);
}

export function getWeaponsByClass(game: Game, cls: WeaponClass): Weapon[] {
  return getWeapons(game).filter((w) => w.class === cls);
}

export function calcTTK(
  hp: number,
  damage: number,
  fireRateRPM: number
): number {
  if (damage <= 0) return Infinity;
  const shots = Math.ceil(hp / damage);
  if (shots <= 1) return 0;
  return Math.round(((shots - 1) / (fireRateRPM / 60)) * 1000);
}

export function calcTTKAtRange(
  weapon: Weapon,
  game: Game,
  range: number,
  hitZone: "head" | "chest" | "limb" = "chest"
): number {
  const hp = GAME_HP[game];
  const rangeEntry =
    weapon.damageRanges.find((r) => range <= r.maxRange) ??
    weapon.damageRanges[weapon.damageRanges.length - 1];
  const effectiveDamage = weapon.baseDamage[hitZone] * rangeEntry.multiplier;
  return calcTTK(hp, effectiveDamage, weapon.fireRate);
}

export function getTTKCurvePoints(
  weapon: Weapon,
  game: Game,
  hitZone: "head" | "chest" | "limb" = "chest"
) {
  const ranges = [5, 10, 15, 20, 25, 30, 40, 50, 65, 80];
  return ranges.map((range) => ({
    range,
    ttk: calcTTKAtRange(weapon, game, range, hitZone),
  }));
}

export function getWeaponWithTier(game: Game, weaponId: string) {
  const weapon = getWeapon(game, weaponId);
  const tierEntry = getTiers(game).find((t) => t.weaponId === weaponId);
  return weapon && tierEntry ? { weapon, tierEntry } : null;
}
