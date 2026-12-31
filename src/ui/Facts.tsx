import type { ReactNode } from "react";

import styles from "./Facts.module.css";

interface FactProps {
  readonly detail?: ReactNode;
  readonly name: string;

  readonly children: ReactNode;
}

export const Facts = ({ children }: { readonly children: ReactNode }) => <dl className={styles.facts}>{children}</dl>;

export const Fact = ({ detail, name, children }: FactProps) => <div>
  <dt>{name}</dt>
  <dd>
    {children}
    {detail && <small>{detail}</small>}
  </dd>
</div>;
