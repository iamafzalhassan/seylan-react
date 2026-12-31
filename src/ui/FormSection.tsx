import type { ReactNode } from "react";

import styles from "./FormSection.module.css";

interface FormSectionProps {
  readonly title: string;

  readonly children: ReactNode;
}

export const FormSection = ({ title, children }: FormSectionProps) => <fieldset className={styles.section}>
  <legend>{title}</legend>
  {children}
</fieldset>;
