import type { ReactNode } from "react";

import { classNames } from "@/lib/classNames";

import styles from "./FormActions.module.css";

interface FormActionsProps {
  readonly align?: "end" | "start";

  readonly children: ReactNode;
}

export const FormActions = ({ align = "start", children }: FormActionsProps) => <div className={classNames(styles.actions, align === "end" && styles.end)}>{children}</div>;
