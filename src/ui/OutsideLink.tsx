import type { ReactNode } from "react";

import styles from "./TextLink.module.css";

interface OutsideLinkProps {
  readonly to: string;

  readonly children: ReactNode;
}

export const OutsideLink = ({ to, children }: OutsideLinkProps) => <a className={styles.link} href={to} rel="noopener noreferrer" target="_blank">{children}</a>;
