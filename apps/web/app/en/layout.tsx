import type { Viewport } from "next";
import type { ReactNode } from "react";
import { SiteDocument } from "@/components/site-document";
import { rootMetadata, viewport as siteViewport } from "@/lib/metadata";
import "../globals.css";

export const viewport: Viewport = siteViewport;
export const metadata = rootMetadata("en");

export default function RootLayout({ children }: { children: ReactNode }) {
  return <SiteDocument locale="en">{children}</SiteDocument>;
}
