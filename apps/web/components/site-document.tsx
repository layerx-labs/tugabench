import PlausibleProvider from "next-plausible";
import type { ReactNode } from "react";
import { FixtureBanner, SiteFooter, SiteHeader } from "@/components/chrome";
import { getLatestVersion, loadRuns } from "@/lib/data";
import { inter } from "@/lib/fonts";
import { getMessages, HTML_LANG, type Locale } from "@/lib/i18n";
import { SiteStructuredData } from "./structured-data";

// Self-hosted Plausible, configured like the other LayerX sites. NEXT_PUBLIC_* values are read at
// build time (the site is a static export), so on Railway they must be set before the build.
const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "tugabench.layerx.xyz";
const PLAUSIBLE_CUSTOM_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_CUSTOM_DOMAIN;
const PLAUSIBLE_ENABLED = process.env.NEXT_PUBLIC_PLAUSIBLE_ENABLED !== "false";
const PLAUSIBLE_TRACK_LOCALHOST = process.env.NEXT_PUBLIC_PLAUSIBLE_TRACK_LOCALHOST === "true";
const plausibleSrc = PLAUSIBLE_CUSTOM_DOMAIN
  ? `${PLAUSIBLE_CUSTOM_DOMAIN.replace(/\/$/, "")}/js/${
      PLAUSIBLE_TRACK_LOCALHOST
        ? "script.local.outbound-links.file-downloads.pageview-props.js"
        : "script.outbound-links.file-downloads.pageview-props.js"
    }`
  : null;

/**
 * The whole HTML document (html/head/body, analytics, header, footer) for one locale. Each root
 * layout (PT in `app/(pt)`, EN in `app/en`) and the global 404 render this.
 */
export function SiteDocument({
  locale,
  children,
  showLanguageSwitcher = true,
}: {
  locale: Locale;
  children: ReactNode;
  showLanguageSwitcher?: boolean;
}) {
  const { usingFixtures } = loadRuns();
  const latest = getLatestVersion();
  const t = getMessages(locale);
  return (
    <html lang={HTML_LANG[locale]} className={inter.variable}>
      <head>
        {plausibleSrc ? (
          <PlausibleProvider
            src={plausibleSrc}
            scriptProps={
              {
                "data-domain": PLAUSIBLE_DOMAIN,
                // Custom properties on every pageview (needs the pageview-props script).
                "event-locale": locale,
                "event-version": latest?.version ?? "none",
              } as React.ScriptHTMLAttributes<HTMLScriptElement>
            }
            enabled={PLAUSIBLE_ENABLED}
          />
        ) : null}
      </head>
      <body className="min-h-screen font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2"
        >
          {t.skipToContent}
        </a>
        <SiteStructuredData locale={locale} />
        <SiteHeader locale={locale} showLanguageSwitcher={showLanguageSwitcher} />
        {usingFixtures ? <FixtureBanner locale={locale} /> : null}
        <main id="main" className="mx-auto max-w-[75rem] px-6 py-8">
          {children}
        </main>
        <SiteFooter locale={locale} version={latest?.version} />
      </body>
    </html>
  );
}
