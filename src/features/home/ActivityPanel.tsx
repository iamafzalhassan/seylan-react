import { useState } from "react";

import { useBank } from "@/api/queries";
import { accountName, type Activity } from "@/domain/bank";
import { useTranslation } from "@/i18n/LanguageProvider";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { Panel, PanelHead } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";
import { SignedMoney } from "@/ui/SignedMoney";

const ROWS_SHOWN = 8;

const WAYS = { all: "All", in: "Money in", out: "Money out" } as const;

export function ActivityPanel() {
  const { showDay, t, tName } = useTranslation();

  const [way, setWay] = useState<keyof typeof WAYS>("all");

  const bank = useBank();

  const rows = bank.activity.filter(({ amount }) => way === "all" || amount > 0 === (way === "in")).slice(0, ROWS_SHOWN);

  const cellsOf = ({ account, amount, date, kind, name }: Activity) => [tName(name), tName(kind), tName(accountName(bank, account)), showDay(date), <SignedMoney key="amount" amount={amount} />];

  return <Panel label={t("Recent activity")}>
    <PanelHead title={t("Recent activity")}><SectionSwitch label="Recent activity" names={WAYS} onChange={setWay} value={way} /></PanelHead>
    <DataTable columns={[{ name: t("Details") }, { name: t("Type") }, { name: t("Account") }, { name: t("Date") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("No activity yet")}>{t("Your payments will show up here.")}</Empty>} rows={rows.map((item, i) => ({ cells: cellsOf(item), id: `${way}${i}` }))} />
  </Panel>;
}
