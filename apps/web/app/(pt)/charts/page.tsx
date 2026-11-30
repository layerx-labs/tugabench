import { ChartsPage, chartsMetadata } from "@/components/pages/simple";

export const metadata = chartsMetadata("pt");

export default function Page() {
  return <ChartsPage locale="pt" />;
}
