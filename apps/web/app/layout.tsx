import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FixtureBanner, SiteFooter, SiteHeader } from "@/components/chrome";
import { getLatestVersion, loadRuns } from "@/lib/data";
import { t } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${t.siteName} — European Portuguese AI benchmark`,
    template: "%s · TugaBench",
  },
  description: t.tagline,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const { usingFixtures } = loadRuns();
  const latest = getLatestVersion();
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:rounded focus:bg-surface focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <SiteHeader />
        {usingFixtures ? <FixtureBanner /> : null}
        <main id="main" className="mx-auto max-w-6xl px-4 py-8">
          {children}
        </main>
        <SiteFooter version={latest?.version} />
      </body>
    </html>
  );
}
