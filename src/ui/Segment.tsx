import type { ComponentProps } from "react";

import { classNames } from "@/lib/classNames";

import type { Option } from "./SelectField";

import styles from "./Segment.module.css";

interface SegmentProps extends Omit<ComponentProps<"input">, "checked" | "children" | "onChange" | "type" | "value"> {
  readonly isWrapped?: boolean;

  readonly label: string;
  readonly value: string;

  readonly options: readonly Option[];

  readonly onPick: (value: string) => void;
}

export const Segment = ({ isWrapped = false, label, value, options, onPick, ...rest }: SegmentProps) => <div aria-label={label} className={classNames(styles.segment, isWrapped && styles.wrapped)} role="radiogroup">{options.map((option) => <label key={option.value}>
  <input {...rest} checked={option.value === value} onChange={() => onPick(option.value)} type="radio" value={option.value} />
  {option.label}
</label>)}</div>;
