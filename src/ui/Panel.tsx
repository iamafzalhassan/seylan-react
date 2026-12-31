import type { ReactNode } from "react";

import { classNames } from "@/lib/classNames";

import styles from "./Panel.module.css";

interface PanelProps {
  readonly className?: string | undefined;
  readonly label?: string;

  readonly children: ReactNode;
}

interface PanelHeadProps {
  readonly title: string;

  readonly detail?: ReactNode;

  readonly children?: ReactNode;
}

export const Panel = ({ className, label, children }: PanelProps) => <section aria-label={label} className={classNames("stack", styles.panel, className)}>{children}</section>;

export const PanelHead = ({ title, detail, children }: PanelHeadProps) => <div className={styles.head}>
  <div>
    <h2>{title}</h2>
    {detail && <p className="small muted">{detail}</p>}
  </div>
  {children}
</div>;
