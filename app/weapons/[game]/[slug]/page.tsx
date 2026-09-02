import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import {
  getWeapon,
  getTiers,
  calcTTKAtRange,
  getTTKCurvePoints,
} from "@/lib/weapons";
import { getWeapons } from "@/lib/weapons";
import type { Game } from "@/lib/types";
import { TIER_COLORS, GAME_HP } from "@/lib/types";
import TTKCurveChart from "@/components/TTKCurveChart";
import { ChevronRight } from "lucide-react";

export async function generateStaticParams() {
  const games: Game[] = ["bo7", "warzone"];
  const params = [];
  for (const game of games) {
    for (const w of getWeapons(game)) {
      params.push({ game, slug: w.id });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ game: string; slug: string }>;
}) {
  const { game, slug } = await params;
  const weapon = getWeapon(game as Game, slug);
  if (!weapon) return {};
  return {
    title: `${weapon.name} TTK & Stats — WZMeta.gg`,
    description: `${weapon.name} ${game === "bo7" ? "Black Ops 7" : "Warzone"} TTK, damage profile, and meta tier. ${weapon.suggestedUse}`,
  };
}

export default async function WeaponDetailPage({
  params,
}: {
  params: Promise<{ game: string; slug: string }>;
}) {
  const { game: gameRaw, slug } = await params;
  const game = gameRaw as Game;
  const weapon = getWeapon(game, slug);
  if (!weapon) notFound();

  const tierEntry = getTiers(game).find((t) => t.weaponId === slug);
  const hp = GAME_HP[game];

  const ranges = [10, 20, 30, 50, 70];
  const damageRows = weapon.damageRanges.map((dr) => ({
    label: dr.maxRange >= 999 ? `${weapon.damageRanges[weapon.damageRanges.indexOf(dr) - 1]?.maxRange ?? 0}m+` : `0–${dr.maxRange}m`,
    head: Math.round(weapon.baseDamage.head * dr.multiplier),
    chest: Math.round(weapon.baseDamage.chest * dr.multiplier),
    limb: Math.round(weapon.baseDamage.limb * dr.multiplier),
    multiplier: dr.multiplier,
  }));

  const gameLabel = game === "bo7" ? "Black Ops 7" : "Warzone";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <nav
        className="flex items-center gap-1 text-xs mb-6"
        style={{ color: "var(--text-muted)" }}
      >
        <Link href="/" className="hover:underline">Home</Link>
        <ChevronRight size={12} />
        <Link href={`/tier-list?game=${game}`} className="hover:underline">Tier List</Link>
        <ChevronRight size={12} />
        <span style={{ color: "var(--text)" }}>{weapon.name}</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className="text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider"
              style={{
                background: "var(--accent-dim)",
                color: "var(--accent)",
              }}
            >
              {weapon.class}
            </span>
            {tierEntry && (
              <span
                className="text-xs font-bold px-2 py-0.5 rounded"
                style={{
                  background: TIER_COLORS[tierEntry.tier] + "22",
                  color: TIER_COLORS[tierEntry.tier],
                }}
              >
                {tierEntry.tier}-Tier
              </span>
            )}
            <span
              className="text-xs px-2 py-0.5 rounded"
              style={{
                background: "var(--surface-2)",
                color: "var(--text-muted)",
              }}
            >
              {gameLabel}
            </span>
          </div>
          <h1 className="text-3xl font-black">{weapon.name}</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            {weapon.suggestedUse}
          </p>
        </div>
        <div
          className="rounded-xl p-4 text-center min-w-[120px]"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>
            Best TTK (10m)
          </p>
          <p className="text-3xl font-black" style={{ color: "var(--accent)" }}>
            {calcTTKAtRange(weapon, game, 10)}
            <span className="text-sm font-normal ml-0.5" style={{ color: "var(--text-muted)" }}>ms</span>
          </p>
        </div>
      </div>

      {weapon.metaNotes && (
        <div
          className="rounded-lg p-4 mb-6 text-sm leading-relaxed"
          style={{
            background: "var(--accent-dim)",
            borderLeft: "3px solid var(--accent)",
            color: "var(--text)",
          }}
        >
          {weapon.metaNotes}
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-3 mb-8">
        {[
          { label: "Fire Rate", value: `${weapon.fireRate} RPM` },
          { label: "ADS Time", value: `${weapon.adsTime}ms` },
          { label: "Magazine", value: `${weapon.magazineSize} rds` },
          { label: "Reload", value: `${weapon.reloadTime}s` },
          { label: "Move Speed", value: `${weapon.moveSpeed} m/s` },
          { label: "HP", value: `${hp} HP` },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="rounded-lg p-3"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="text-xs mb-0.5" style={{ color: "var(--text-muted)" }}>
              {label}
            </p>
            <p className="font-bold font-mono">{value}</p>
          </div>
        ))}
      </div>

      <section className="mb-8">
        <h2 className="font-bold text-lg mb-3">TTK by Range</h2>
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <Suspense>
            <TTKCurveChart weapon={weapon} game={game} />
          </Suspense>
          <div className="mt-4 flex flex-wrap gap-2">
            {ranges.map((r) => (
              <div
                key={r}
                className="flex items-center gap-2 text-xs px-3 py-1.5 rounded"
                style={{ background: "var(--surface-2)" }}
              >
                <span style={{ color: "var(--text-muted)" }}>{r}m</span>
                <span className="font-mono font-bold" style={{ color: "var(--accent)" }}>
                  {calcTTKAtRange(weapon, game, r)}ms
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="font-bold text-lg mb-3">Damage Profile</h2>
        <div
          className="rounded-xl overflow-hidden"
          style={{ border: "1px solid var(--border)" }}
        >
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "var(--surface-2)", borderBottom: "1px solid var(--border)" }}>
                <th className="text-left px-4 py-2.5 font-semibold">Range</th>
                <th className="text-right px-4 py-2.5 font-semibold">Head</th>
                <th className="text-right px-4 py-2.5 font-semibold">Chest</th>
                <th className="text-right px-4 py-2.5 font-semibold">Limb</th>
                <th className="text-right px-4 py-2.5 font-semibold" style={{ color: "var(--text-muted)" }}>Multiplier</th>
              </tr>
            </thead>
            <tbody>
              {damageRows.map((row, i) => (
                <tr
                  key={row.label}
                  style={{
                    background: i % 2 === 0 ? "var(--surface)" : "var(--surface-2)",
                    borderBottom: i < damageRows.length - 1 ? "1px solid var(--border)" : undefined,
                  }}
                >
                  <td className="px-4 py-2.5" style={{ color: "var(--text-muted)" }}>
                    {row.label}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono" style={{ color: "#22c55e" }}>
                    {row.head}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono">{row.chest}</td>
                  <td className="px-4 py-2.5 text-right font-mono" style={{ color: "var(--text-muted)" }}>
                    {row.limb}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs" style={{ color: "var(--text-muted)" }}>
                    ×{row.multiplier.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex gap-3">
        <Link
          href={`/weapons/${game === "bo7" ? "warzone" : "bo7"}/${slug}`}
          className="text-sm px-4 py-2 rounded-lg transition-colors hover:opacity-80"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            color: "var(--text-muted)",
          }}
        >
          View in {game === "bo7" ? "Warzone" : "BO7"} →
        </Link>
        <Link
          href={`/ttk?game=${game}&class=${weapon.class}`}
          className="text-sm px-4 py-2 rounded-lg transition-colors hover:opacity-80"
          style={{
            background: "var(--accent-dim)",
            border: "1px solid var(--accent)",
            color: "var(--accent)",
          }}
        >
          Compare {weapon.class}s →
        </Link>
      </div>
    </div>
  );
}
