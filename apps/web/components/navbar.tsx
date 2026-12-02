"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type KeyboardEvent, type MouseEvent, useEffect, useId, useRef, useState } from "react";
import { useAnalytics } from "@/lib/analytics";
import type { Locale } from "@/lib/i18n";
import { BRAND_KIT_URL, LAYERX_URL } from "@/lib/links";
import { LayerXLogo } from "./brand";
import { LanguageSwitcher } from "./language-switcher";

/** Where the bar shows its links; below it they move to the phone menu (globals.css). */
const DESKTOP = "(min-width: 960px)";

export type NavItem = { key: string; href: string; label: string };

export type NavStrings = {
  label: string;
  home: string;
  menu: string;
  openMenu: string;
  closeMenu: string;
  layerx: string;
  logoMenu: {
    label: string;
    website: string;
    copyLogo: string;
    copyDarkLogo: string;
    brandKit: string;
    copied: string;
    failed: string;
  };
  language: { label: string; names: Record<Locale, string> };
};

function useActive(homeHref: string) {
  const path = usePathname() ?? "/";
  const norm = (p: string) => (p.endsWith("/") ? p : `${p}/`);
  return (i: NavItem) =>
    i.href === homeHref ? norm(path) === norm(homeHref) : norm(path).startsWith(norm(i.href));
}

/**
 * The LayerX navbar (after layerx.xyz): a translucent full-width bar with the logo on the left,
 * the benchmark pages and the PT | EN switcher on the right, and a full-screen menu on phones.
 */
export function Navbar({
  locale,
  items,
  homeHref,
  strings,
  showLanguageSwitcher,
}: {
  locale: Locale;
  items: NavItem[];
  homeHref: string;
  strings: NavStrings;
  showLanguageSwitcher: boolean;
}) {
  const isActive = useActive(homeHref);
  const track = useAnalytics();
  const switcher = showLanguageSwitcher ? (
    <LanguageSwitcher
      locale={locale}
      label={strings.language.label}
      names={strings.language.names}
    />
  ) : null;

  return (
    <header className="lx-nav">
      <div className="lx-nav-inner">
        <LogoMenu homeHref={homeHref} strings={strings} />
        <div className="lx-nav-links">
          <nav aria-label={strings.label}>
            <ul>
              {items.map((i) => (
                <li key={i.key}>
                  <Link
                    href={i.href}
                    aria-current={isActive(i) ? "page" : undefined}
                    onClick={() =>
                      track("NavClicked", { props: { item: i.key, location: "navbar" } })
                    }
                  >
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {switcher}
        </div>
        <MobileMenu
          items={items}
          isActive={isActive}
          homeHref={homeHref}
          strings={strings}
          switcher={switcher}
        />
      </div>
    </header>
  );
}

/** LayerX wordmark, a hairline and the product name; the link around it carries the label. */
function Logo() {
  return (
    <>
      <LayerXLogo aria-hidden="true" focusable="false" />
      <span aria-hidden="true" className="lx-logo-sep" />
      <span aria-hidden="true" className="lx-logo-product">
        TugaBench
      </span>
    </>
  );
}

/**
 * The logo links to the TugaBench home of the current locale. A right click (or Shift+F10, or
 * the context-menu key) opens a small menu instead of the browser's, as on layerx.xyz: the
 * LayerX website, copy the LayerX logo as SVG (white or dark), or open the brand kit.
 */
function LogoMenu({ homeHref, strings }: { homeHref: string; strings: NavStrings }) {
  const track = useAnalytics();
  const t = strings.logoMenu;
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<"white" | "dark" | null>(null);
  const [failed, setFailed] = useState(false);
  const link = useRef<HTMLAnchorElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  const close = (refocus = false) => {
    setOpen(false);
    if (refocus) link.current?.focus();
  };

  const onContextMenu = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setCopied(null);
    setFailed(false);
    setOpen(true);
    track("LogoMenu", { props: { action: "opened" } });
  };

  // Focus the first item on open; close on a click outside, scrolling or resizing.
  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    const away = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const dismiss = () => setOpen(false);
    document.addEventListener("pointerdown", away);
    window.addEventListener("scroll", dismiss, { passive: true });
    window.addEventListener("resize", dismiss);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("scroll", dismiss);
      window.removeEventListener("resize", dismiss);
    };
  }, [open]);

  const svg = (fill: string) => {
    const el = link.current?.querySelector("svg")?.cloneNode(true) as SVGSVGElement | undefined;
    if (!el) return "";
    el.removeAttribute("aria-hidden");
    el.removeAttribute("focusable");
    el.querySelectorAll('[fill]:not([fill="none"])').forEach((p) => {
      p.setAttribute("fill", fill);
    });
    return el.outerHTML;
  };

  const copy = async (fill: string, kind: "white" | "dark") => {
    try {
      await navigator.clipboard.writeText(svg(fill));
      setCopied(kind);
      setFailed(false);
      track("LogoMenu", { props: { action: `copied_${kind}` } });
      setTimeout(() => close(true), 900);
    } catch {
      setFailed(true);
    }
  };

  const check = (kind: "white" | "dark") => (
    <svg
      className="lx-menu-check"
      data-shown={copied === kind || undefined}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m3 7.5 2.5 2.5L11 4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  // Arrow keys move between items; Esc and Tab close.
  const onMenuKey = (e: KeyboardEvent) => {
    const items = Array.from(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = items.length;
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + n) % n]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      items[e.key === "Home" ? 0 : items.length - 1]?.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") {
      close();
    }
  };

  return (
    <div className="lx-logo">
      <Link
        ref={link}
        href={homeHref}
        aria-label={strings.home}
        aria-haspopup="menu"
        aria-expanded={open}
        onContextMenu={onContextMenu}
        onKeyDown={(e) => {
          if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) onContextMenu(e);
        }}
      >
        <Logo />
      </Link>
      {open ? (
        <div
          ref={menu}
          className="lx-menu"
          role="menu"
          tabIndex={-1}
          aria-label={t.label}
          onKeyDown={onMenuKey}
        >
          <a
            role="menuitem"
            className="lx-menu-item"
            href={LAYERX_URL}
            onClick={() => {
              track("LogoMenu", { props: { action: "layerx" } });
              close();
            }}
          >
            {t.website}
            <span aria-hidden="true">↗</span>
          </a>
          <hr className="lx-menu-sep" />
          <button
            type="button"
            role="menuitem"
            className="lx-menu-item"
            onClick={() => copy("#fff", "white")}
          >
            {t.copyLogo}
            {check("white")}
          </button>
          <button
            type="button"
            role="menuitem"
            className="lx-menu-item"
            onClick={() => copy("#0e121b", "dark")}
          >
            {t.copyDarkLogo}
            {check("dark")}
          </button>
          <a
            role="menuitem"
            className="lx-menu-item"
            href={BRAND_KIT_URL}
            target="_blank"
            rel="noopener"
            onClick={() => {
              track("LogoMenu", { props: { action: "brand_kit" } });
              close();
            }}
          >
            {t.brandKit}
            <span aria-hidden="true">↗</span>
          </a>
          <span className={failed ? "lx-menu-status" : "sr-only"} role="status">
            {failed ? t.failed : copied ? t.copied : ""}
          </span>
        </div>
      ) : null}
    </div>
  );
}

