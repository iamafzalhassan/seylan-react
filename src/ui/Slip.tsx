import type { ReactNode } from "react";

import type { Mesh as MeshName } from "@/domain/bank";

import { Mesh } from "./Mesh";
import { Money } from "./Money";

import styles from "./Slip.module.css";

interface SlipProps {
  readonly amount: number;

  readonly label: string;
  readonly title: string;

  readonly foot?: ReactNode;
  readonly mesh: MeshName;

  readonly children: ReactNode;
}

export const Slip = ({ amount, label, title, foot, mesh, children }: SlipProps) => <aside aria-label={label} className={styles.slip}>
  <Mesh className={styles.top} mesh={mesh}>
    <p>{title}</p>
    <p className={styles.amount}><Money amount={amount} /></p>
  </Mesh>
  <div className={styles.body}>{children}</div>
  {foot && <div className={styles.foot}>{foot}</div>}
</aside>;
