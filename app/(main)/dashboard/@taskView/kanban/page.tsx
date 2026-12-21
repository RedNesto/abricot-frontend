"use client";

import styles from "./page.module.css";
import Tag, { TagKind } from "@/components/Tag";
import { Task, useApi } from "@/app/api";
import { TaskCard } from "@/app/(main)/dashboard/@taskView/list/page";

type KanbanColumn = { label: string, filter: (task: Task) => boolean };

const Columns: KanbanColumn[] = [
  { label: "À faire", filter: task => task.status === "TODO" },
  { label: "En cours", filter: task => task.status === "IN_PROGRESS" },
  { label: "Terminées", filter: task => task.status === "DONE" },
];

export default function KanbanTasksView() {
  const assignedTasksResponse = useApi(async api => api.dashboard.getAssignedTasks(), null, []);
  const tasks = assignedTasksResponse?.data.tasks ?? [];

  const columns = Columns.map(column => {
    const columnTasks = tasks.filter(column.filter);
    return (
      <section key={column.label} className={styles.kanbanColumn}>
        <div className={styles.kanbanColumnHeader}>
          <h2>{column.label}</h2>
          <Tag kind={TagKind.Grey}>{columnTasks.length}</Tag>
        </div>
        <div className={styles.kanbanColumnContent}>{columnTasks.map(task => <TaskCard key={task.id} task={task}/>)}</div>
      </section>
    );
  });

  return (<div className={styles.kanbanBoard}>{columns}</div>);
}
