import type { ReactNode } from "react";

import { classNames } from "@/lib/classNames";

import { Icon } from "./Icon";

import styles from "./Note.module.css";

interface NoteProps {
  readonly isWarning?: boolean;

  readonly children: ReactNode;
}

export const Note = ({ isWarning = false, children }: NoteProps) => <p className={classNames(styles.note, isWarning && styles.warn)}>
  <Icon name={isWarning ? "alert" : "info"} />
  <span>{children}</span>
</p>;
