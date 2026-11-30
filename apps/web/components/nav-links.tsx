"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({
  items,
  homeHref,
  label,
}: {
  items: { href: string; label: string }[];
  homeHref: string;
  label: string;
}) {
  const path = usePathname() ?? "/";
  const norm = (p: string) => (p.endsWith("/") ? p : `${p}/`);
  return (
    <nav aria-label={label} className="-mx-1 flex flex-wrap gap-1 text-sm">
      {items.map((i) => {
        const active =
          i.href === homeHref ? norm(path) === homeHref : norm(path).startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? "page" : undefined}
            className={`rounded px-2 py-1 ${active ? "bg-accent-soft font-medium text-accent" : "text-muted hover:bg-surface-2 hover:text-fg"}`}
          >
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
