import { classNames } from "@/lib/classNames";

import styles from "./Steps.module.css";

interface StepsProps {
  readonly current: number;

  readonly names: readonly string[];
}

export const Steps = ({ current, names }: StepsProps) => <ol className={styles.steps}>{names.map((name, i) => <li key={name} aria-current={i === current ? "step" : undefined} className={classNames(i < current && styles.past)}>
  <i>{i + 1}</i>
  {name}
</li>)}</ol>;