/** ☰ ↔ ✕. The sheet's close button plays ☰ → ✕ as it opens, so the two read as one icon. */
function MenuIcon({ open, fromMenu = false }: { open: boolean; fromMenu?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="lx-icon"
      data-open={open || undefined}
      data-from-menu={fromMenu || undefined}
    >
      <i />
      <i />
    </span>
  );
}

/**
 * The navbar on phones, as on layerx.xyz: a full-screen sheet in a native modal dialog (focus
 * trap, Escape, inert page) whose top bar copies the navbar, so opening it only swaps the menu
 * button for the close button. Any tap on a link closes it.
 */
function MobileMenu({
  items,
  isActive,
  homeHref,
  strings,
  switcher,
}: {
  items: NavItem[];
  isActive: (i: NavItem) => boolean;
  homeHref: string;
  strings: NavStrings;
  switcher: React.ReactNode;
}) {
  const track = useAnalytics();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.focus();
    }
    if (!open && dialog.open) dialog.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  // Escape closes the dialog natively; keep the state in step. Widening past the breakpoint
  // closes it too, as the desktop bar has its own links.
  useEffect(() => {
    const dialog = dialogRef.current;
    const desktop = window.matchMedia(DESKTOP);
    const onClose = () => setOpen(false);
    const onChange = () => desktop.matches && setOpen(false);
    dialog?.addEventListener("close", onClose);
    desktop.addEventListener("change", onChange);
    return () => {
      dialog?.removeEventListener("close", onClose);
      desktop.removeEventListener("change", onChange);
      document.documentElement.style.overflow = "";
    };
  }, []);

  const closeOnLink = (event: MouseEvent) => {
    if ((event.target as Element).closest("a")) setOpen(false);
  };

  return (
    <div className="lx-mobile">
      {switcher}
      <button
        type="button"
        className="lx-toggle"
        aria-label={strings.openMenu}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(true)}
      >
        <MenuIcon open={open} />
      </button>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: delegated close on link activation */}
      <dialog
        ref={dialogRef}
        id={id}
        className="lx-sheet"
        aria-label={strings.menu}
        tabIndex={-1}
        onClick={closeOnLink}
      >
        <div className="lx-sheet-top">
          <div className="lx-logo">
            <Link href={homeHref} aria-label={strings.home}>
              <Logo />
            </Link>
          </div>
          <div className="lx-mobile">
            {switcher}
            <button
              type="button"
              className="lx-toggle"
              aria-label={strings.closeMenu}
              onClick={() => setOpen(false)}
            >
              <MenuIcon open fromMenu />
            </button>
          </div>
        </div>

        <div className="lx-sheet-groups">
          <nav aria-label={strings.label}>
            <p className="lx-sheet-title">TugaBench</p>
            <ul>
              {items.map((i) => (
                <li key={i.key}>
                  <Link
                    href={i.href}
                    className="lx-sheet-link"
                    aria-current={isActive(i) ? "page" : undefined}
                    onClick={() =>
                      track("NavClicked", { props: { item: i.key, location: "mobile_menu" } })
                    }
                  >
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={strings.layerx}>
            <p className="lx-sheet-title">{strings.layerx}</p>
            <ul>
              <li>
                <a
                  href={LAYERX_URL}
                  className="lx-sheet-link"
                  onClick={() =>
                    track("NavClicked", { props: { item: "layerx", location: "mobile_menu" } })
                  }
                >
                  {strings.logoMenu.website}
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </dialog>
    </div>
  );
}
