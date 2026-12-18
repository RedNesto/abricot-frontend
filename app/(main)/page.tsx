"use client";

import styles from "./page.module.css";
import { getLoginUserData, Task, useApi } from "@/app/api";
import { CalendarIcon, CommentIcon, FolderIcon, MagnifierIcon, TaskIcon } from "@/app/icons";
import { MouseEventHandler, ReactElement, useState } from "react";
import { TaskStatusTag } from "@/components/Tag";

type TasksViewProps = { tasks: Task[] }
type TasksViewBuilder = (props: TasksViewProps) => ReactElement;

const DashboardViews: { icon: ReactElement, label: string, component: TasksViewBuilder }[] = [
  { label: "Liste", icon: TaskIcon, component: ListTasksView },
  { label: "Kanban", icon: CalendarIcon, component: KanbanTasksView },
];

export default function Home() {
  const assignedTasksResponse = useApi(async api => api.dashboard.getAssignedTasks(), null, []);
  const assignedTasks = assignedTasksResponse?.data.tasks ?? [];
  const name = getLoginUserData()?.name;
  const [viewIndex, setViewIndex] = useState(0);

  const onCreateProjectClick: MouseEventHandler = () => {
    // TODO
  };

  return (
    <main>
      <div className={styles.topContainer}>
        <div>
          <h1 className={styles.dashboardTitle}>Tableau de bord</h1>
          <p className={styles.dashboardSubTitle}>Bonjour {name}, voici un aperçu de vos projets et tâches</p>
        </div>
        <div>
          <button onClick={onCreateProjectClick}>+ Créer un projet</button>
        </div>
      </div>

      <div className={`chip-list ${styles.viewChipList}`}>
        {DashboardViews.map((view, index) => {
          return (<button key={index} className={"chip " + (viewIndex == index ? "selected" : "")}
                          onClick={() => setViewIndex(index)}>{view.icon} {view.label}</button>);
        })}
      </div>

      {DashboardViews[viewIndex].component({ tasks: assignedTasks })}
    </main>
  );
}

function formatDate(rawDate: string) {
  return new Date(rawDate).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
}

function TaskCard({ task }: { task: Task }) {
  return (
    <article className={styles.taskCard}>
      <div>
        <h3 className={styles.title}>{task.title}</h3>
        <p className={styles.description}>{task.description}</p>

        <div className={styles.infoBar}>
          <p>{FolderIcon} {task.project.name}</p> | <p>{CalendarIcon} {formatDate(task.dueDate)}</p> | <p>{CommentIcon} {task.comments.length}</p>
        </div>
      </div>

      <div>
        <TaskStatusTag taskStatus={task.status}/>
        <a className={"link-button " + styles.viewButton} href={`/project/${task.projectId}/task/${task.id}`}>Voir</a>
      </div>
    </article>
  );
}

function ListTasksView({ tasks }: TasksViewProps) {
  return (
    <section className="main-container">
      <div className={styles.assignedTasksTopContainer}>
        <div>
          <h2 className={styles.assignedTasksTitle}>Mes tâches assignées</h2>
          <p className={"sub-header " + styles.assignedTasksSubTitle}>Par ordre de priorité</p>
        </div>

        <div className={styles.searchBar}>
          <input type="text" placeholder="Rechercher une tâche"/>
          {MagnifierIcon}
        </div>
      </div>

      <div className={styles.listTasksViewContainer}>
        {tasks.map(task => <TaskCard key={task.id} task={task}/>)}
      </div>
    </section>
  );
}

function KanbanTasksView() {
  return (<p>TODO</p>);
}
