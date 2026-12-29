"use client";

import styles from "./layout.module.css";
import { getLoginUserData } from "@/app/api";
import { CalendarIcon, TaskIcon } from "@/app/icons";
import { MouseEventHandler, ReactElement, useState } from "react";
import { redirect, usePathname } from "next/navigation";
import { EditProjectDialog } from "@/app/(main)/projects/page";

const DashboardViews: { icon: ReactElement, label: string, route: string }[] = [
  { label: "Liste", icon: TaskIcon, route: "/dashboard/list" },
  { label: "Kanban", icon: CalendarIcon, route: "/dashboard/kanban" },
];

export default function Home({ taskView }: LayoutProps<"/dashboard">) {
  const name = getLoginUserData()?.name;
  const pathname = usePathname();
  const [isCreatingProject, setIsCreatingProject] = useState(false);

  const onCreateProjectClick: MouseEventHandler = () => {
    setIsCreatingProject(true);
  };

  return (
    <main>
      {isCreatingProject ? <EditProjectDialog project={null} onCloseAction={() => setIsCreatingProject(false)}/> : ""}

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
          return (<button key={index} className={"chip " + (view.route == pathname ? "selected" : "")}
                          onClick={() => redirect(view.route)}>{view.icon} {view.label}</button>);
        })}
      </div>

      {taskView}
    </main>
  );
}
