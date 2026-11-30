import { TasksPage, tasksMetadata } from "@/components/pages/tasks";

export const metadata = tasksMetadata("en");

export default function Page() {
  return <TasksPage locale="en" />;
}
