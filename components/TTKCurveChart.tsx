"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { Weapon, Game } from "@/lib/types";
import { getTTKCurvePoints } from "@/lib/weapons";

interface Props {
  weapon: Weapon;
  game: Game;
}

export default function TTKCurveChart({ weapon, game }: Props) {
  const chest = getTTKCurvePoints(weapon, game, "chest");
  const head = getTTKCurvePoints(weapon, game, "head");

  const data = chest.map((c, i) => ({
    range: c.range,
    chest: c.ttk,
    head: head[i].ttk,
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis
          dataKey="range"
          tick={{ fill: "var(--text-muted)", fontSize: 11 }}
          tickFormatter={(v) => `${v}m`}
        />
        <YAxis
          tick={{ fill: "var(--text-muted)", fontSize: 11 }}
          tickFormatter={(v) => `${v}ms`}
          width={56}
        />
        <Tooltip
          contentStyle={{
            background: "#1e2530",
            border: "1px solid var(--border)",
            borderRadius: 6,
            fontSize: 12,
          }}
          labelFormatter={(v) => `${v}m`}
          formatter={(v: unknown, name: unknown) => [`${v}ms`, name === "chest" ? "Chest" : "Head"] as [string, string]}
        />
        <Legend
          formatter={(value) => (value === "chest" ? "Chest" : "Head")}
          wrapperStyle={{ fontSize: 12, color: "var(--text-muted)" }}
        />
        <Line
          type="monotone"
          dataKey="chest"
          stroke="#f97316"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
        <Line
          type="monotone"
          dataKey="head"
          stroke="#22c55e"
          strokeWidth={2}
          dot={false}
          strokeDasharray="4 4"
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
