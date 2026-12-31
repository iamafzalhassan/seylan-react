import type { ReactNode } from "react";

import styles from "./Empty.module.css";

interface EmptyProps {
  readonly title: string;

  readonly children: ReactNode;
}

export const Empty = ({ title, children }: EmptyProps) => <div className={styles.empty}>
  <h2 className="minor">{title}</h2>
  <p>{children}</p>
</div>;
