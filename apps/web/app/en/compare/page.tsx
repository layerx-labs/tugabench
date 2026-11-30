import { ComparePage, compareMetadata } from "@/components/pages/simple";

export const metadata = compareMetadata("en");

export default function Page() {
  return <ComparePage locale="en" />;
}
