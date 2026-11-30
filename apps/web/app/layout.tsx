import type { Metadata } from "next";
import PlausibleProvider from "next-plausible";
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

// Self-hosted Plausible, configured like the other LayerX sites. NEXT_PUBLIC_* values are read at
// build time (the site is a static export), so on Railway they must be set before the build.
const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "tugabench.layerx.xyz";
const PLAUSIBLE_CUSTOM_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_CUSTOM_DOMAIN;
const PLAUSIBLE_ENABLED = process.env.NEXT_PUBLIC_PLAUSIBLE_ENABLED !== "false";
const PLAUSIBLE_TRACK_LOCALHOST = process.env.NEXT_PUBLIC_PLAUSIBLE_TRACK_LOCALHOST === "true";
const plausibleSrc = PLAUSIBLE_CUSTOM_DOMAIN
  ? `${PLAUSIBLE_CUSTOM_DOMAIN.replace(/\/$/, "")}/js/${
      PLAUSIBLE_TRACK_LOCALHOST
        ? "script.local.outbound-links.file-downloads.js"
        : "script.outbound-links.file-downloads.js"
    }`
  : null;

export default function RootLayout({ children }: { children: ReactNode }) {
  const { usingFixtures } = loadRuns();
  const latest = getLatestVersion();
  return (
    <html lang="en">
      <head>
        {plausibleSrc ? (
          <PlausibleProvider
            src={plausibleSrc}
            scriptProps={
              { "data-domain": PLAUSIBLE_DOMAIN } as React.ScriptHTMLAttributes<HTMLScriptElement>
            }
            enabled={PLAUSIBLE_ENABLED}
          />
        ) : null}
      </head>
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
