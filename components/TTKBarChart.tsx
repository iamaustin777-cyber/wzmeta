"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import type { Weapon } from "@/lib/types";
import { calcTTKAtRange } from "@/lib/weapons";
import type { Game } from "@/lib/types";
import Link from "next/link";

interface Props {
  weapons: Weapon[];
  game: Game;
  range: number;
}

const TOP_COLOR = "#f97316";
const BAR_COLOR = "#3b4a5e";
const TOP_N = 3;

export default function TTKBarChart({ weapons, game, range }: Props) {
  const data = weapons
    .map((w) => ({
      id: w.id,
      name: w.name,
      class: w.class,
      ttk: calcTTKAtRange(w, game, range),
    }))
    .sort((a, b) => a.ttk - b.ttk);

  const CustomTooltip = ({
    active,
    payload,
  }: {
    active?: boolean;
    payload?: Array<{ payload: (typeof data)[0] }>;
  }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    const w = weapons.find((x) => x.id === d.id)!;
    return (
      <div
        className="rounded p-3 text-sm"
        style={{
          background: "#1e2530",
          border: "1px solid var(--border)",
          minWidth: 160,
        }}
      >
        <p className="font-bold mb-1" style={{ color: "var(--text)" }}>
          {d.name}
        </p>
        <p style={{ color: "#f97316" }}>TTK: {d.ttk}ms</p>
        <p style={{ color: "var(--text-muted)" }}>
          {Math.ceil(
            (game === "bo7" ? 150 : 300) /
              (w.baseDamage.chest *
                (w.damageRanges.find((r) => range <= r.maxRange)?.multiplier ??
                  w.damageRanges[w.damageRanges.length - 1].multiplier))
          )}{" "}
          shots · {w.fireRate} RPM
        </p>
      </div>
    );
  };

  return (
    <div className="w-full overflow-x-auto">
      <div style={{ minWidth: Math.max(data.length * 56, 320), height: 340 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 24, right: 16, left: 0, bottom: 32 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border)"
            />
            <XAxis
              dataKey="name"
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              angle={-35}
              textAnchor="end"
              interval={0}
            />
            <YAxis
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              tickFormatter={(v) => `${v}ms`}
              width={56}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "rgba(255,255,255,0.04)" }}
            />
            <Bar
              dataKey="ttk"
              maxBarSize={44}
              shape={(props: unknown) => {
                const p = props as { x: number; y: number; width: number; height: number; index: number };
                const isTop = p.index < TOP_N;
                const r = 4;
                return (
                  <rect
                    x={p.x}
                    y={p.y}
                    width={p.width}
                    height={p.height}
                    fill={isTop ? TOP_COLOR : BAR_COLOR}
                    opacity={isTop ? 1 : 0.7}
                    rx={r}
                    ry={r}
                  />
                );
              }}
            >
              <LabelList
                dataKey="ttk"
                position="top"
                formatter={(v: unknown) => `${v}`}
                style={{ fill: "var(--text-muted)", fontSize: 10 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {data.map((d, i) => (
          <Link
            key={d.id}
            href={`/weapons/${game}/${d.id}`}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-opacity hover:opacity-80"
            style={{
              background: i < TOP_N ? "var(--accent-dim)" : "var(--surface-2)",
              color: i < TOP_N ? "var(--accent)" : "var(--text-muted)",
              border: "1px solid",
              borderColor: i < TOP_N ? "var(--accent)" : "var(--border)",
            }}
          >
            {i < TOP_N && <span>#{i + 1}</span>}
            {d.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
