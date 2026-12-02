/**
 * Bodies and metadata for the non-dynamic pages. The route files in `app/(pt)` and `app/en`
 * are thin wrappers that pass their locale.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { ChartsView } from "@/components/charts-view";
import { PageHeader } from "@/components/chrome";
import { Compare } from "@/components/compare";
import { Leaderboard } from "@/components/leaderboard";
import { DatasetStructuredData } from "@/components/structured-data";
import { Track404 } from "@/components/tracking";
import { getVersions } from "@/lib/data";
import { getMessages, type Locale, localePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export function homeMetadata(locale: Locale): Metadata {
  const t = getMessages(locale);
  return pageMetadata(locale, "/", { description: t.leaderboard.metaDescription });
}

export function HomePage({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <>
      <PageHeader title={t.leaderboard.title}>
        <p>{t.tagline}</p>
        <p className="mt-1">{t.leaderboard.intro}</p>
      </PageHeader>
      <Leaderboard locale={locale} versions={getVersions()} />
      <DatasetStructuredData locale={locale} />
    </>
  );
}

export function compareMetadata(locale: Locale): Metadata {
  const t = getMessages(locale);
  return pageMetadata(locale, "/compare/", {
    title: t.compare.metaTitle,
    description: t.compare.metaDescription,
  });
}

export function ComparePage({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <>
      <PageHeader title={t.compare.title}>{t.compare.intro}</PageHeader>
      <Compare locale={locale} versions={getVersions()} />
    </>
  );
}

export function chartsMetadata(locale: Locale): Metadata {
  const t = getMessages(locale);
  return pageMetadata(locale, "/charts/", {
    title: t.charts.title,
    description: t.charts.metaDescription,
  });
}

export function ChartsPage({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <>
      <PageHeader title={t.charts.title}>{t.charts.intro}</PageHeader>
      <ChartsView locale={locale} versions={getVersions()} />
    </>
  );
}

export function NotFoundBody({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <div className="py-16 text-center">
      <Track404 />
      <h1 className="text-2xl font-medium">{t.notFound.title}</h1>
      <p className="mt-2 text-muted">
        <Link href={localePath(locale, "/")} className="text-accent hover:underline">
          {t.notFound.back}
        </Link>
      </p>
    </div>
  );
}
