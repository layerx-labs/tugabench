"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { type PlausibleEvents, useAnalytics } from "@/lib/analytics";

/**
 * A link that sends a typed Plausible event on click, for server components (the footer).
 * Internal paths go through next/link; absolute URLs are plain anchors.
 */
export function TrackedLink<E extends keyof PlausibleEvents>({
  href,
  event,
  props,
  children,
  label,
  newTab = false,
}: {
  href: string;
  event: E;
  props: PlausibleEvents[E];
  children: ReactNode;
  label?: string;
  newTab?: boolean;
}) {
  const track = useAnalytics();
  // `props` is already checked against `event` by the signature; the cast only bridges
  // next-plausible's conditional tuple type, which TypeScript can't resolve for a generic `E`.
  const send = track as (e: E, o: { props: PlausibleEvents[E] }) => void;
  const onClick = () => send(event, { props });
  if (href.startsWith("/")) {
    return (
      <Link href={href} aria-label={label} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      aria-label={label}
      onClick={onClick}
      {...(newTab ? { target: "_blank", rel: "noopener" } : {})}
    >
      {children}
    </a>
  );
}
