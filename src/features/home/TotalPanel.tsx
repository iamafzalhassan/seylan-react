import { useBank } from "@/api/queries";
import { usePreferences } from "@/app/PreferencesProvider";
import { today } from "@/domain/day";
import { moneyByMonth, type MonthMoney } from "@/domain/insights";
import { useTranslation } from "@/i18n/LanguageProvider";
import { BigAmount } from "@/ui/BigAmount";
import { DataTable } from "@/ui/DataTable";
import { Icon } from "@/ui/Icon";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { ColorKey } from "@/ui/ShareBar";

import { MonthChart } from "./MonthChart";

import styles from "./TotalPanel.module.css";

export function TotalPanel() {
  const { isSimple } = usePreferences();
  const { showMonth, t } = useTranslation();

  const bank = useBank();

  const total = bank.accounts.reduce((sum, { balance, isLinked }) => isLinked ? sum : sum + balance, 0);

  const months = moneyByMonth(bank, today());

  const cellsOf = ({ month, received, spent }: MonthMoney) => [showMonth(month), <Money key="in" amount={received} />, <Money key="out" amount={spent} />];

  return <Panel>
    <div className={styles.row}>
      <BigAmount amount={total} name={t("Total balance")} nameLook="heading" />
      {!isSimple && <div className={styles.legend}>
        <span>
          <ColorKey color="var(--blue)" />
          {t("Money in")}
        </span>
        <span>
          <ColorKey color="var(--red)" />
          {t("Money out")}
        </span>
      </div>}
    </div>
    {!isSimple && <MonthChart months={months} />}
    {!isSimple && <details className={styles.figures}>
      <summary>
        {t("Show these figures as a table")}
        <Icon name="chevron" size={18} />
      </summary>
      <DataTable columns={[{ name: t("Month") }, { isNumber: true, name: t("Money in") }, { isLabelled: true, isNumber: true, name: t("Money out") }]} empty={null} rows={months.map((month) => ({ cells: cellsOf(month), id: month.month }))} />
    </details>}
  </Panel>;
}
