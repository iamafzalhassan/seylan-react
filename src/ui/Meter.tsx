import styles from "./Meter.module.css";

interface MeterProps {
  readonly percent: number;

  readonly label: string;
}

export const Meter = ({ percent, label }: MeterProps) => <div aria-label={label} className={styles.meter} role="img"><i style={{ width: `${Math.min(100, percent)}%` }} /></div>;
