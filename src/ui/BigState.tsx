import type { ReactNode } from "react";

import { classNames } from "@/lib/classNames";

import styles from "./BigState.module.css";

interface BigStateProps {
  readonly text: string;
  readonly title: string;

  readonly mark: ReactNode;
  readonly tone?: "bad" | "good" | "person" | "plain";

  readonly children: ReactNode;
}

export const BigState = ({ text, title, mark, tone = "plain", children }: BigStateProps) => <div className={styles.state}>
  <span className={classNames(styles.mark, styles[tone])}>{mark}</span>
  <h2 aria-live="polite">{title}</h2>
  <p className="muted">{text}</p>
  {children}
</div>;
