import { ModelPage, modelMetadata, modelStaticParams } from "@/components/pages/model";

export const dynamicParams = false;

export function generateStaticParams() {
  return modelStaticParams();
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  return modelMetadata("en", (await params).id);
}

export default async function Page({ params }: Props) {
  return <ModelPage locale="en" id={(await params).id} />;
}
