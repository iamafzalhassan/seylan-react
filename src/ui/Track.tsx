import { classNames } from "@/lib/classNames";

import styles from "./Track.module.css";

interface TrackProps {
  readonly done: number;

  readonly stages: readonly string[];
}

export const Track = ({ done, stages }: TrackProps) => <ol className={styles.track}>{stages.map((stage, i) => <li key={stage} className={classNames(i < done && styles.done)}>{stage}</li>)}</ol>;
