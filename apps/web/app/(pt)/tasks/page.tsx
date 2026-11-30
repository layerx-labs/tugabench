import { TasksPage, tasksMetadata } from "@/components/pages/tasks";

export const metadata = tasksMetadata("pt");

export default function Page() {
  return <TasksPage locale="pt" />;
}
