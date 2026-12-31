import { Link } from "@tanstack/react-router";

import type { Account } from "@/domain/bank";
import { maskNumber } from "@/domain/money";
import { useTranslation } from "@/i18n/LanguageProvider";
import { MoneyCard } from "@/ui/MoneyCard";

import styles from "./AccountCards.module.css";

export const AccountCards = ({ accounts }: { readonly accounts: readonly Account[] }) => <div className={styles.cards}>{accounts.map((account) => <Link key={account.id} className={styles.link} search={{ account: account.id }} to="/accounts/history"><AccountCard account={account} /></Link>)}</div>;

export function AccountCard({ account: { isFixed, balance, mesh, name, number } }: { readonly account: Account }) {
  const { t, tName } = useTranslation();

  return <MoneyCard amount={balance} detail={maskNumber(number)} mesh={mesh} name={tName(name)} note={isFixed ? t("Matures in {} months", 7) : t("Available now")} />;
}
