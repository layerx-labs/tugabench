"use client";

import Link from "next/link";
import { type ComponentProps, useEffect } from "react";
import { useAnalytics } from "@/lib/analytics";

/** Link to a model page that records where it was opened from (`ModelOpened`). */
export function ModelLink({
  model,
  from,
  ...props
}: ComponentProps<typeof Link> & { model: string; from: string }) {
  const track = useAnalytics();
  return <Link {...props} onClick={() => track("ModelOpened", { props: { model, from } })} />;
}

/** Sends a `404` event with the missing path. */
export function Track404() {
  const track = useAnalytics();
  useEffect(() => {
    track("404", { props: { path: window.location.pathname } });
  }, [track]);
  return null;
}
