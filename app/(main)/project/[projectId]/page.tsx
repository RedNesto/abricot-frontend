"use client";

import styles from "./page.module.css";
import * as api from "@/app/api";
import {
  CreateTaskRequestData,
  EditTaskRequestData,
  getLoginUserData,
  Project,
  ProjectWithTasks,
  Task,
  TaskComment,
  useApi,
} from "@/app/api";
import { notFound, useParams, useRouter, useSearchParams } from "next/navigation";
import { CalendarIcon, ChevronIcon, EllipsisIcon, LeftArrowIcon, XIcon } from "@/app/icons";
import Link from "next/link";
import { getInitials } from "@/app/utils";
import Tag, { TagKind, TaskStatusInput, TaskStatusTag } from "@/components/Tag";
import SearchInput from "@/components/SearchInput";
import {
  MouseEventHandler,
  Ref,
  RefCallback,
  SubmitEventHandler,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { EditProjectDialog } from "@/app/(main)/projects/page";

export default function ProjectPage() {
  const params = useParams<{ projectId: string }>();
  const query = useSearchParams();
  const router = useRouter();
  const queryTaskId = query.get("taskId");
  const focusedTaskRef: RefCallback<HTMLElement> = (focusedTaskCard) => {
    focusedTaskCard?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const [editingProject, setIsEditingProject] = useState(false);
  const [creatingTask, setIsCreatingTask] = useState(false);

  const [taskStatusFilter, setTaskStatusFilter] = useState("ALL");
  const [searchTerms, setSearchTerms] = useState("");
  const deferredSearchTerms = useDeferredValue(searchTerms, "");

  const getProjectResponse = useApi(async api => api.projects.getProject(params.projectId), null, [params.projectId]);
  const getTasksResponse = useApi(async api => api.tasks.getTasks(params.projectId), null, [params.projectId]);
  const [updatedProject, setUpdatedProject] = useState<ProjectWithTasks | null>(null);

  const project = updatedProject ?? getProjectResponse?.data?.project;
  const [updatedTasks, setUpdatedTasks] = useState<Task[] | null>(null);
  const tasks = updatedTasks ?? getTasksResponse?.data?.tasks;

  const filteredTasks = useMemo(() => {
    if (!tasks) return [];

    const isStatusAll = taskStatusFilter == "ALL";
    return tasks.filter(task => {
      if (!isStatusAll && taskStatusFilter !== task.status) {
        return false;
      }

      // TODO gérer casse + diacritiques, idem dans le dashboard
      if (task.title.includes(searchTerms) || task.description?.includes(searchTerms)) {
        return true;
      }

      return false;
    });
  }, [taskStatusFilter, deferredSearchTerms, tasks]);

  if (getProjectResponse && !getProjectResponse.success) {
    notFound();
  }

  if (!project) return null;

  const onBackButtonClick = () => {
    router.back();
  };

  const onCreateTaskClick = () => {
    setIsCreatingTask(true);
  };

  const onAiClick = () => {
    alert("Cette fonctionnalité n'est pas implémentée"); // TODO
  };

  const updateTask = (updatedTask: Task) => {
    if (!tasks) return;

    const copy = [...tasks];
    const existingIndex = copy.findIndex(task => task.id === updatedTask.id);
    if (existingIndex >= 0) {
      copy[existingIndex] = updatedTask;
    } else {
      copy.push(updatedTask);
    }

    setUpdatedTasks(copy);
  };

  const onEditProjectDialogClose = (project?: Project) => {
    if (project) {
      setUpdatedProject({ ...project, tasks: tasks } as ProjectWithTasks);
    }
    setIsEditingProject(false);
  };

  const onCreateDialogClose = (task?: Task) => {
    if (task) {
      updateTask(task);
    }
    setIsCreatingTask(false);
  };

  return (
    <main>
      {editingProject ? <EditProjectDialog project={project} onCloseAction={onEditProjectDialogClose}/> : ""}
      {creatingTask ? <EditTaskDialog project={project} task={null} onCloseAction={onCreateDialogClose}/> : ""}
      <div className={styles.topContainer}>
        <div>
          <button className={"icon-button " + styles.backButton} aria-label="Retour"
                  onClick={onBackButtonClick}>{LeftArrowIcon}</button>
          <div className={styles.projectInfoContainer}>
            <div className={styles.projectNameContainer}>
              <h1 className={styles.projectName}>{project.name}</h1>
              <Link className={styles.editProject} href="" onClick={() => setIsEditingProject(true)}>Modifier</Link>
            </div>
            <p className={styles.projectDescription}>{project.description}</p>
          </div>
        </div>

        <div className={styles.topButtonBar}>
          <button onClick={onCreateTaskClick}>Créer une tâche</button>
          {/*TODO <button onClick={onAiClick} className={styles.aiButton}>{AiIcon} IA</button>*/}
        </div>
      </div>

      <section className={styles.contributors}>
        <div className={styles.contributorsHeader}>
          <h2>Contributeurs</h2>
          <p>{project.members.length} personnes</p>
        </div>

        <ul className={styles.contributorList}>
          <li>
            <div className={styles.memberCircle + " " + styles.ownerCircle}
                 title={project.owner.name + "(Propriétaire)"}>{getInitials(project.owner.name)}</div>
            <Tag kind={TagKind.BrandOrange}>Propriétaire</Tag>
          </li>
          {project.members.map(member => (
            <li key={member.id}>
              <div className={styles.memberCircle}>{getInitials(member.user.name)}</div>
              <Tag kind={TagKind.Grey}>{member.user.name}</Tag>
            </li>
          ))}
        </ul>
      </section>

      <section className="main-container">
        <div className={styles.tasksHeader}>
          <div className={styles.titleAndDescription}>
            <h2>Tâches</h2>
            <p>Par ordre de priorité</p>
          </div>

          <div className={styles.searchBar}>
            {/* TODO dropdown custom stylisé */}
            <select name="taskStatus" aria-label="Statut de la tâche" value={taskStatusFilter}
                    onChange={e => setTaskStatusFilter(e.target.value)}>
              <option value="ALL">Statut</option>
              <option value="TODO">À faire</option>
              <option value="IN_PROGRESS">En cours</option>
              <option value="DONE">Terminée</option>
              <option value="CANCELLED">Annulée</option>
            </select>
            <SearchInput placeholder="Rechercher une tâche" value={searchTerms} onChangeAction={setSearchTerms}/>
          </div>
        </div>

        <div className={styles.tasksList}>
          {filteredTasks.map(task => (<TaskCard key={task.id} task={task} project={project}
                                                updateTaskAction={updateTask}
                                                ref={queryTaskId === task.id ? focusedTaskRef : null}
                                                defaultExpandComments={queryTaskId === task.id}/>))}
        </div>
      </section>
    </main>
  );
}

function TaskCard({ task, project, updateTaskAction, defaultExpandComments = false, ref = null }: {
  task: Task,
  project: Project,
  updateTaskAction: (task: Task) => void,
  defaultExpandComments?: boolean,
  ref?: Ref<HTMLElement>,
}) {
  const dueDateField = useMemo(() => {
    if (!task.dueDate) return null;

    const dueDate = new Date(task.dueDate);
    const now = new Date();

    const formatOptions: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };
    if (dueDate.getFullYear() !== now.getFullYear()) {
      formatOptions.year = "numeric";
    }

    const formattedDueDate = dueDate.toLocaleString("fr-FR", formatOptions);
    return (
      <p className={styles.taskField}>Échéance : <span
        className={styles.taskFieldValue}>{CalendarIcon} {formattedDueDate}</span></p>
    );
  }, [task.dueDate]);

  const [comments, setComments] = useState(task.comments);
  const [commentsExpanded, setCommentsExpanded] = useState(defaultExpandComments);
  const [commentInput, setCommentInput] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const onEditClick: MouseEventHandler = () => {
    setIsEditing(true);
  };

  const maxCommentLength = 2000;
  const canSubmitComment = useMemo(() => {
    let trimmedComment = commentInput.trim();
    return trimmedComment.length > 0 && trimmedComment.length <= maxCommentLength;
  }, [commentInput]);

  const onSubmit: SubmitEventHandler = async e => {
    e.preventDefault();

    if (!canSubmitComment) {
      return;
    }

    const createCommentResponse = await api.comments.createComment(task.projectId, task.id, { content: commentInput });
    if (!createCommentResponse.success) {
      alert("Le commentaire n'a pas pu être envoyé : " + createCommentResponse.message);
      return;
    }

    setCommentInput("");
    setComments(comments.concat([createCommentResponse.data.comment]));
  };

  const onEditDialogClose = (task?: Task) => {
    if (task) {
      updateTaskAction(task);
    }
    setIsEditing(false);
  };

  return (
    <article className={styles.taskCard} ref={ref}>
      {isEditing ? <EditTaskDialog task={task} project={project} onCloseAction={onEditDialogClose}/> : null}

      <div className={styles.headerAndEditButton}>
        <div className={styles.header}>
          <div className={styles.titleAndStatus}>
            <h3>{task.title}</h3>
            <TaskStatusTag taskStatus={task.status}/>
          </div>
          <p className={styles.description}>{task.description}</p>
        </div>
        <button className={"icon-button " + styles.taskOptionsButton} onClick={onEditClick}>{EllipsisIcon}</button>
      </div>

      {dueDateField}

      <div className={styles.assigneeListField}>
        <p className={styles.taskField}>Assignée à : </p>
        <ul className={styles.assigneeList}>
          {task.assignees.map(member => (
            <li key={member.id}>
              <div className={styles.memberCircle}>{getInitials(member.user.name)}</div>
              <Tag kind={TagKind.Grey}>{member.user.name}</Tag>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.separator}/>

      <div className={styles.commentsHeader} onClick={() => setCommentsExpanded(!commentsExpanded)}>
        <p>Commentaires ({comments.length})</p>
        <div style={{ rotate: commentsExpanded ? "180deg" : undefined }}>{ChevronIcon}</div>
      </div>

      {commentsExpanded && (
        <div className={styles.commentsList}>
          {comments.map(comment => (<TaskCardComment key={comment.id} comment={comment}/>))}
          <form className={styles.comment} onSubmit={onSubmit}>
            <div
              className={styles.memberCircle + " " + styles.ownerCircle}>{getInitials(getLoginUserData()?.name)}</div>
            <div className={styles.formContent}>
              <div className={styles.commentContents}>
                <textarea placeholder="Ajouter un commentaire" value={commentInput}
                          maxLength={maxCommentLength} minLength={1}
                          onChange={e => setCommentInput(e.target.value)}/>
              </div>
              <input type="submit" value="Envoyer" disabled={!canSubmitComment}/>
            </div>
          </form>
        </div>
      )}
    </article>
  );
}

function TaskCardComment({ comment }: { comment: TaskComment }) {
  const creationDate = new Date(comment.createdAt);
  const now = new Date();
  const dateFormatOptions: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };
  if (now.getFullYear() !== creationDate.getFullYear()) {
    dateFormatOptions.year = "numeric";
  }

  const formattedDate = creationDate.toLocaleDateString("fr-FR", dateFormatOptions);
  const formattedTime = creationDate.toLocaleTimeString("fr-FR", { timeStyle: "short" });

  let memberCircleStyle = styles.memberCircle;
  if (getLoginUserData()?.id === comment.authorId) {
    memberCircleStyle += " " + styles.ownerCircle;
  }

  return (
    <article className={styles.comment}>
      <div className={memberCircleStyle}>{getInitials(comment.author.name)}</div>
      <div className={styles.commentContents}>
        <div className={styles.commentHeader}>
          <p className={styles.commentAuthor}>{comment.author.name}</p>
          <p className={styles.commentDate}>{formattedDate}, {formattedTime}</p>
        </div>
        <p className={styles.commentText}>{comment.content}</p>
      </div>
    </article>
  );
}

function isoToFormDate(date: string | null | undefined) {
  if (!date) {
    return date;
  }

  return date.substring(0, 10);
}

function defaultDueDate(daysToAdd: number = 7) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + daysToAdd);
  return isoToFormDate(date.toISOString());
}

