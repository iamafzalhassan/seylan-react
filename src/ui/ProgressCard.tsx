import type { ReactNode } from "react";

import type { Mesh as MeshName } from "@/domain/bank";
import { useTranslation } from "@/i18n/LanguageProvider";
import { classNames } from "@/lib/classNames";

import { Mesh } from "./Mesh";
import { Meter } from "./Meter";
import { Money } from "./Money";

import styles from "./ProgressCard.module.css";

interface ProgressCardProps {
  readonly isOff?: boolean;

  readonly percent: number;
  readonly reached: number;
  readonly total: number;

  readonly name: string;
  readonly progressText: string;

  readonly actions: ReactNode;
  readonly detail?: string;
  readonly mesh: MeshName;
  readonly status?: string;

  readonly children?: ReactNode;
}

interface ProgressCardsProps {
  readonly size?: "large" | "small";

  readonly children: ReactNode;
}

export const ProgressCards = ({ size = "small", children }: ProgressCardsProps) => <div className={styles[size]}>{children}</div>;

export function ProgressCard({ isOff = false, percent, reached, total, name, progressText, actions, detail, mesh, status, children }: ProgressCardProps) {
  const { t } = useTranslation();

  return <article className={styles.card}>
    <Mesh className={classNames(styles.top, isOff && styles.off)} mesh={mesh}>
      <div>
        <h2>{name}</h2>
        {detail && <p className="small">{detail}</p>}
      </div>
      {status ? <p className="small">{status}</p> : <p className={styles.percent}>{`${percent}%`}</p>}
    </Mesh>
    <div className={styles.body}>
      <p><strong><Money amount={reached} /></strong> <span className="muted">{t("of")} <Money amount={total} /></span></p>
      <Meter label={progressText} percent={percent} />
      {children && <div className={styles.extra}>{children}</div>}
      <div className={styles.actions}>{actions}</div>
    </div>
  </article>;
}
