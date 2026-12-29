import styles from "./Tag.module.css";
import { TaskStatus } from "@/app/api";
import { ReactNode } from "react";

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
