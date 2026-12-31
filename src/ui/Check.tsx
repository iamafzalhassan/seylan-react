import type { ComponentProps } from "react";

import styles from "./Check.module.css";

interface CheckProps extends Omit<ComponentProps<"input">, "children" | "type"> {
  readonly label: string;
}

export const Check = ({ label, ...rest }: CheckProps) => <label className={styles.check}>
  <input {...rest} className={styles.box} type="checkbox" />
  {label}
</label>;
