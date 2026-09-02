"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Crosshair } from "lucide-react";

const navLinks = [
  { href: "/ttk", label: "TTK Chart" },
  { href: "/tier-list", label: "Tier List" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const game = searchParams.get("game") ?? "bo7";

  function buildHref(path: string, nextGame?: string) {
    const g = nextGame ?? game;
    const base = path === "/" ? path : path;
    const needsGame = path !== "/" && path !== "/about";
    return needsGame ? `${base}?game=${g}` : base;
  }

  function toggleGame(nextGame: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("game", nextGame);
    return `${pathname}?${params.toString()}`;
  }

  return (
    <header
      style={{
        background: "var(--surface)",
        borderBottom: "1px solid var(--border)",
      }}
      className="sticky top-0 z-50"
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-lg tracking-tight"
          style={{ color: "var(--accent)" }}
        >
          <Crosshair size={20} />
          WZMeta<span style={{ color: "var(--text-muted)" }}>.gg</span>
        </Link>

        <div className="flex items-center gap-1 md:gap-2">
          {navLinks.map(({ href, label }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={buildHref(href)}
                className="hidden sm:block px-3 py-1.5 rounded text-sm font-medium transition-colors"
                style={{
                  color: isActive ? "var(--accent)" : "var(--text-muted)",
                  background: isActive ? "var(--accent-dim)" : "transparent",
                }}
              >
                {label}
              </Link>
            );
          })}

          <div
            className="flex items-center rounded overflow-hidden text-sm font-semibold ml-2"
            style={{ border: "1px solid var(--border)" }}
          >
            {(["bo7", "warzone"] as const).map((g) => (
              <Link
                key={g}
                href={toggleGame(g)}
                className="px-3 py-1.5 transition-colors"
                style={{
                  background: game === g ? "var(--accent)" : "var(--surface-2)",
                  color: game === g ? "#fff" : "var(--text-muted)",
                }}
              >
                {g === "bo7" ? "BO7" : "WZ"}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
}
