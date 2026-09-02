import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { Suspense } from "react";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WZMeta.gg — Call of Duty Weapon Analytics",
  description:
    "TTK charts, meta tier lists, and per-weapon stat breakdowns for Black Ops 7 and Warzone. Season 3 2026.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="flex flex-col min-h-full">
        <Suspense>
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <footer
          className="text-center py-6 text-xs"
          style={{
            borderTop: "1px solid var(--border)",
            color: "var(--text-muted)",
          }}
        >
          WZMeta.gg · Season 3 2026 · Data manually verified against patch
          notes. Not affiliated with Activision.
        </footer>
      </body>
    </html>
  );
}
