import { type CSSProperties, useId } from "react";

import styles from "./RangeField.module.css";

interface RangeFieldProps {
  readonly max: number;
  readonly min: number;
  readonly step: number;
  readonly value: number;

  readonly label: string;
  readonly text: string;

  readonly onChange: (value: number) => void;
}

export function RangeField({ max, min, step, value, label, text, onChange }: RangeFieldProps) {
  const id = useId();

  const filled = { "--at": (value - min) / (max - min) * 100 } as CSSProperties;

  return <div className={styles.row}>
    <div className={styles.head}>
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{text}</output>
    </div>
    <input aria-valuetext={text} className={styles.range} id={id} max={max} min={min} onChange={(event) => onChange(Number(event.target.value))} step={step} style={filled} type="range" value={value} />
  </div>;
}
