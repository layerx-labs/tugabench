import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SiteDocument } from "@/components/site-document";
import { Track404 } from "@/components/tracking";
import { getMessages, localePath } from "@/lib/i18n";
import { rootMetadata, viewport as siteViewport } from "@/lib/metadata";
import "./globals.css";

/**
 * 404 for unmatched URLs in either locale (the app has two root layouts, so there is no single
 * layout to compose one from). Exported as 404.html, which Caddy serves for every miss, so it is
 * bilingual: Portuguese first, with a way back to the English site.
 */
const pt = getMessages("pt");
const en = getMessages("en");

export const viewport: Viewport = siteViewport;

export const metadata: Metadata = {
  ...rootMetadata("pt"),
  title: `${pt.notFound.title} · TugaBench`,
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  return (
    <SiteDocument locale="pt" showLanguageSwitcher={false}>
      <Track404 />
      <div className="py-16 text-center">
        <h1 className="text-2xl font-medium">{pt.notFound.title}</h1>
        <p className="mt-2 text-muted">
          <Link href={localePath("pt", "/")} className="text-accent hover:underline">
            {pt.notFound.back}
          </Link>
        </p>
        <p lang="en" className="mt-6 text-sm text-muted">
          {en.notFound.title} ·{" "}
          <Link href={localePath("en", "/")} className="text-accent hover:underline">
            {en.notFound.back}
          </Link>
        </p>
      </div>
    </SiteDocument>
  );
}
