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
  ReferenceLine,
} from "recharts";
import { useState } from "react";
import Link from "next/link";
import type { Weapon, Game } from "@/lib/types";
import { calcTTKAtRange } from "@/lib/weapons";

interface Props {
  weapons: Weapon[];
  game: Game;
}

const LINE_COLORS = [
  "#f97316", "#22c55e", "#3b82f6", "#a855f7", "#ec4899",
  "#eab308", "#14b8a6", "#ef4444", "#8b5cf6", "#06b6d4",
  "#f59e0b", "#10b981", "#6366f1", "#fb7185",
];

const RANGES = [5, 10, 15, 20, 25, 30, 40, 50, 65, 80];

export default function TTKComparisonCurve({ weapons, game }: Props) {
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [hoverRange, setHoverRange] = useState<number | null>(null);

  const data = RANGES.map((range) => {
    const point: Record<string, number | string> = { range };
    for (const w of weapons) {
      point[w.id] = calcTTKAtRange(w, game, range);
    }
    return point;
  });

  function toggle(id: string) {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ name: string; value: number; color: string }>;
    label?: number;
  }) => {
    if (!active || !payload?.length) return null;
    const sorted = [...payload].sort((a, b) => a.value - b.value);
    return (
      <div
        className="rounded-lg p-3 text-xs"
        style={{
          background: "#1e2530",
          border: "1px solid var(--border)",
          maxHeight: 280,
          overflowY: "auto",
          minWidth: 180,
        }}
      >
        <p className="font-bold mb-2" style={{ color: "var(--text)" }}>
          {label}m
        </p>
        {sorted.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-3 mb-0.5"
          >
            <div className="flex items-center gap-1.5">
              <span
                className="inline-block w-2 h-2 rounded-full shrink-0"
                style={{ background: entry.color }}
              />
              <span style={{ color: "var(--text-muted)" }}>
                {weapons.find((w) => w.id === entry.name)?.name ?? entry.name}
              </span>
            </div>
            <span className="font-mono font-bold" style={{ color: entry.color }}>
              {entry.value}ms
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart
          data={data}
          margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
          onMouseMove={(e) =>
            setHoverRange(e.activeLabel ? Number(e.activeLabel) : null)
          }
          onMouseLeave={() => setHoverRange(null)}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="range"
            tick={{ fill: "var(--text-muted)", fontSize: 11 }}
            tickFormatter={(v) => `${v}m`}
          />
          <YAxis
            tick={{ fill: "var(--text-muted)", fontSize: 11 }}
            tickFormatter={(v) => `${v}ms`}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />
          {hoverRange !== null && (
            <ReferenceLine
              x={hoverRange}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth={1}
            />
          )}
          {weapons.map((w, i) => (
            <Line
              key={w.id}
              type="monotone"
              dataKey={w.id}
              name={w.id}
              stroke={LINE_COLORS[i % LINE_COLORS.length]}
              strokeWidth={hidden.has(w.id) ? 0 : 2}
              dot={false}
              activeDot={hidden.has(w.id) ? false : { r: 4 }}
              legendType="none"
            />
          ))}
        </LineChart>
      </ResponsiveContainer>

      <div className="mt-4 flex flex-wrap gap-2">
        {weapons.map((w, i) => {
          const color = LINE_COLORS[i % LINE_COLORS.length];
          const isHidden = hidden.has(w.id);
          return (
            <div key={w.id} className="flex items-center gap-1">
              <button
                onClick={() => toggle(w.id)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-all"
                style={{
                  background: isHidden ? "var(--surface-2)" : color + "22",
                  color: isHidden ? "var(--text-muted)" : color,
                  border: "1px solid",
                  borderColor: isHidden ? "var(--border)" : color,
                  opacity: isHidden ? 0.5 : 1,
                }}
              >
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ background: isHidden ? "var(--text-muted)" : color }}
                />
                {w.name}
              </button>
              <Link
                href={`/weapons/${game}/${w.id}`}
                className="text-[10px] px-1.5 py-0.5 rounded transition-opacity hover:opacity-80"
                style={{
                  color: "var(--text-muted)",
                  border: "1px solid var(--border)",
                }}
                title={`View ${w.name} detail`}
              >
                ↗
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
