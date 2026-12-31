import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { rankTotals, shareOfTotal } from "@/domain/insights";
import { totalOf } from "@/domain/money";
import { useTranslation } from "@/i18n/LanguageProvider";
import { BigAmount } from "@/ui/BigAmount";
import { Halves } from "@/ui/Layout";
import { List, ListRow } from "@/ui/ListRow";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";

import styles from "./SpendingPage.module.css";

const BIGGEST_SHOWN = 5;

export function SpendingPage() {
  const { showDay, t, tName } = useTranslation();

  const { cardPayments } = useBank();

  const all = totalOf(cardPayments);
  const biggest = [...cardPayments].sort((a, b) => b.amount - a.amount).slice(0, BIGGEST_SHOWN);
  const totals = rankTotals(cardPayments.map(({ amount, category }) => ({ amount, name: category })));

  const most = totals[0]?.amount ?? 1;

  return <FeaturePage name="Spending">
    <Halves>
      <Panel>
        <BigAmount amount={all} name={t("Spent in the last {} days", 30)} />
        <ul className={styles.bars}>{totals.map(({ amount, name }) => <li key={name}>
          <span>{tName(name)}</span>
          <span><Money amount={amount} /> <span className="muted small">{`${shareOfTotal(amount, all)}%`}</span></span>
          <i style={{ width: `${amount / most * 100}%` }} />
        </li>)}</ul>
      </Panel>
      <Panel>
        <h2>{t("Biggest payments")}</h2>
        <List>{biggest.map(({ amount, date, id, name }) => <ListRow key={id} detail={showDay(date)} end={<Money amount={amount} />} title={tName(name)} />)}</List>
      </Panel>
    </Halves>
  </FeaturePage>;
}
