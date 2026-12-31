import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Exchange, Mesh, Wallet } from "@/domain/bank";
import { rateOf, toRupees } from "@/domain/currency";
import { useTranslation } from "@/i18n/LanguageProvider";
import { BigAmount } from "@/ui/BigAmount";
import { ButtonLink } from "@/ui/ButtonLink";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { StackUp } from "@/ui/Layout";
import { Money } from "@/ui/Money";
import { MoneyCard } from "@/ui/MoneyCard";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";

import styles from "./WalletsPage.module.css";

const MESHES: readonly Mesh[] = ["ink", "dusk", "rose", "ember"];

interface WalletCardProps {
  readonly mesh: Mesh;
  readonly wallet: Wallet;
}

export function WalletsPage() {
  const { showDay, t } = useTranslation();

  const { exchanges, wallets } = useBank();

  const cellsOf = ({ code, date, other, rate, way }: Exchange) => [way === "buy" ? t("Bought {}", code) : t("Sold {}", code), showDay(date), rate.toFixed(2), <Money key="amount" amount={other} prefix={`${code} `} />];

  return <FeaturePage actions={<ButtonLink look="primary" to="/travel/exchange">{t("Exchange money")}</ButtonLink>} name="Currency wallets">
    <StackUp>
      <Panel>
        <BigAmount amount={wallets.reduce((sum, { balance, code }) => sum + toRupees(balance, code), 0)} name={t("Worth about")} />
        <div className={styles.cards}>{wallets.map((wallet, i) => <WalletCard key={wallet.code} mesh={MESHES[i % MESHES.length] ?? "ink"} wallet={wallet} />)}</div>
      </Panel>
      <Panel>
        <h2>{t("Exchanges")}</h2>
        <DataTable columns={[{ name: t("Exchange") }, { name: t("Date") }, { isLabelled: true, name: t("Rate") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("No exchanges yet")}>{t("Money you change will show up here.")}</Empty>} rows={exchanges.map((exchange, i) => ({ cells: cellsOf(exchange), id: String(exchanges.length - i) }))} />
      </Panel>
      <Note>{t("Sample rates for the design, not today’s real ones.")}</Note>
    </StackUp>
  </FeaturePage>;
}

function WalletCard({ mesh, wallet: { balance, code } }: WalletCardProps) {
  const { t, tName } = useTranslation();

  const worth = <>{t("About")} <Money amount={toRupees(balance, code)} /></>;

  return <MoneyCard amount={balance} detail={code} mesh={mesh} name={tName(rateOf(code).name)} note={worth} prefix={`${code} `} />;
}
