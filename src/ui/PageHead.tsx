import type { ReactNode } from "react";

import styles from "./PageHead.module.css";

interface PageHeadProps {
  readonly title: string;

  readonly detail?: string;

  readonly children?: ReactNode;
}

export const PageHead = ({ title, detail, children }: PageHeadProps) => <div className={styles.head}>
  {detail ? <div>
    <h1>{title}</h1>
    <p>{detail}</p>
  </div> : <h1>{title}</h1>}
  {children && <div className={styles.actions}>{children}</div>}
</div>;
