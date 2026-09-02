"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { getWeapons, getTiers } from "@/lib/weapons";
import { WEAPON_CLASSES } from "@/lib/types";
import type { Game, WeaponClass } from "@/lib/types";
import TierListGrid from "@/components/TierListGrid";
import meta from "@/data/meta.json";

export default function TierListClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const game = (searchParams.get("game") ?? "bo7") as Game;
  const cls = searchParams.get("class") as WeaponClass | null;

  function update(key: string, value: string | null) {
    const p = new URLSearchParams(searchParams.toString());
    if (value === null) p.delete(key);
    else p.set(key, value);
    router.replace(`/tier-list?${p.toString()}`);
  }

  const allWeapons = getWeapons(game);
  const allTiers = getTiers(game);

  const filteredWeapons = cls
    ? allWeapons.filter((w) => w.class === cls)
    : allWeapons;
  const filteredTiers = cls
    ? allTiers.filter((t) =>
        filteredWeapons.some((w) => w.id === t.weaponId)
      )
    : allTiers;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-black mb-1">Meta Tier List</h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          {game === "bo7" ? "Black Ops 7" : "Warzone"} · {meta.season} ·
          Updated {meta.lastUpdated} · Hover a weapon for reasoning
        </p>
      </div>

      <div className="flex flex-wrap gap-1 mb-6">
        <button
          onClick={() => update("class", null)}
          className="px-3 py-1 rounded text-xs font-semibold transition-colors"
          style={{
            background: !cls ? "var(--accent)" : "var(--surface)",
            color: !cls ? "#fff" : "var(--text-muted)",
            border: "1px solid",
            borderColor: !cls ? "var(--accent)" : "var(--border)",
          }}
        >
          All
        </button>
        {WEAPON_CLASSES.map((c) => (
          <button
            key={c}
            onClick={() => update("class", cls === c ? null : c)}
            className="px-3 py-1 rounded text-xs font-semibold transition-colors"
            style={{
              background: cls === c ? "var(--accent)" : "var(--surface)",
              color: cls === c ? "#fff" : "var(--text-muted)",
              border: "1px solid",
              borderColor: cls === c ? "var(--accent)" : "var(--border)",
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <TierListGrid weapons={filteredWeapons} tiers={filteredTiers} game={game} />

      <p className="mt-6 text-xs" style={{ color: "var(--text-muted)" }}>
        Tier rankings reflect current {meta.season} meta. TTK, recoil, and
        practical performance are all considered. Click any weapon for full
        stat breakdown.
      </p>
    </div>
  );
}
