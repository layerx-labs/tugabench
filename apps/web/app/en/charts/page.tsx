import { ChartsPage, chartsMetadata } from "@/components/pages/simple";

export const metadata = chartsMetadata("en");

export default function Page() {
  return <ChartsPage locale="en" />;
}
