import Link from "next/link";
import { ArrowRight, Zap, BarChart2, Shield } from "lucide-react";
import { getWeapons, getTiers, calcTTKAtRange } from "@/lib/weapons";
import { TIER_COLORS } from "@/lib/types";
import meta from "@/data/meta.json";

export default function Home() {
  const bo7Weapons = getWeapons("bo7");
  const bo7Tiers = getTiers("bo7");

  const top5 = bo7Weapons
    .map((w) => ({
      ...w,
      ttk: calcTTKAtRange(w, "bo7", 10),
    }))
    .sort((a, b) => a.ttk - b.ttk)
    .slice(0, 5);

  const sTier = bo7Tiers
    .filter((t) => t.tier === "S")
    .map((t) => ({
      entry: t,
      weapon: bo7Weapons.find((w) => w.id === t.weaponId),
    }))
    .filter((x) => x.weapon);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <section className="mb-14 text-center max-w-2xl mx-auto">
        <p
          className="text-xs font-semibold uppercase tracking-widest mb-3"
          style={{ color: "var(--accent)" }}
        >
          {meta.season} · {meta.patch} · Updated {meta.lastUpdated}
        </p>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
          Know your TTK.{" "}
          <span style={{ color: "var(--accent)" }}>Win your fights.</span>
        </h1>
        <p className="text-lg mb-8" style={{ color: "var(--text-muted)" }}>
          Real weapon stats for Black Ops 7 and Warzone — TTK charts, meta tier
          lists, and per-gun breakdowns. No paywalls. Updated every patch.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link
            href="/ttk?game=bo7"
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ background: "var(--accent)", color: "#fff" }}
          >
            <BarChart2 size={16} /> TTK Chart
          </Link>
          <Link
            href="/tier-list?game=bo7"
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-opacity hover:opacity-90"
            style={{
              background: "var(--surface)",
              color: "var(--text)",
              border: "1px solid var(--border)",
            }}
          >
            <Shield size={16} /> Tier List
          </Link>
        </div>
      </section>

      <div className="grid md:grid-cols-3 gap-4 mb-12">
        {[
          {
            icon: <Zap size={18} />,
            title: "Numbers first",
            body: "TTK values are on the chart — no clicking through menus to find a number.",
          },
          {
            icon: <BarChart2 size={18} />,
            title: "Range-aware",
            body: "See TTK at 10m, 30m, 60m+ so you can pick the right gun for your playstyle.",
          },
          {
            icon: <Shield size={18} />,
            title: "Patch-tracked",
            body: "Data verified against every Season 3 balance change. Last update: " + meta.lastUpdated,
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-xl p-5"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
            }}
          >
            <span style={{ color: "var(--accent)" }}>{card.icon}</span>
            <h3 className="font-bold mt-2 mb-1">{card.title}</h3>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              {card.body}
            </p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-lg">Fastest BO7 TTK at 10m</h2>
            <Link
              href="/ttk?game=bo7"
              className="flex items-center gap-1 text-sm hover:underline"
              style={{ color: "var(--accent)" }}
            >
              Full chart <ArrowRight size={14} />
            </Link>
          </div>
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: "1px solid var(--border)" }}
          >
            {top5.map((w, i) => (
              <Link
                key={w.id}
                href={`/weapons/bo7/${w.id}`}
                className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-white/5"
                style={{
                  borderBottom:
                    i < 4 ? "1px solid var(--border)" : undefined,
                  background: i === 0 ? "var(--accent-dim)" : "var(--surface)",
                }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="text-sm font-bold w-5 text-center"
                    style={{ color: i === 0 ? "var(--accent)" : "var(--text-muted)" }}
                  >
                    #{i + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-sm">{w.name}</p>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {w.class} · {w.fireRate} RPM
                    </p>
                  </div>
                </div>
                <span
                  className="font-mono font-bold text-sm"
                  style={{ color: i === 0 ? "var(--accent)" : "var(--text)" }}
                >
                  {w.ttk}ms
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-lg">S-Tier BO7 Weapons</h2>
            <Link
              href="/tier-list?game=bo7"
              className="flex items-center gap-1 text-sm hover:underline"
              style={{ color: "var(--accent)" }}
            >
              Full tier list <ArrowRight size={14} />
            </Link>
          </div>
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: "1px solid var(--border)" }}
          >
            {sTier.map(({ entry, weapon }, i) => (
              <Link
                key={entry.weaponId}
                href={`/weapons/bo7/${entry.weaponId}`}
                className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-white/5"
                style={{
                  borderBottom:
                    i < sTier.length - 1 ? "1px solid var(--border)" : undefined,
                  background: "var(--surface)",
                }}
              >
                <span
                  className="text-xs font-black px-2 py-0.5 rounded mt-0.5 shrink-0"
                  style={{
                    background: TIER_COLORS["S"] + "22",
                    color: TIER_COLORS["S"],
                  }}
                >
                  {weapon!.class}
                </span>
                <div>
                  <p className="font-semibold text-sm">{weapon!.name}</p>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {entry.reason}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
