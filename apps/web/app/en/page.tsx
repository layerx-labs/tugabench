import { HomePage, homeMetadata } from "@/components/pages/simple";

export const metadata = homeMetadata("en");

export default function Page() {
  return <HomePage locale="en" />;
}
