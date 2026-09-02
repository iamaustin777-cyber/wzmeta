import { Suspense } from "react";
import TTKPageClient from "./TTKPageClient";

export const metadata = {
  title: "TTK Chart — WZMeta.gg",
  description: "Compare Time-to-Kill for every weapon in Black Ops 7 and Warzone at any engagement range.",
};

export default function TTKPage() {
  return (
    <Suspense>
      <TTKPageClient />
    </Suspense>
  );
}
