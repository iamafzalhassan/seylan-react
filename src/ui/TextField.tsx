import { type ComponentProps, type ReactNode, useId } from "react";

import { classNames } from "@/lib/classNames";

import { describedBy, Field } from "./Field";

import styles from "./Input.module.css";

interface TextFieldProps extends Omit<ComponentProps<"input">, "id"> {
  readonly isCode?: boolean;

  readonly error?: string;
  readonly hint?: string | undefined;

  readonly label: ReactNode;
}

export function TextField({ isCode = false, error = "", hint, label, ...rest }: TextFieldProps) {
  const id = useId();

  return <Field error={error} hint={hint} inputId={id} label={label}><input autoComplete="off" {...rest} aria-describedby={describedBy(id, error, hint)} aria-invalid={error ? true : undefined} className={classNames(isCode ? styles.code : styles.input, rest.type === "search" && styles.search)} id={id} /></Field>;
}

export const inputClass = styles.input;
