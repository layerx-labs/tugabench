import { getLatestVersion } from "@/lib/data";
import { getMessages, HTML_LANG, type Locale, localePath } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/metadata";

/** A JSON-LD script; `<` is escaped so text can never close the tag early. */
function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD built from our own data, `<` escaped.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

const ORGANIZATION_ID = "https://layerx.xyz/#organization";

/** LayerX and the TugaBench website, on every page. */
export function SiteStructuredData({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const home = absoluteUrl(localePath(locale, "/"));
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": ORGANIZATION_ID,
            name: "LayerX",
            url: "https://layerx.xyz",
            logo: absoluteUrl("/512.png"),
            sameAs: [
              "https://x.com/LayerXlab",
              "https://www.linkedin.com/company/layerxlab",
              "https://github.com/layerx-labs",
            ],
          },
          {
            "@type": "WebSite",
            "@id": `${home}#website`,
            name: "TugaBench",
            url: home,
            description: t.tagline,
            inLanguage: HTML_LANG[locale],
            publisher: { "@id": ORGANIZATION_ID },
          },
        ],
      }}
    />
  );
}

/** The benchmark itself, as a schema.org Dataset (home page). */
export function DatasetStructuredData({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const url = absoluteUrl(localePath(locale, "/"));
  const latest = getLatestVersion();
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Dataset",
        "@id": `${url}#dataset`,
        name: "TugaBench",
        alternateName: t.meta.defaultTitle,
        description: t.leaderboard.metaDescription,
        url,
        sameAs: absoluteUrl(localePath(locale, "/methodology/")),
        image: absoluteUrl(`/og-${locale}.png`),
        inLanguage: "pt-PT",
        keywords: t.meta.keywords,
        license: "https://creativecommons.org/licenses/by/4.0/",
        isAccessibleForFree: true,
        creator: { "@id": ORGANIZATION_ID },
        publisher: { "@id": ORGANIZATION_ID },
        ...(latest ? { version: latest.version } : {}),
        ...(latest?.rows[0]
          ? {
              dateModified: latest.rows
                .map((r) => r.finishedAt)
                .sort()
                .at(-1),
            }
          : {}),
        spatialCoverage: { "@type": "Place", name: "Portugal" },
        measurementTechnique: "LLM evaluation with code-based scorers and an LLM judge",
      }}
    />
  );
}
