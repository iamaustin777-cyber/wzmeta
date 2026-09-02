# WZMeta.gg

Weapon analytics for Call of Duty — time-to-kill charts, meta tier lists, and per-weapon
breakdowns for **Black Ops 7** and **Warzone**.

Built because the existing options bury the numbers. WZMeta puts the damage math first:
every ranking on the site traces back to a TTK you can see plotted against range.

## Features

- **TTK charts** — time-to-kill for every weapon, plotted as a curve across engagement
  ranges rather than a single headline number, so damage falloff is visible.
- **Tier list** — weapons ranked into tiers, driven by the same underlying damage data.
- **Weapon pages** — 52 statically generated detail pages with per-weapon stats and curves.
- **Two games, one interface** — BO7 and Warzone share the UI; the active game lives in the
  URL (`?game=bo7`), so any view is linkable.

## How TTK is calculated

Damage profiles are stored per weapon as range/damage pairs. `lib/weapons.ts` resolves the
damage bracket for a given range, divides target health by damage per shot to get shots-to-kill,
then converts to milliseconds using the weapon's fire rate. Target health differs by game
(BO7 = 150, Warzone = 300), which is why the same weapon ranks differently in each.

## Stack

- **Next.js 16** (App Router, Turbopack) — all pages prerendered as static content
- **TypeScript**
- **Tailwind CSS v4**
- **Recharts v3** for the TTK curve and comparison charts
- Data as flat JSON in `data/` — no database, so the whole site builds static

## Layout

```
app/            routes: / · /ttk · /tier-list · /weapons/[game]/[slug] · /about
components/     Navbar, TTKBarChart, TTKCurveChart, TTKComparisonCurve, TierListGrid
lib/types.ts    Weapon, TierEntry, Game, TIER_COLORS
lib/weapons.ts  getWeapons, getTiers, calcTTK, calcTTKAtRange, getTTKCurvePoints
data/bo7/       weapons.json, tiers.json
data/warzone/   weapons.json, tiers.json
```

## Running locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build (59 static pages)
```

## Status

Actively maintained. Weapon data is updated as balance patches land.
