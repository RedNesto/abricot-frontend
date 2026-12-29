"use client";

import styles from "./page.module.css";
import * as api from "@/app/api";
import { CreateProjectRequestData, EditProjectRequestData, Project, PublicUser, useApi } from "@/app/api";
import { TeamIcon, XIcon } from "@/app/icons";
import { getInitials } from "@/app/utils";
import Tag, { TagKind } from "@/components/Tag";
import Link from "next/link";
import { SubmitEventHandler, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import UserSelect from "@/components/UserSelect";

export default function ProjectsPage() {
  const [updateCounter, setUpdateCounter] = useState(0);
  const getProjectsResponse = useApi(async api => api.projects.getProjects(), null, [updateCounter]);
  const sortedProjects = getProjectsResponse?.data.projects.sort((a, b) => a.name.localeCompare(b.name));
  const [isCreatingProject, setIsCreatingProject] = useState(false);

  const onCreateProjectClick = () => {
    setIsCreatingProject(true);
  };

  const onProjectCreated = () => {
    setIsCreatingProject(false);
    setUpdateCounter(updateCounter + 1);
  };

  return (
    <main>
      {isCreatingProject ? <EditProjectDialog project={null} onCloseAction={onProjectCreated}/> : ""}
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
        {sortedProjects?.map((project) => (<ProjectCard key={project.id} projectId={project.id}/>))}
      </div>
    </main>
  );
}

function ProjectCard({ projectId }: { projectId: string }) {
  // Il est nécessaire de faire une requête par projet parce que GET /dashboard/projects-with-tasks n'inclut pas les membres...
  const getFullProjectDataResponse = useApi(async api => await api.projects.getProject(projectId), null, [projectId]);
  const project = getFullProjectDataResponse?.data.project;
  if (!project) {
    return null;
  }

  const members = project?.members;
  const tasks = project?.tasks ?? [];

  const completedTasksCount = tasks
    .filter(task => task.status == "DONE" || task.status == "CANCELLED")
    .length;
  const projectProgress = completedTasksCount / tasks.length;
  const formattedProjectProgress = (projectProgress * 100).toLocaleString("fr-FR", { maximumFractionDigits: 0 });
  return (
    <article className={styles.projectCard}>
      <Link href={`/project/${project.id}`}>
        <h2 className={styles.title}>{project.name}</h2>
        <p className={styles.description}>{project.description}</p>
      </Link>

      {isNaN(projectProgress) ? "" : <div className={styles.progress}>
        <div>
          <p className={styles.progressLabel}>Progression <span className={styles.progressPercent}>{formattedProjectProgress}%</span></p>

        </div>
        <progress value={projectProgress}/>
        <p className={styles.progressCaption}>{completedTasksCount} / {tasks.length} tâches terminées</p>
      </div>}

      <div>
        <p className={styles.teamLabel}>{TeamIcon} Équipe ({(members?.length ?? 0) + 1})</p>

        <div className={styles.teamList}>
          <div className={styles.ownerCircle + " " + styles.memberCircle}
               title={project.owner.name + " (Propriétaire)"}>{getInitials(project.owner.name)}</div>
          <Tag kind={TagKind.BrandOrange}>Propriétaire</Tag>

          <div className={styles.memberList}>
            {members?.map(member => (
              <div key={member.id} className={styles.memberCircle}
                   title={member.user.name ?? undefined}>{getInitials(member.user.name)}</div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export function EditProjectDialog({ project, onCloseAction }: {
  project: Project | null,
  onCloseAction: (project?: Project) => void
}) {
  const dialogRootRef = useRef<HTMLDialogElement>(null);

  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [contributors, setContributors] = useState(() => project?.members?.map(member => member.user) ?? []);

  useEffect(() => {
    const dialogRoot = dialogRootRef.current;
    dialogRoot?.showModal();
    dialogRoot?.getElementsByTagName("input")?.[0]?.focus();
  }, []);

  const onFormSubmit: SubmitEventHandler = async (e) => {
    e.preventDefault();

    const editData: EditProjectRequestData = {};
    if (name.trim().length > 0) {
      editData.name = name.trim();
    }

    if (description.trim().length > 0) {
      editData.description = description.trim();
    }

    if (project) {
      const oldContributors = project.members;
      const newContributors = contributors;

      const contributorsToAdd: PublicUser[] = [];
      const contributorsToRemove: PublicUser[] = [];

      for (const oldContributor of oldContributors) {
        if (oldContributor.user.id !== project.ownerId && !newContributors.find(u => u.id === oldContributor.user.id)) {
          contributorsToRemove.push(oldContributor.user);
        }
      }

      for (const newContributor of newContributors) {
        if (newContributor.id !== project.ownerId && !oldContributors.find(m => m.user.id === newContributor.id)) {
          contributorsToAdd.push(newContributor);
        }
      }

      if (contributorsToAdd.length > 0) {
        for (const contributor of contributorsToAdd) {
          const addContributorResponse = await api.projects.addContributor(project.id, { email: contributor.email });
          if (!addContributorResponse.success) {
            alert(`Impossible d'ajouter le contributeur ${contributor.name} (${contributor.email}) : ${addContributorResponse.message}`);
          }
        }
      }

      if (contributorsToRemove.length > 0) {
        for (const contributor of contributorsToRemove) {
          const removeContributorResponse = await api.projects.removeContributor(project.id, contributor.id);
          if (!removeContributorResponse.success) {
            alert(`Impossible de retirer un contributeur ${contributor.name} (${contributor.email}) : ${removeContributorResponse.message}`);
          }
        }
      }

      const editProjectResponse = await api.projects.editProject(project.id, editData);
      if (!editProjectResponse.success) {
        alert("Impossible de modifier le projet : " + editProjectResponse.message);
        return;
      }

      onCloseAction(editProjectResponse.data.project);
    } else {
      const createData = editData as CreateProjectRequestData;
      createData.contributors = contributors?.map(u => u.email);
      const createProjectResponse = await api.projects.createProject(createData);
      if (!createProjectResponse.success) {
        alert("Impossible de créer le projet : " + createProjectResponse.message);
        return;
      }

      onCloseAction(createProjectResponse.data.project);
    }
  };

  let onSearchAction = async (query: string) => {
    const queryResponse = await api.users.search(query);
    if (queryResponse.success) {
      return queryResponse.data.users.map(user => {
        if (user.id === project?.ownerId) {
          return { ...user, forced: false };
        }

        return user;
      });
    }

    return [];
  };

  return createPortal(
    <dialog ref={dialogRootRef} closedby="any" onClose={() => onCloseAction()}>
      <button className="close-dialog-button" onClick={() => onCloseAction()}>{XIcon}</button>

      <h1>Modifier</h1>

      <form className="form" onSubmit={onFormSubmit}>
        <label>Titre*<br/>
          <input type="text" value={name} onChange={e => setName(e.target.value)}/>
        </label>

        <label>Description<br/>
          <input type="text" value={description} onChange={e => setDescription(e.target.value)}/>
        </label>

        <label>Contributeurs<br/>
          <UserSelect onSearchAction={onSearchAction} selectedUsers={contributors}
                      setSelectedUsersAction={setContributors}/>
        </label>

        <input type="submit" value="Ajouter un projet"/>
      </form>
    </dialog>,
    document.body,
  );
}

