import type { ReactNode } from "react";

import { classNames } from "@/lib/classNames";

import styles from "./Field.module.css";

interface FieldProps {
  readonly className?: string | undefined;
  readonly error?: string;
  readonly groupLabel?: string;
  readonly hint?: string | undefined;
  readonly inputId?: string;
  readonly title?: string;

  readonly label?: ReactNode;
  readonly role?: "group" | "radiogroup";

  readonly children: ReactNode;
}

export const Field = ({ className, error = "", groupLabel, hint, inputId, title, label, role = "radiogroup", children }: FieldProps) => <div aria-label={groupLabel} className={classNames(styles.field, className)} role={groupLabel ? role : undefined}>
  {label && <label htmlFor={inputId}>{label}</label>}
  {(groupLabel ?? title) && <span aria-hidden="true" className={styles.label}>{groupLabel ?? title}</span>}
  {children}
  {hint && <span className={styles.hint} id={inputId && hintId(inputId)}>{hint}</span>}
  <span className={styles.error} id={inputId && errorId(inputId)} role="alert">{error}</span>
</div>;

const hintId = (inputId: string): string => `${inputId}-hint`;

export const describedBy = (inputId: string, error: string, hint = ""): string | undefined => [hint && hintId(inputId), error && errorId(inputId)].filter(Boolean).join(" ") || undefined;

export const errorId = (inputId: string): string => `${inputId}-error`;