function EditTaskDialog({ task, project, onCloseAction }: {
  task: Task | null,
  project: Project,
  onCloseAction: (task?: Task) => void
}) {
  const dialogRootRef = useRef<HTMLDialogElement>(null);

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [dueDate, setDueDate] = useState(() => isoToFormDate(task?.dueDate) ?? defaultDueDate()!);
  const [assignees, setAssignees] = useState(() => task?.assignees?.map(assignee => assignee.userId)) ?? [];
  const [status, setStatus] = useState(task?.status ?? "TODO");

  const setAssigneesFromOptions = (options: HTMLCollectionOf<HTMLOptionElement>) => {
    const assignees: string[] = [];
    for (let i = 0; i < options.length; i++) {
      assignees.push(options.item(i)!.value);
    }

    setAssignees(assignees);
  };

  useEffect(() => {
    const dialogRoot = dialogRootRef.current;
    dialogRoot?.showModal();
    dialogRoot?.getElementsByTagName("input")?.[0]?.focus();
  }, []);

  const onFormSubmit: SubmitEventHandler = async (e) => {
    e.preventDefault();

    const editData: EditTaskRequestData = {};
    if (title.trim().length > 0) {
      editData.title = title.trim();
    }

    if (description.trim().length > 0) {
      editData.description = description.trim();
    }

    editData.dueDate = new Date(dueDate).toISOString();
    editData.assigneeIds = assignees;
    editData.status = status;

    if (task) {
      const editTaskResponse = await api.tasks.editTask(project.id, task.id, editData);
      if (!editTaskResponse.success) {
        alert("Impossible de modifier la tâche : " + editTaskResponse.message);
        return;
      }

      onCloseAction(editTaskResponse.data.task);
    } else {
      const createTaskResponse = await api.tasks.createTask(project.id, editData as CreateTaskRequestData);
      if (!createTaskResponse.success) {
        alert("Impossible de créer la tâche : " + createTaskResponse.message);
        return;
      }

      onCloseAction(createTaskResponse.data.task);
    }
  };

  return createPortal(
    <dialog ref={dialogRootRef} closedby="any" onClose={() => onCloseAction()}>
      <button className="close-dialog-button" onClick={() => onCloseAction()}>{XIcon}</button>

      <h1>Modifier</h1>

      <form className="form" onSubmit={onFormSubmit}>
        <label>Titre*<br/>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)}/>
        </label>

        <label>Description<br/>
          <input type="text" value={description} onChange={e => setDescription(e.target.value)}/>
        </label>

        <label>Échéance<br/>
          <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}/>
        </label>

        <label>Assignée à<br/>
          {/* TODO à styliser */}
          <select multiple={true} value={assignees}
                  onChange={e => setAssigneesFromOptions(e.target.selectedOptions)}>
            <option value={project.ownerId}>{project.owner.name}</option>
            {project.members.map(member => (
              <option key={member.id} value={member.userId}>{member.user.name}</option>
            ))}
          </select>
        </label>

        <TaskStatusInput allowedStatuses={["TODO", "IN_PROGRESS", "DONE"]} value={status} onValueChange={setStatus}/>

        <input type="submit" value="Enregistrer"/>
      </form>
    </dialog>,
    document.body,
  );
}
