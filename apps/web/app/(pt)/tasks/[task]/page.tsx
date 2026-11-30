import { TaskPage, taskMetadata, taskStaticParams } from "@/components/pages/task";

export const dynamicParams = false;

export function generateStaticParams() {
  return taskStaticParams();
}

type Props = { params: Promise<{ task: string }> };

export async function generateMetadata({ params }: Props) {
  return taskMetadata("pt", (await params).task);
}

export default async function Page({ params }: Props) {
  return <TaskPage locale="pt" task={(await params).task} />;
}
