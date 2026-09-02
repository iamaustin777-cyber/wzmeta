import { Suspense } from "react";
import TierListClient from "./TierListClient";

export const metadata = {
  title: "Meta Tier List — WZMeta.gg",
  description: "S/A/B/C/D tier rankings for every weapon in Black Ops 7 and Warzone — Season 3 2026.",
};

export default function TierListPage() {
  return (
    <Suspense>
      <TierListClient />
    </Suspense>
  );
}
