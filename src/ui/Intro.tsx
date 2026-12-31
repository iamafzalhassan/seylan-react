import type { ReactNode } from "react";

import styles from "./Intro.module.css";

export const Intro = ({ children }: { readonly children: ReactNode }) => <p className={styles.intro}>{children}</p>;
