import { Icon, type IconName } from "./Icon";

import styles from "./Ticks.module.css";

interface TicksProps {
  readonly items: readonly string[];

  readonly icon?: IconName;
}

export const Ticks = ({ items, icon = "check" }: TicksProps) => <ul className={styles.ticks}>{items.map((item) => <li key={item}>
  <Icon name={icon} size={17} />
  <span>{item}</span>
</li>)}</ul>;
