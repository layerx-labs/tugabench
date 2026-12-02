import type { Metadata, Viewport } from "next";
import { withBase } from "./base-path";
import { DEFAULT_LOCALE, getMessages, HTML_LANG, LOCALES, type Locale, localePath } from "./i18n";

/** Absolute site URL, base path included. Read at build time (static export). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://layerx.xyz/tugabench"
).replace(/\/$/, "");
const ORIGIN = new URL(SITE_URL).origin;

/** Absolute URL for a site path (base path added), e.g. "/en/compare". */
export const absoluteUrl = (path: string) => `${ORIGIN}${withBase(path)}`;

/** Dark theme colour (the page background) for browser chrome. */
export const viewport: Viewport = { themeColor: "#0c0c0e", colorScheme: "dark" };

const OG_LOCALE: Record<Locale, string> = { pt: "pt_PT", en: "en_US" };

/** The share image of a locale: a plain file in public/ (works under the base path). */
function ogImage(locale: Locale) {
  return {
    url: absoluteUrl(`/og-${locale}.png`),
    width: 1200,
    height: 630,
    alt: getMessages(locale).meta.ogAlt,
  };
}

/** Root layout metadata for a locale: title template, icons, manifest and default share data. */
export function rootMetadata(locale: Locale): Metadata {
  const m = getMessages(locale);
  return {
    metadataBase: new URL(ORIGIN),
    title: { default: m.meta.defaultTitle, template: "%s · TugaBench" },
    description: m.tagline,
    applicationName: "TugaBench",
    keywords: m.meta.keywords,
    authors: [{ name: "LayerX", url: "https://layerx.xyz" }],
    creator: "LayerX",
    publisher: "LayerX",
    category: "technology",
    // The LayerX icons, as on layerx.xyz.
    icons: {
      icon: [
        { url: withBase("/favicon.ico"), sizes: "32x32" },
        { url: withBase("/icon.svg"), type: "image/svg+xml" },
      ],
      apple: { url: withBase("/apple-touch-icon.png"), sizes: "180x180" },
    },
    manifest: withBase("/manifest.webmanifest"),
    openGraph: {
      type: "website",
      siteName: "TugaBench · LayerX",
      locale: OG_LOCALE[locale],
      title: m.meta.defaultTitle,
      description: m.tagline,
      images: [ogImage(locale)],
    },
    twitter: {
      card: "summary_large_image",
      site: "@LayerXlab",
      creator: "@LayerXlab",
      title: m.meta.defaultTitle,
      description: m.tagline,
      images: [ogImage(locale)],
    },
  };
}

/**
 * Per-page metadata: canonical and `hreflang` alternates for every locale, plus Open Graph and
 * Twitter data (Next does not merge those with the layout's, so each page sets them in full).
 * `path` is locale-neutral, e.g. "/compare/".
 */
export function pageMetadata(
  locale: Locale,
  path: string,
  { title, description }: { title?: string; description?: string } = {},
): Metadata {
  const m = getMessages(locale);
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HTML_LANG[l]] = absoluteUrl(localePath(l, path));
  languages["x-default"] = absoluteUrl(localePath(DEFAULT_LOCALE, path));
  const url = absoluteUrl(localePath(locale, path));
  const desc = description ?? m.tagline;
  const shareTitle = title ? `${title} · TugaBench` : m.meta.defaultTitle;
  return {
    ...(title ? { title } : {}),
    description: desc,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      siteName: "TugaBench · LayerX",
      url,
      title: shareTitle,
      description: desc,
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [ogImage(locale)],
    },
    twitter: {
      card: "summary_large_image",
      site: "@LayerXlab",
      creator: "@LayerXlab",
      title: shareTitle,
      description: desc,
      images: [ogImage(locale)],
    },
  };
}
