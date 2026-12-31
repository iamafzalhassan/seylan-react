import { useState } from "react";

import { FeaturePage } from "@/app/FeaturePage";
import { monthlyPayment } from "@/domain/loans";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Fact, Facts } from "@/ui/Facts";
import { FormRows } from "@/ui/FormRows";
import { Split, StackUp } from "@/ui/Layout";
import { Money } from "@/ui/Money";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";
import { RangeField } from "@/ui/RangeField";
import { ShareParts } from "@/ui/ShareBar";
import { Slip } from "@/ui/Slip";

export function CalculatorPage() {
  const { t } = useTranslation();

  const [amount, setAmount] = useState(1000000);
  const [rate, setRate] = useState(14);
  const [years, setYears] = useState(5);

  const months = years * 12;
  const each = monthlyPayment(amount, rate, months);

  return <FeaturePage name="Loan calculator">
    <Split>
      <Panel>
        <FormRows>
          <RangeField label={t("Amount")} max={20000000} min={50000} onChange={setAmount} step={50000} text={`LKR ${amount.toLocaleString("en-LK")}`} value={amount} />
          <RangeField label={t("Interest rate")} max={30} min={5} onChange={setRate} step={0.25} text={t("{}% a year", rate)} value={rate} />
          <RangeField label={t("Pay it back over")} max={25} min={1} onChange={setYears} step={1} text={years === 1 ? t("1 year") : t("{} years", years)} value={years} />
        </FormRows>
        <Note>{t("This is only a guide. The bank sets the real rate when you apply.")}</Note>
      </Panel>
      <Slip amount={each} label={t("Monthly payment")} mesh="ember" title={t("Monthly payment")}>
        <StackUp>
          <ShareParts parts={[{ amount, color: "#7d0a10", name: t("Loan") }, { amount: Math.max(0, each * months - amount), color: "#f0777b", name: t("Interest") }]} />
          <Facts><Fact name={t("You’d pay back")}><Money amount={each * months} /></Fact></Facts>
        </StackUp>
      </Slip>
    </Split>
  </FeaturePage>;
}
