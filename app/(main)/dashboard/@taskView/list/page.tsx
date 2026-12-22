"use client";

import styles from "./page.module.css";
import { CalendarIcon, CommentIcon, FolderIcon, MagnifierIcon } from "@/app/icons";
import { TaskStatusTag } from "@/components/Tag";
import { Task, useApi } from "@/app/api";
import Link from "next/link";
import { useState } from "react";

function formatDate(rawDate: string) {
  return new Date(rawDate).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
}

export function TaskCard({ task }: { task: Task }) {
  return (
    <article className={styles.taskCard}>
      <div className={styles.mainText}>
        <div className={styles.statusTag}>
          <h3 className={styles.title}>{task.title}</h3>
          <div><TaskStatusTag taskStatus={task.status}/></div>
        </div>
        <p className={styles.description}>{task.description}</p>
      </div>

      <div className={styles.bottomBar}>
        <div className={styles.infoBar}>
          <p>{FolderIcon} {task.project.name}</p>{task.dueDate ? <> | <p>{CalendarIcon} {formatDate(task.dueDate)}</p></> : ""} | <p>{CommentIcon} {task.comments.length}</p>
        </div>
        <div className={styles.viewButtonWrapper}>
          <Link className={"link-button " + styles.viewButton}
                href={`/project/${task.projectId}/task/${task.id}`}>Voir</Link>
        </div>
      </div>
    </article>
  );
}

export default function ListTasksView() {
  const assignedTasksResponse = useApi(async api => api.dashboard.getAssignedTasks(), null, []);
  const tasks = assignedTasksResponse?.data.tasks ?? [];
  const [searchTerms, setSearchTerms] = useState("");

  return (
    <section className="main-container">
      <div className={styles.assignedTasksTopContainer}>
        <div>
          <h2 className={styles.assignedTasksTitle}>Mes tâches assignées</h2>
          <p className={"sub-header " + styles.assignedTasksSubTitle}>Par ordre de priorité</p>
        </div>

        <div className={styles.searchBar}>
          <input type="text" placeholder="Rechercher une tâche"
                 value={searchTerms} onChange={e => setSearchTerms(e.target.value)}/>
          {MagnifierIcon}
        </div>
      </div>

      <div className={styles.listTasksViewContainer}>
        {tasks.filter(task => task.title.includes(searchTerms) || task.description.includes(searchTerms))
          .map(task => <TaskCard key={task.id} task={task}/>)}
      </div>
    </section>
  );
}
