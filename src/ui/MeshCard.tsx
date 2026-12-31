import type { ReactNode } from "react";

import type { Mesh as MeshName } from "@/domain/bank";

import { Mesh } from "./Mesh";

import styles from "./MeshCard.module.css";

interface MeshCardProps {
  readonly detail: string;
  readonly name: string;

  readonly mesh: MeshName;
  readonly note: ReactNode;

  readonly children: ReactNode;
}

export const MeshCard = ({ detail, name, mesh, note, children }: MeshCardProps) => <Mesh className={styles.card} mesh={mesh}>
  <div>
    <p className={styles.name}>{name}</p>
    <p className={styles.detail}>{detail}</p>
  </div>
  <div>
    <p className={styles.amount}>{children}</p>
    <p className={styles.note}>{note}</p>
  </div>
</Mesh>;
