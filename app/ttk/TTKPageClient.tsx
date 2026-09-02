"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { getWeaponsByClass, getWeapons } from "@/lib/weapons";
import { WEAPON_CLASSES } from "@/lib/types";
import type { Game, WeaponClass } from "@/lib/types";
import TTKBarChart from "@/components/TTKBarChart";
import TTKComparisonCurve from "@/components/TTKComparisonCurve";
import meta from "@/data/meta.json";

const RANGES = [10, 20, 30, 50, 70] as const;

export default function TTKPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const game = (searchParams.get("game") ?? "bo7") as Game;
  const cls = (searchParams.get("class") ?? "AR") as WeaponClass;
  const range = Number(searchParams.get("range") ?? "10");

  function update(key: string, value: string) {
    const p = new URLSearchParams(searchParams.toString());
    p.set(key, value);
    router.replace(`/ttk?${p.toString()}`);
  }

  const allWeapons = getWeapons(game);
  const weapons =
    cls === ("All" as WeaponClass) ? allWeapons : getWeaponsByClass(game, cls);

  const gameLabel = game === "bo7" ? "Black Ops 7 (150 HP)" : "Warzone (300 HP, 3 plates)";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-black mb-1">TTK Comparison</h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          {gameLabel} · {meta.season} · Chest shots assumed
        </p>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <div>
          <p
            className="text-xs uppercase tracking-wider mb-1.5 font-semibold"
            style={{ color: "var(--text-muted)" }}
          >
            Weapon Class
          </p>
          <div className="flex flex-wrap gap-1">
            {WEAPON_CLASSES.map((c) => (
              <button
                key={c}
                onClick={() => update("class", c)}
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
        </div>
      </div>

      {weapons.length === 0 ? (
        <div
          className="rounded-xl p-12 text-center"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <p style={{ color: "var(--text-muted)" }}>No weapons in this class yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <section
            className="rounded-xl p-5"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
            }}
          >
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <h2 className="font-bold">TTK at Range — Bar Chart</h2>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                  Fastest to slowest at a specific distance
                </p>
              </div>
              <div className="flex items-center gap-1">
                <span
                  className="text-xs mr-1.5 font-semibold"
                  style={{ color: "var(--text-muted)" }}
                >
                  Range:
                </span>
                {RANGES.map((r) => (
                  <button
                    key={r}
                    onClick={() => update("range", String(r))}
                    className="px-2.5 py-1 rounded text-xs font-semibold transition-colors"
                    style={{
                      background:
                        range === r ? "var(--accent)" : "var(--surface-2)",
                      color: range === r ? "#fff" : "var(--text-muted)",
                      border: "1px solid",
                      borderColor:
                        range === r ? "var(--accent)" : "var(--border)",
                    }}
                  >
                    {r}m
                  </button>
                ))}
              </div>
            </div>
            <TTKBarChart weapons={weapons} game={game} range={range} />
          </section>

          <section
            className="rounded-xl p-5"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
            }}
          >
            <div className="mb-4">
              <h2 className="font-bold">TTK Across Range — Comparison Curve</h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                How each weapon's TTK degrades with distance · Click a weapon to
                toggle · ↗ to open detail page
              </p>
            </div>
            <TTKComparisonCurve weapons={weapons} game={game} />
          </section>
        </div>
      )}

      <p className="mt-4 text-xs" style={{ color: "var(--text-muted)" }}>
        TTK = ((shots to kill − 1) ÷ fire rate per second) × 1000ms. Assumes
        all shots connect to chest. Stats are based on Season 3 patch notes —
        verify against in-game values before tournament play.
      </p>
    </div>
  );
}
