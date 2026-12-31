import { classNames } from "@/lib/classNames";

import { Money } from "./Money";

import styles from "./BigAmount.module.css";

interface BigAmountProps {
  readonly isSmall?: boolean;

  readonly amount: number;

  readonly name: string;

  readonly nameLook?: "heading" | "small";
}

export const BigAmount = ({ isSmall = false, amount, name, nameLook }: BigAmountProps) => <div className={styles.big}>
  {nameLook === "heading" ? <h2 className={classNames("muted", styles.heading)}>{name}</h2> : <p className={classNames("muted", nameLook)}>{name}</p>}
  <p className={classNames(styles.amount, isSmall && styles.small)}><Money amount={amount} /></p>
</div>;
