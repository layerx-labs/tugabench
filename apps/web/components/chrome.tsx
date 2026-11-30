import type { ReactNode } from "react";
import { getMessages, type Locale, localePath } from "@/lib/i18n";
import { LAYERX_URL, REPO_URL } from "@/lib/links";
import { LayerXLogo, SocialIcon, type SocialPlatform } from "./brand";
import { Navbar, type NavItem } from "./navbar";
import { TrackedLink } from "./tracked-link";

/** The benchmark pages, in navbar and footer order. */
function navItems(locale: Locale): NavItem[] {
  const t = getMessages(locale).nav;
  const href = (p: string) => localePath(locale, p);
  return [
    { key: "leaderboard", href: href("/"), label: t.leaderboard },
    { key: "compare", href: href("/compare/"), label: t.compare },
    { key: "charts", href: href("/charts/"), label: t.charts },
    { key: "tasks", href: href("/tasks/"), label: t.tasks },
    { key: "methodology", href: href("/methodology/"), label: t.methodology },
  ];
}

export function SiteHeader({
  locale,
  showLanguageSwitcher = true,
}: {
  locale: Locale;
  showLanguageSwitcher?: boolean;
}) {
  const t = getMessages(locale);
  return (
    <Navbar
      locale={locale}
      items={navItems(locale)}
      homeHref={localePath(locale, "/")}
      showLanguageSwitcher={showLanguageSwitcher}
      strings={{
        label: t.nav.label,
        home: t.nav.home,
        menu: t.nav.menu,
        openMenu: t.nav.openMenu,
        closeMenu: t.nav.closeMenu,
        layerx: t.footer.layerx,
        logoMenu: t.logoMenu,
        language: { label: t.language.label, names: { pt: t.language.pt, en: t.language.en } },
      }}
    />
  );
}

/** layerx.xyz's own links; its blog has a Portuguese edition under /pt. */
function layerxLinks(locale: Locale) {
  const t = getMessages(locale).footer;
  return [
    { key: "website", href: LAYERX_URL, label: t.website },
    { key: "about", href: `${LAYERX_URL}/about`, label: t.about },
    { key: "blog", href: `${LAYERX_URL}${locale === "pt" ? "/pt" : ""}/blog`, label: t.blog },
  ];
}

/**
 * LayerX products, as the layerx.xyz footer lists them (same order and targets). Products are
 * separate apps, so they open in a new tab.
 */
function productLinks(locale: Locale) {
  return [
    { key: "ai-gateway", href: `${LAYERX_URL}/ai-gateway`, label: "AI Gateway" },
    { key: "ardaven", href: `${LAYERX_URL}/ardaven`, label: "Ardaven" },
    { key: "taikai", href: "https://taikai.network", label: "TAIKAI" },
    { key: "garden", href: "https://garden.taikai.network", label: "The Garden" },
    {
      key: "ai-readiness",
      href: `${LAYERX_URL}${locale === "pt" ? "/pt" : ""}/ai-mirror`,
      label: getMessages(locale).footer.aiReadiness,
    },
  ];
}

const SOCIAL: { platform: SocialPlatform; href: string }[] = [
  { platform: "x", href: "https://x.com/LayerXlab" },
  { platform: "linkedin", href: "https://www.linkedin.com/company/layerxlab" },
  { platform: "github", href: REPO_URL },
  { platform: "discord", href: "https://discord.gg/layerx" },
];

/** The layerx.xyz footer: logo, copyright and version, link columns, social icons. */
export function SiteFooter({ locale, version }: { locale: Locale; version: string | undefined }) {
  const t = getMessages(locale);
  return (
    <footer className="lx-footer">
      <div className="lx-footer-content">
        <div className="lx-footer-logo">
          <TrackedLink
            href={LAYERX_URL}
            event="FooterLinkClicked"
            props={{ item: "logo" }}
            label={t.logoMenu.website}
          >
            <LayerXLogo aria-hidden="true" focusable="false" />
          </TrackedLink>
          <div className="lx-footer-meta">
            <span>{t.footer.copyright(new Date().getFullYear())}</span>
            <span>
              {t.footer.version}: <span className="font-mono text-fg">{version ?? "–"}</span>
            </span>
          </div>
        </div>
        <div className="lx-footer-menu">
          <nav className="lx-footer-col" aria-label={t.footer.benchmark}>
            <span>{t.footer.benchmark}</span>
            <ul>
              {navItems(locale).map((i) => (
                <li key={i.key}>
                  <TrackedLink href={i.href} event="FooterLinkClicked" props={{ item: i.key }}>
                    {i.label}
                  </TrackedLink>
                </li>
              ))}
              <li>
                <TrackedLink
                  href={REPO_URL}
                  event="FooterLinkClicked"
                  props={{ item: "source" }}
                  newTab
                >
                  {t.footer.source}
                </TrackedLink>
              </li>
            </ul>
          </nav>
          <nav className="lx-footer-col" aria-label={t.footer.products}>
            <span>{t.footer.products}</span>
            <ul>
              {productLinks(locale).map((l) => (
                <li key={l.key}>
                  <TrackedLink
                    href={l.href}
                    newTab
                    event="FooterLinkClicked"
                    props={{ item: `product:${l.key}` }}
                  >
                    {l.label}
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </nav>
          <nav className="lx-footer-col" aria-label={t.footer.layerx}>
            <span>{t.footer.layerx}</span>
            <ul>
              {layerxLinks(locale).map((l) => (
                <li key={l.key}>
                  <TrackedLink href={l.href} event="FooterLinkClicked" props={{ item: l.key }}>
                    {l.label}
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="lx-social">
        <ul aria-label={t.footer.social.label}>
          {SOCIAL.map((s) => (
            <li key={s.platform}>
              <TrackedLink
                href={s.href}
                event="SocialClicked"
                props={{ platform: s.platform }}
                label={t.footer.social[s.platform]}
                newTab
              >
                <SocialIcon platform={s.platform} />
              </TrackedLink>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

export function FixtureBanner({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <div className="border-b border-warn-line bg-warn-bg text-warn-fg">
      <p className="mx-auto max-w-[75rem] px-6 py-2 text-sm">
        <strong className="font-medium">{t.fixtures.title}</strong> {t.fixtures.body}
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
      <h1 className="text-3xl font-medium tracking-[-0.02em]">{title}</h1>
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
      <h2 className="text-base font-medium">{title}</h2>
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

export function OpenWeightsBadge({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <span
      className="inline-flex items-center rounded border border-accent/40 bg-accent-soft px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-accent"
      title={t.common.openWeights}
    >
      {t.common.openBadge}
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

export function DraftNote({ locale }: { locale: Locale }) {
  return (
    <span className="rounded border border-warn-line bg-warn-bg px-1.5 py-px text-[11px] text-warn-fg">
      {getMessages(locale).drafts}
    </span>
  );
}
