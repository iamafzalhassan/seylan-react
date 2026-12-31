import { formatMoney } from "@/domain/money";

import styles from "./Money.module.css";

interface MoneyProps {
  readonly amount: number;

  readonly prefix?: string | undefined;
}

export function Money({ amount, prefix = "LKR " }: MoneyProps) {
  const [whole, cents] = formatMoney(amount).split(".");

  return <span className="money">
    {prefix}
    {whole}
    <span className={styles.cents}>.{cents}</span>
  </span>;
}
