"use client";

import { useEffect, useState } from "react";
import { useAnalytics } from "@/lib/analytics";
import { getMessages, type Locale } from "@/lib/i18n";
import type { VersionData } from "@/lib/types";

/**
 * Selected benchmark version, defaulting to the newest. Kept in `?v=` so links can be shared;
 * read on mount because the static export has no request-time search params.
 */
export function useVersion(
  versions: VersionData[],
): [VersionData | undefined, (v: string) => void] {
  const [selected, setSelected] = useState(versions[0]?.version);
  const track = useAnalytics();
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("v");
    if (v && versions.some((x) => x.version === v)) setSelected(v);
  }, [versions]);
  const set = (v: string) => {
    setSelected(v);
    track("VersionChanged", { props: { version: v } });
    const url = new URL(window.location.href);
    if (v === versions[0]?.version) url.searchParams.delete("v");
    else url.searchParams.set("v", v);
    window.history.replaceState(null, "", url);
  };
  return [versions.find((x) => x.version === selected) ?? versions[0], set];
}

export function VersionSelect({
  locale,
  versions,
  value,
  onChange,
}: {
  locale: Locale;
  versions: VersionData[];
  value: string;
  onChange: (v: string) => void;
}) {
  const t = getMessages(locale);
  if (versions.length < 2) {
    return (
      <span className="text-xs text-muted">
        {t.common.version} <span className="font-mono text-fg">{value}</span>
      </span>
    );
  }
  return (
    <label className="flex items-center gap-2 text-xs text-muted">
      {t.common.version}
      <select
        className="rounded border border-line bg-surface px-2 py-1 font-mono text-xs text-fg"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {versions.map((v, i) => (
          <option key={v.version} value={v.version}>
            {v.version}
            {i === 0 ? ` (${t.common.latest})` : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
