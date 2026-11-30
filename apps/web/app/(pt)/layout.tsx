import type { ReactNode } from "react";
import { SiteDocument } from "@/components/site-document";
import { rootMetadata } from "@/lib/metadata";
import "../globals.css";

export const metadata = rootMetadata("pt");

export default function RootLayout({ children }: { children: ReactNode }) {
  return <SiteDocument locale="pt">{children}</SiteDocument>;
}
