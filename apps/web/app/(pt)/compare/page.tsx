import { ComparePage, compareMetadata } from "@/components/pages/simple";

export const metadata = compareMetadata("pt");

export default function Page() {
  return <ComparePage locale="pt" />;
}
