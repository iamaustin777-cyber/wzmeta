import meta from "@/data/meta.json";

export const metadata = {
  title: "About — WZMeta.gg",
  description: "How TTK is calculated and where WZMeta.gg weapon data comes from.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-black mb-2">About WZMeta.gg</h1>
      <p className="mb-8" style={{ color: "var(--text-muted)" }}>
        Current data: {meta.season} · {meta.patch} · Updated {meta.lastUpdated}
      </p>

      <section className="mb-8">
        <h2 className="text-lg font-bold mb-3" style={{ color: "var(--accent)" }}>
          What is TTK?
        </h2>
        <p className="text-sm leading-relaxed mb-3" style={{ color: "var(--text-muted)" }}>
          <strong style={{ color: "var(--text)" }}>Time-to-Kill (TTK)</strong> is
          the minimum time in milliseconds required to eliminate an enemy,
          assuming every bullet hits. It is the most important raw metric for
          evaluating a weapon's offensive power.
        </p>
        <div
          className="rounded-lg p-4 font-mono text-sm mb-3"
          style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
        >
          <p style={{ color: "var(--accent)" }}>TTK formula:</p>
          <p className="mt-2" style={{ color: "var(--text)" }}>
            shots_to_kill = ceil(HP ÷ damage_per_bullet)
          </p>
          <p style={{ color: "var(--text)" }}>
            TTK (ms) = (shots_to_kill − 1) ÷ (fire_rate ÷ 60) × 1000
          </p>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
          The formula subtracts 1 from shots because the first bullet is fired
          instantly — you only wait between subsequent shots. TTK at the game's
          base HP (150 for BO7, 300 for Warzone with 3 plates) is used for
          chart comparisons.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-bold mb-3" style={{ color: "var(--accent)" }}>
          Data Sources
        </h2>
        <ul
          className="text-sm leading-relaxed space-y-2"
          style={{ color: "var(--text-muted)" }}
        >
          <li>
            <strong style={{ color: "var(--text)" }}>Official patch notes:</strong>{" "}
            Activision publishes damage values and fire rate changes in every
            balance update. These are the primary source for all stats.
          </li>
          <li>
            <strong style={{ color: "var(--text)" }}>Community verification:</strong>{" "}
            Stats are cross-checked against frame-by-frame community testing
            (channels like TheXclusiveAce and JGOD).
          </li>
          <li>
            <strong style={{ color: "var(--text)" }}>Manual curation:</strong>{" "}
            All data is hand-curated — no scraping. This keeps accuracy high
            and avoids reproducing another site's database.
          </li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-bold mb-3" style={{ color: "var(--accent)" }}>
          HP Reference
        </h2>
        <table className="w-full text-sm" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              <th className="text-left py-2 font-semibold">Mode</th>
              <th className="text-left py-2 font-semibold">HP</th>
            </tr>
          </thead>
          <tbody style={{ color: "var(--text-muted)" }}>
            {[
              ["BO7 Multiplayer", "150"],
              ["Warzone (no plates)", "100"],
              ["Warzone (1 plate)", "150"],
              ["Warzone (2 plates)", "200"],
              ["Warzone (3 plates / full)", "300"],
            ].map(([mode, hp]) => (
              <tr
                key={mode}
                style={{ borderBottom: "1px solid var(--border)" }}
              >
                <td className="py-2">{mode}</td>
                <td className="py-2 font-mono" style={{ color: "var(--text)" }}>
                  {hp} HP
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="text-lg font-bold mb-3" style={{ color: "var(--accent)" }}>
          Limitations
        </h2>
        <ul
          className="text-sm leading-relaxed space-y-2"
          style={{ color: "var(--text-muted)" }}
        >
          <li>TTK assumes 100% hit accuracy — real-world TTK will be higher.</li>
          <li>Attachment effects on damage are not yet modelled in V1.</li>
          <li>Movement, recoil, and handling are qualitative only.</li>
          <li>
            Warzone TTK uses 3-plate (300 HP) as the baseline — less-plated
            opponents die faster.
          </li>
        </ul>
      </section>
    </div>
  );
}
