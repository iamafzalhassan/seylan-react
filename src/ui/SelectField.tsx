import { type ComponentProps, type ReactNode, useId } from "react";

import { errorId, Field } from "./Field";

import styles from "./Select.module.css";

export interface Option<Value extends string = string> {
  readonly label: string;

  readonly value: Value;
}

interface SelectFieldProps extends Omit<ComponentProps<"select">, "children" | "id"> {
  readonly error?: string;

  readonly options: readonly Option[];

  readonly label: ReactNode;
  readonly note?: ReactNode;
}

export function SelectField({ error = "", label, note, options, ...rest }: SelectFieldProps) {
  const id = useId();

  return <Field error={error} inputId={id} label={label}>
    <select {...rest} aria-describedby={error ? errorId(id) : undefined} aria-invalid={error ? true : undefined} className={styles.select} id={id}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
    {note}
  </Field>;
}
