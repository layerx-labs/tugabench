import { ItemPage, itemMetadata, itemStaticParams } from "@/components/pages/item";

export const dynamicParams = false;

export function generateStaticParams() {
  return itemStaticParams();
}

type Props = { params: Promise<{ task: string; item: string }> };

export async function generateMetadata({ params }: Props) {
  const { task, item } = await params;
  return itemMetadata("pt", task, item);
}

export default async function Page({ params }: Props) {
  const { task, item } = await params;
  return <ItemPage locale="pt" task={task} item={item} />;
}
