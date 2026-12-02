"use client";

import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { useAnalytics } from "@/lib/analytics";
import { withBase } from "@/lib/base-path";
import { HTML_LANG, LOCALES, type Locale, localePath, stripLocale } from "@/lib/i18n";

/**
 * PT | EN switcher. Links to the same page in the other locale and carries the query string
 * (`?v=`, `?m=`) and hash, which are read on click because pages update them with replaceState.
 * Plain <a>: the locales have different root layouts, so switching is a full page load anyway.
 */
export function LanguageSwitcher({
  locale,
  label,
  names,
}: {
  locale: Locale;
  label: string;
  names: Record<Locale, string>;
}) {
  const path = stripLocale(usePathname() ?? "/");
  const track = useAnalytics();
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const a = e.currentTarget;
    track("LanguageSwitched", {
      props: { from: locale, to: LOCALES.find((l) => l !== locale) ?? "" },
    });
    a.href = `${a.pathname}${window.location.search}${window.location.hash}`;
  };
  return (
    <nav aria-label={label} className="flex items-center text-xs">
      {LOCALES.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 ? (
            <span aria-hidden="true" className="px-1 text-faint">
              |
            </span>
          ) : null}
          {l === locale ? (
            <span
              aria-current="true"
              lang={HTML_LANG[l]}
              title={names[l]}
              className="rounded px-1.5 py-0.5 font-medium text-fg"
            >
              {l.toUpperCase()}
            </span>
          ) : (
            <a
              href={withBase(localePath(l, path))}
              hrefLang={HTML_LANG[l]}
              lang={HTML_LANG[l]}
              title={names[l]}
              onClick={onClick}
              className="rounded px-1.5 py-0.5 text-muted hover:bg-surface-2 hover:text-fg"
            >
              {l.toUpperCase()}
              <span className="sr-only"> ({names[l]})</span>
            </a>
          )}
        </span>
      ))}
    </nav>
  );
}
