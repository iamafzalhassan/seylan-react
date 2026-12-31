import { useState } from "react";

import { FeaturePage } from "@/app/FeaturePage";
import { type Rate, RATES } from "@/domain/currency";
import { formatMoney, toNumber } from "@/domain/money";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey, Text } from "@/i18n/message";
import { BigAmount } from "@/ui/BigAmount";
import { DataTable } from "@/ui/DataTable";
import { FormRows } from "@/ui/FormRows";
import { Split, StackUp } from "@/ui/Layout";
import { MoneyField } from "@/ui/MoneyField";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";
import { Segment } from "@/ui/Segment";
import { SelectField } from "@/ui/SelectField";

import styles from "./RatesPage.module.css";

const SAVING_RATES: readonly SavingRate[] = [{ rate: 3, name: "Savings account", term: "Any balance" }, { rate: 4.5, name: "Children’s savings", term: "Any balance" }, { rate: 7.25, name: "Fixed deposit", term: ["{} months", 3] }, { rate: 7.5, name: "Fixed deposit", term: ["{} months", 6] }, { rate: 8, name: "Fixed deposit", term: ["{} months", 12] }, { rate: 8.5, name: "Fixed deposit", term: ["{} months", 24] }, { rate: 9, name: "Fixed deposit", term: ["{} months", 60] }];

interface SavingRate {
  readonly rate: number;

  readonly name: MessageKey;
  readonly term: Text;
}

export function RatesPage() {
  const { say, t, tName } = useTranslation();

  const cellsOf = ({ buy, code, name, sell }: Rate) => [<CurrencyName key="name" code={code} name={tName(name)} />, `LKR ${formatMoney(buy)}`, `LKR ${formatMoney(sell)}`];

  return <FeaturePage name="Rates and converter">
    <StackUp>
      <Note isWarning>{t("These are sample rates for the design, not Seylan’s live rates.")}</Note>
      <Split>
        <StackUp>
          <Panel>
            <h2>{t("Exchange rates")}</h2>
            <DataTable columns={[{ name: t("Currency") }, { isLabelled: true, name: t("Bank buys at") }, { isLabelled: true, isNumber: true, name: t("Bank sells at") }]} empty={null} rows={RATES.map((rate) => ({ cells: cellsOf(rate), id: rate.code }))} />
          </Panel>
          <Panel>
            <h2>{t("Savings rates")}</h2>
            <DataTable columns={[{ name: t("Account") }, { name: t("Term") }, { isNumber: true, name: t("Yearly rate") }]} empty={null} rows={SAVING_RATES.map(({ name, rate, term }) => ({ cells: [t(name), say(term), `${rate}%`], id: `${name}${rate}` }))} />
          </Panel>
        </StackUp>
        <Converter />
      </Split>
    </StackUp>
  </FeaturePage>;
}

const CurrencyName = ({ code, name }: { readonly code: string; readonly name: string }) => <>
  {code}
  <p className="small muted">{name}</p>
</>;

function Converter() {
  const { t, tName } = useTranslation();

  const [amount, setAmount] = useState("100");
  const [currency, setCurrency] = useState("USD");
  const [way, setWay] = useState("sell");

  const rate = RATES.find(({ code }) => code === currency);
  const isBuying = way === "sell";
  const each = (isBuying ? rate?.sell : rate?.buy) ?? 0;
  const count = toNumber(amount).toLocaleString("en-LK");

  return <Panel>
    <h2>{t("Converter")}</h2>
    <FormRows>
      <Segment label={t("Direction")} name="way" onPick={setWay} options={[{ label: t("I’m buying"), value: "sell" }, { label: t("I’m selling"), value: "buy" }]} value={way} />
      <SelectField label={t("Currency")} onChange={(event) => setCurrency(event.target.value)} options={RATES.map(({ code, name }) => ({ label: `${code}, ${tName(name)}`, value: code }))} value={currency} />
      <MoneyField label={t("Amount")} name="amount" onChange={setAmount} value={amount} />
    </FormRows>
    <div className={styles.result} role="status"><BigAmount amount={toNumber(amount) * each} isSmall name={isBuying ? t("You’d pay for {} {}", count, currency) : t("You’d get for {} {}", count, currency)} nameLook="small" /></div>
  </Panel>;
}
