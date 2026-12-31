import type { ReactNode } from "react";

import type { Mesh as MeshName } from "@/domain/bank";
import { classNames } from "@/lib/classNames";

import styles from "./Mesh.module.css";

const RIBBON_OFFSETS = [0, 9, 18, 27, 36] as const;

const RIBBON = RIBBON_OFFSETS.map((offset) => `M${20 + offset} -10C${20 + offset} 90 ${144 + offset} 110 ${144 + offset} 190S${20 + offset} 270 ${20 + offset} 340M${180 - offset} -10C${180 - offset} 90 ${56 - offset} 110 ${56 - offset} 190S${180 - offset} 270 ${180 - offset} 340`).join("");

interface MeshProps {
  readonly className?: string | undefined;

  readonly mesh: MeshName;

  readonly children: ReactNode;
}

export const Mesh = ({ className, mesh, children }: MeshProps) => <div className={classNames(styles.mesh, styles[mesh], className)}>
  <svg aria-hidden="true" className={styles.ribbon} viewBox="0 0 200 320"><path d={RIBBON} strokeWidth="1.1" /></svg>
  {children}
</div>;

export const Swatch = ({ mesh }: { readonly mesh: MeshName }) => <span className={classNames(styles.mesh, styles[mesh], styles.swatch)} />;
