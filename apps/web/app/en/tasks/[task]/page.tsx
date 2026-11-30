import { TaskPage, taskMetadata, taskStaticParams } from "@/components/pages/task";

export const dynamicParams = false;

export function generateStaticParams() {
  return taskStaticParams();
}

type Props = { params: Promise<{ task: string }> };

export async function generateMetadata({ params }: Props) {
  return taskMetadata("en", (await params).task);
}

export default async function Page({ params }: Props) {
  return <TaskPage locale="en" task={(await params).task} />;
}
