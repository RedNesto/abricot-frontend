"use client";

import styles from "./page.module.css";
import { ProjectWithTasks, useApi } from "@/app/api";
import { TeamIcon } from "@/app/icons";
import { getInitials } from "@/app/utils";
import Tag, { TagKind } from "@/components/Tag";
import Link from "next/link";

export default function ProjectsPage() {
  const getProjectsResponse = useApi(async api => api.dashboard.getProjectsWithTasks(), null, []);

  const onCreateProjectClick = () => {
    alert("TODO");
  };

  return (
    <main>
      <div className={styles.topContainer}>
        <div>
          <h1 className={styles.dashboardTitle}>Mes projets</h1>
          <p className={styles.dashboardSubTitle}>Gérez vos projets</p>
        </div>

        <div>
          <button onClick={onCreateProjectClick}>+ Créer un projet</button>
        </div>
      </div>

      <div className={styles.projectsGrid}>
        {getProjectsResponse?.data.projects.map((project) => (<ProjectCard key={project.id} project={project}/>))}
      </div>
    </main>
  );
}

function ProjectCard({ project }: { project: ProjectWithTasks }) {
  // Il est nécessaire de faire une requête par projet parce que GET /dashboard/projects-with-tasks n'inclut pas les membres...
  const getFullProjectDataResponse = useApi(async api => await api.projects.getProject(project.id), null, [project.id]);
  const members = getFullProjectDataResponse?.data.project.members;

  let completedTasksCount = project.tasks
    .filter(task => task.status == "DONE" || task.status == "CANCELLED")
    .length;
  const projectProgress = completedTasksCount / project.tasks.length;
  return (
    <article className={styles.projectCard}>
      <Link href={`/project/${project.id}`}>
        <h2 className={styles.title}>{project.name}</h2>
        <p className={styles.description}>{project.description}</p>
      </Link>

      <div className={styles.progress}>
        <div>
          <p className={styles.progressLabel}>Progression <span className={styles.progressPercent}>{projectProgress * 100}%</span></p>

        </div>
        <progress value={projectProgress}/>
        <p className={styles.progressCaption}>{completedTasksCount} / {project.tasks.length} tâches terminées</p>
      </div>

      <div>
        <p className={styles.teamLabel}>{TeamIcon} Équipe ({(members?.length ?? 0) + 1})</p>

        <div className={styles.teamList}>
          <div className={styles.ownerCircle + " " + styles.memberCircle} title={project.owner.name + " (Propriétaire)"}>{getInitials(project.owner.name)}</div>
          <Tag kind={TagKind.BrandOrange}>Propriétaire</Tag>

          <div className={styles.memberList}>
            {members?.map(member => (
              <div key={member.id} className={styles.memberCircle} title={member.user.name}>{getInitials(member.user.name)}</div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
