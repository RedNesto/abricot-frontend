"use client";

import { useApi } from "@/app/api";

export default function Home() {
  const assignedTasksResponse = useApi(async api => api.dashboard.getAssignedTasks(), null, []);
  return (
    <main><p>{assignedTasksResponse?.data.tasks.length} tâches assignées</p></main>
  );
}
