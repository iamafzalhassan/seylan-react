import { useState } from "react";

import { getRouteApi } from "@tanstack/react-router";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { filterStatement, type StatementFilter, type StatementLine, statementOf, type StatementWay } from "@/domain/accounts";
import { findAccount } from "@/domain/bank";
import { addDays, today } from "@/domain/day";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { toCsv } from "@/lib/csv";
import { saveFile } from "@/lib/saveFile";
import { Button } from "@/ui/Button";
import { DataTable } from "@/ui/DataTable";
import { DatePicker } from "@/ui/DatePicker";
import { Empty } from "@/ui/Empty";
import { Filters } from "@/ui/Filters";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { SelectField } from "@/ui/SelectField";
import { SignedMoney } from "@/ui/SignedMoney";
import { Stat, Stats } from "@/ui/Stats";
import { TextField } from "@/ui/TextField";
import { useToast } from "@/ui/ToastProvider";

const DAYS_SHOWN = 60;

const WAYS: Readonly<Record<StatementWay, MessageKey>> = { "": "Everything", in: "Money in", out: "Money out" };

const route = getRouteApi("/bank/accounts/history");

interface LastMoneyProps {
  readonly name: MessageKey;

  readonly line: StatementLine | undefined;
}

export function HistoryPage() {
  const search = route.useSearch();
  const { showDay, t, tName } = useTranslation();

  const [chosen, setChosen] = useState(search.account ?? "salary");

  const [filter, setFilter] = useState<StatementFilter>(() => ({ end: today(), query: "", start: addDays(today(), -DAYS_SHOWN), way: "" }));

  const bank = useBank();
  const toast = useToast();

  const account = findAccount(bank, chosen) ?? bank.accounts[0];

  const id = account?.id ?? "";

  const all = statementOf(bank, id);
  const lines = filterStatement(all, filter);

  const change = (changes: Partial<StatementFilter>) => setFilter({ ...filter, ...changes });

  const saveCsv = () => {
    const heads = [t("Date"), t("Details"), t("Type"), t("Amount"), t("Balance")];
    saveFile(`seylan-demo-${id}.csv`, new Blob([toCsv([heads, ...lines.map(({ amount, balance, date, kind, name }) => [date, tName(name), tName(kind), amount.toFixed(2), balance.toFixed(2)])])], { type: "text/csv" }));
    toast(t("Statement downloaded"));
  };

  const actions = <>
    <Button onClick={saveCsv}>{t("Download CSV")}</Button>
    <Button onClick={() => window.print()}>{t("Print")}</Button>
  </>;

  const cellsOf = ({ amount, balance, date, kind, name }: StatementLine) => [tName(name), tName(kind), showDay(date), <Money key="balance" amount={balance} />, <SignedMoney key="amount" amount={amount} />];

  return <FeaturePage actions={actions} name="Account history">
    <Panel>
      <Filters>
        <SelectField label={t("Account")} onChange={(event) => setChosen(event.target.value)} options={bank.accounts.filter(({ isLinked }) => !isLinked).map((item) => ({ label: tName(item.name), value: item.id }))} value={id} />
        <TextField label={t("Search")} onChange={(event) => change({ query: event.target.value })} type="search" value={filter.query} />
        <SelectField label={t("Show")} onChange={(event) => change({ way: event.target.value as StatementWay })} options={(Object.keys(WAYS) as readonly StatementWay[]).map((way) => ({ label: t(WAYS[way]), value: way }))} value={filter.way} />
        <DatePicker label={t("Start date")} onChange={(start) => change({ start })} value={filter.start} />
        <DatePicker label={t("End date")} onChange={(end) => change({ end })} value={filter.end} />
      </Filters>
      <Stats>
        <Stat detail={account?.number} name={t("Balance")}><Money amount={account?.balance ?? 0} /></Stat>
        <LastMoney line={all.find(({ amount }) => amount > 0)} name="Last money in" />
        <LastMoney line={all.find(({ amount }) => amount < 0)} name="Last money out" />
      </Stats>
      <DataTable columns={[{ name: t("Details") }, { name: t("Type") }, { name: t("Date") }, { isLabelled: true, name: t("Balance") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("No transactions match")}>{t("Try a wider date range or clear the search.")}</Empty>} rows={lines.map((line, i) => ({ cells: cellsOf(line), id: String(i) }))} />
    </Panel>
  </FeaturePage>;
}

function LastMoney({ name, line }: LastMoneyProps) {
  const { showDay, t, tName } = useTranslation();

  return <Stat detail={line && `${tName(line.name)}, ${showDay(line.date)}`} name={t(name)}>{line ? <Money amount={Math.abs(line.amount)} /> : t("None yet")}</Stat>;
}
