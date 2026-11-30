import Link from "next/link";
import type { ReactNode } from "react";
import { t } from "@/lib/i18n";
import { NavLinks } from "./nav-links";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div aria-hidden="true" className="flex h-1">
        <span className="w-2/5 bg-accent" />
        <span className="flex-1 bg-accent-red" />
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-baseline gap-2 font-semibold tracking-tight">
          <span className="text-lg">
            Tuga<span className="text-accent">Bench</span>
          </span>
          <span className="hidden text-xs font-normal text-muted sm:inline">PT-PT</span>
        </Link>
        <NavLinks
          items={[
            { href: "/", label: t.nav.leaderboard },
            { href: "/compare/", label: t.nav.compare },
            { href: "/charts/", label: t.nav.charts },
            { href: "/tasks/", label: t.nav.tasks },
            { href: "/methodology/", label: t.nav.methodology },
          ]}
        />
      </div>
    </header>
  );
}

export function SiteFooter({ version }: { version: string | undefined }) {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-muted">
        <span>{t.footer.by}</span>
        <span>
          {t.footer.version}: <span className="font-mono text-fg">{version ?? "–"}</span>
        </span>
        {/* TODO: replace with the public repository URL at open-source launch. */}
        <a href="#github" className="hover:text-fg" aria-disabled="true">
          {t.footer.github}
        </a>
      </div>
    </footer>
  );
}

export function FixtureBanner() {
  return (
    <div className="border-b border-warn-line bg-warn-bg text-warn-fg">
      <p className="mx-auto max-w-6xl px-4 py-2 text-sm">
        <strong className="font-semibold">{t.fixtures.title}</strong> {t.fixtures.body}
      </p>
    </div>
  );
}

export function PageHeader({
  title,
  kicker,
  children,
}: {
  title: ReactNode;
  kicker?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6">
      {kicker ? <div className="mb-1 text-xs text-muted">{kicker}</div> : null}
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {children ? <div className="mt-2 max-w-3xl text-sm text-muted">{children}</div> : null}
    </div>
  );
}

export function Section({
  title,
  description,
  children,
  id,
}: {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className="mb-10">
      <h2 className="text-base font-semibold">{title}</h2>
      {description ? <p className="mt-1 max-w-3xl text-sm text-muted">{description}</p> : null}
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-line bg-surface p-4 ${className}`}>{children}</div>
  );
}

export function OpenWeightsBadge() {
  return (
    <span
      className="inline-flex items-center rounded border border-accent/40 bg-accent-soft px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-accent"
      title="Open weights"
    >
      Open
    </span>
  );
}

export function ModelDot({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
      style={{ background: color }}
    />
  );
}

export function DraftNote() {
  return (
    <span className="rounded border border-warn-line bg-warn-bg px-1.5 py-px text-[11px] text-warn-fg">
      {t.drafts}
    </span>
  );
}
