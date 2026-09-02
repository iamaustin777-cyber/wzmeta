"use client";

import Link from "next/link";
import type { Weapon, TierEntry, Tier, Game } from "@/lib/types";
import { TIER_COLORS } from "@/lib/types";

interface Props {
  weapons: Weapon[];
  tiers: TierEntry[];
  game: Game;
}

const TIER_ORDER: Tier[] = ["S", "A", "B", "C", "D"];

export default function TierListGrid({ weapons, tiers, game }: Props) {
  const weaponMap = Object.fromEntries(weapons.map((w) => [w.id, w]));

  const grouped = TIER_ORDER.reduce<Record<Tier, TierEntry[]>>((acc, t) => {
    acc[t] = tiers.filter((e) => e.tier === t);
    return acc;
  }, {} as Record<Tier, TierEntry[]>);

  return (
    <div className="flex flex-col gap-2">
      {TIER_ORDER.map((tier) => {
        const entries = grouped[tier];
        if (!entries.length) return null;
        const color = TIER_COLORS[tier];
        return (
          <div
            key={tier}
            className="flex gap-0 rounded overflow-hidden"
            style={{ border: "1px solid var(--border)" }}
          >
            <div
              className="flex items-center justify-center font-black text-xl w-12 shrink-0"
              style={{ background: color + "22", color }}
            >
              {tier}
            </div>
            <div
              className="flex flex-wrap gap-2 p-3 flex-1"
              style={{ background: "var(--surface)" }}
            >
              {entries.map((entry) => {
                const w = weaponMap[entry.weaponId];
                if (!w) return null;
                return (
                  <Link
                    key={entry.weaponId}
                    href={`/weapons/${game}/${entry.weaponId}`}
                    title={entry.reason}
                    className="group relative flex flex-col items-center gap-1 rounded px-3 py-2 transition-all cursor-pointer"
                    style={{
                      background: "var(--surface-2)",
                      border: "1px solid var(--border)",
                      minWidth: 80,
                    }}
                  >
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                      style={{ background: color + "22", color }}
                    >
                      {w.class}
                    </span>
                    <span
                      className="text-xs font-semibold text-center leading-tight"
                      style={{ color: "var(--text)" }}
                    >
                      {w.name}
                    </span>
                    <div
                      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-52 rounded p-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 text-left"
                      style={{
                        background: "#1e2530",
                        border: "1px solid var(--border)",
                        color: "var(--text-muted)",
                      }}
                    >
                      {entry.reason}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
