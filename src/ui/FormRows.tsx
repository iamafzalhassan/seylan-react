import type { ComponentProps } from "react";

import styles from "./FormRows.module.css";

export const FormRows = (props: Omit<ComponentProps<"form">, "className">) => <form {...props} autoComplete="off" className={styles.rows} noValidate />;
