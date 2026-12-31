import type { ReactNode } from "react";

import { classNames } from "@/lib/classNames";

import styles from "./Stats.module.css";

interface StatsProps {
  readonly isRaised?: boolean;

  readonly children: ReactNode;
}

interface StatProps {
  readonly name: string;

  readonly detail?: ReactNode;

  readonly children: ReactNode;
}

export const Stats = ({ isRaised = false, children }: StatsProps) => <dl className={classNames(styles.stats, isRaised && styles.raised)}>{children}</dl>;

export const Stat = ({ name, detail, children }: StatProps) => <div className={styles.stat}>
  <dt className="small muted">{name}</dt>
  <dd>{children}</dd>
  {detail && <dd className="small muted">{detail}</dd>}
</div>;
