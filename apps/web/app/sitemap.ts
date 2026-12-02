import type { MetadataRoute } from "next";
import { itemStaticParams } from "@/components/pages/item";
import { modelStaticParams } from "@/components/pages/model";
import { taskStaticParams } from "@/components/pages/task";
import { getLatestVersion } from "@/lib/data";
import { DEFAULT_LOCALE, HTML_LANG, LOCALES, localePath } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/metadata";

export const dynamic = "force-static";

/**
 * Every page in both languages, with hreflang alternates. Served at /tugabench/sitemap.xml;
 * layerx.xyz/robots.txt points to it (as it does for /ai-gateway).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = getLatestVersion()
    ?.rows.map((r) => r.finishedAt)
    .sort()
    .at(-1);
  const paths: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/methodology/", priority: 0.8 },
    { path: "/tasks/", priority: 0.8 },
    { path: "/compare/", priority: 0.6 },
    { path: "/charts/", priority: 0.6 },
    ...taskStaticParams().map(({ task }) => ({ path: `/tasks/${task}/`, priority: 0.7 })),
    ...modelStaticParams().map(({ id }) => ({ path: `/models/${id}/`, priority: 0.7 })),
    ...itemStaticParams().map(({ task, item }) => ({
      path: `/tasks/${task}/${item}/`,
      priority: 0.3,
    })),
  ];
  return paths.flatMap(({ path, priority }) => {
    const languages = Object.fromEntries([
      ...LOCALES.map((l) => [HTML_LANG[l], absoluteUrl(localePath(l, path))]),
      ["x-default", absoluteUrl(localePath(DEFAULT_LOCALE, path))],
    ]);
    return LOCALES.map((l) => ({
      url: absoluteUrl(localePath(l, path)),
      ...(lastModified ? { lastModified } : {}),
      priority: l === DEFAULT_LOCALE ? priority : Math.max(0.1, priority - 0.1),
      alternates: { languages },
    }));
  });
}
