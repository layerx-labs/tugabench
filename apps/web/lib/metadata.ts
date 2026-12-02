import type { Metadata } from "next";
import { withBase } from "./base-path";
import { DEFAULT_LOCALE, getMessages, HTML_LANG, LOCALES, type Locale, localePath } from "./i18n";

/** Absolute origin for canonical and hreflang URLs. Read at build time (static export). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://layerx.xyz/tugabench"
).replace(/\/$/, "");

/** Root layout metadata for a locale: base URL, title template and default description. */
export function rootMetadata(locale: Locale): Metadata {
  const m = getMessages(locale);
  return {
    // Origin only: page URLs below already carry the base path.
    metadataBase: new URL(new URL(SITE_URL).origin),
    title: { default: m.meta.defaultTitle, template: "%s · TugaBench" },
    description: m.tagline,
  };
}

/**
 * Per-page metadata with canonical and `hreflang` alternates for every locale.
 * `path` is locale-neutral with a trailing slash, e.g. "/compare/".
 */
export function pageMetadata(
  locale: Locale,
  path: string,
  { title, description }: { title?: string; description?: string } = {},
): Metadata {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HTML_LANG[l]] = withBase(localePath(l, path));
  languages["x-default"] = withBase(localePath(DEFAULT_LOCALE, path));
  return {
    ...(title ? { title } : {}),
    description: description ?? getMessages(locale).tagline,
    alternates: { canonical: withBase(localePath(locale, path)), languages },
  };
}
