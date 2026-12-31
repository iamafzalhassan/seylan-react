import type { ReactNode } from "react";

import styles from "./Layout.module.css";

interface LayoutProps {
  readonly children: ReactNode;
}

export const Actions = ({ children }: LayoutProps) => <div className={styles.actions}>{children}</div>;

export const Halves = ({ children }: LayoutProps) => <div className={styles.halves}>{children}</div>;

export const Narrow = ({ children }: LayoutProps) => <div className={styles.narrow}>{children}</div>;

export const Pair = ({ children }: LayoutProps) => <div className={styles.pair}>{children}</div>;

export const RowBetween = ({ children }: LayoutProps) => <div className={styles.between}>{children}</div>;

export const Split = ({ children }: LayoutProps) => <div className={styles.split}>{children}</div>;

export const StackUp = ({ children }: LayoutProps) => <div className={styles.stack}>{children}</div>;
