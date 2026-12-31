import { Icon } from "./Icon";

import styles from "./DoneMark.module.css";

interface DoneMarkProps {
  readonly text: string;
  readonly title: string;

  readonly headingRef: (heading: HTMLHeadingElement | null) => void;
}

export const DoneMark = ({ text, title, headingRef }: DoneMarkProps) => <div className={styles.done}>
  <span className={styles.mark}><Icon name="check" size={28} /></span>
  <h2 ref={headingRef} tabIndex={-1}>{title}</h2>
  <p className="muted">{text}</p>
</div>;
