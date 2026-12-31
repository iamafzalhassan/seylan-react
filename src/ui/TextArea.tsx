import { type ComponentProps, type ReactNode, useId } from "react";

import { describedBy, Field } from "./Field";

import styles from "./Input.module.css";

interface TextAreaProps extends Omit<ComponentProps<"textarea">, "id"> {
  readonly error?: string;
  readonly hint?: string | undefined;

  readonly label: ReactNode;
}

export function TextArea({ error = "", hint, label, ...rest }: TextAreaProps) {
  const id = useId();

  return <Field error={error} hint={hint} inputId={id} label={label}><textarea maxLength={1000} rows={5} {...rest} aria-describedby={describedBy(id, error, hint)} aria-invalid={error ? true : undefined} className={styles.area} id={id} /></Field>;
}
