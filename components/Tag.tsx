import styles from "./Tag.module.css";
import { TaskStatus } from "@/app/api";
import { InputHTMLAttributes, ReactNode } from "react";

export enum TagKind {
  Success = "tagSuccess",
  Error = "tagError",
  Warning = "tagWarning",
  Info = "tagInfo",
  BrandOrange = "tagBrand",
  Grey = "tagGrey",
}

export default function Tag({ kind, children }: { kind: TagKind, children: ReactNode }) {
  return (
    <p className={styles.tag + " " + styles[kind]}>{children}</p>
  );
}

export function TaskStatusTag({ taskStatus }: { taskStatus: TaskStatus }) {
  switch (taskStatus) {
    case "TODO":
      return (<Tag kind={TagKind.Error}>À faire</Tag>);
    case "IN_PROGRESS":
      return (<Tag kind={TagKind.Warning}>En cours</Tag>);
    case "DONE":
      return (<Tag kind={TagKind.Success}>Terminée</Tag>);
    case "CANCELLED":
      return (<Tag kind={TagKind.Error}>Annulée</Tag>);
  }

  throw new Error(`TaskStatus inconnu : ${taskStatus}`);
}

export function TagRadioInput({ kind, children, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, keyof {
  type: string,
  className: string
}> & { value: string, kind: TagKind, children: ReactNode }) {
  return (
    <label className={styles.tag + " " + styles[kind]}>
      <input type="radio" {...props}/>{children}
    </label>
  )
}

export function TaskStatusRadioInput({ taskStatus, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, keyof {
  type: string,
  className: string
}> & { taskStatus: TaskStatus }) {
  switch (taskStatus) {
    case "TODO":
      return (<TagRadioInput {...props} value={taskStatus} kind={TagKind.Error}>À faire</TagRadioInput>);
    case "IN_PROGRESS":
      return (<TagRadioInput {...props} value={taskStatus} kind={TagKind.Warning}>En cours</TagRadioInput>);
    case "DONE":
      return (<TagRadioInput {...props} value={taskStatus} kind={TagKind.Success}>Terminée</TagRadioInput>);
    case "CANCELLED":
      return (<TagRadioInput {...props} value={taskStatus} kind={TagKind.Error}>Annulée</TagRadioInput>);
  }

  throw new Error(`TaskStatus inconnu : ${taskStatus}`);
}

export function TaskStatusInput({ allowedStatuses, value, onValueChange }: {
  allowedStatuses: TaskStatus[],
  value: TaskStatus,
  onValueChange: (status: TaskStatus) => void
}) {
  return (
    <fieldset className="tag-group">
      <legend>Statut</legend>
      {
        allowedStatuses.map(status =>
          <TaskStatusRadioInput key={status} defaultChecked={status === value} name="status" taskStatus={status} value={status}
                                onChange={e => onValueChange(e.target.value as TaskStatus)}/>
        )
      }
    </fieldset>
  )
}
