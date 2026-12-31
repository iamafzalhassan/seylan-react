import { classNames } from "@/lib/classNames";

import styles from "./Chip.module.css";

interface ChipProps {
  readonly isWaiting?: boolean;

  readonly children: string;
}

export const Chip = ({ isWaiting = false, children }: ChipProps) => <span className={classNames(styles.chip, isWaiting && styles.waiting)}>{children}</span>;
