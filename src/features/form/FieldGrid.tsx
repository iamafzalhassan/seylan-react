import { FieldControl } from "./FieldControl";
import type { FormValues } from "./fields";
import type { FieldsState } from "./useFields";

import styles from "./FieldGrid.module.css";

interface FieldGridProps<Values extends FormValues> {
  readonly form: FieldsState<Values>;
}

export const FieldGrid = <Values extends FormValues>({ form }: FieldGridProps<Values>) => <div className={styles.fields}>{form.fields.map((field) => <FieldControl key={field.kind === "content" ? field.id : field.name} field={field} form={form} />)}</div>;
