import type { ReactNode } from "react";

import styles from "./Filters.module.css";

export const Filters = ({ children }: { readonly children: ReactNode }) => <search className={styles.filters}>{children}</search>;
