/**
 * Locales and UI strings. Portuguese (PT-PT) is the default and lives at unprefixed paths;
 * English lives under /en/. Both dictionaries share one type (`Messages`, derived from `en`),
 * so a missing or extra key in `pt` fails `tsc`.
 *
 * Dataset text (questions, answers, rubric criteria, category ids) is Portuguese and is shown
 * as-is; it is never translated.
 */
import { en, type Messages } from "./messages/en";
import { pt } from "./messages/pt";

export type { Messages };

export const LOCALES = ["pt", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "pt";

/** Value for `<html lang>` and `hreflang`. */
export const HTML_LANG: Record<Locale, string> = { pt: "pt-PT", en: "en" };

const MESSAGES: Record<Locale, Messages> = { pt, en };

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}

/**
 * Path for a locale, without a trailing slash (the LayerX site that proxies /tugabench strips
 * them): `/compare/` → `/compare` (pt) or `/en/compare` (en); `/` → `/` or `/en`.
 */
export function localePath(locale: Locale, path: string): string {
  const p = path === "/" ? "" : path.replace(/\/$/, "");
  return locale === DEFAULT_LOCALE ? p || "/" : `/${locale}${p}`;
}

/** Locale-neutral path for a pathname from either tree: `/en/compare/` → `/compare/`. */
export function stripLocale(pathname: string): string {
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  for (const l of LOCALES) {
    if (l !== DEFAULT_LOCALE && (p === `/${l}/` || p.startsWith(`/${l}/`))) {
      return p.slice(l.length + 1);
    }
  }
  return p;
}
