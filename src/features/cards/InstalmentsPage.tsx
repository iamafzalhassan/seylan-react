import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank, CardPayment, Plan } from "@/domain/bank";
import { PLAN_MONTHS, planCost, splittable, startPlan } from "@/domain/cards";
import { Flow } from "@/features/flow/Flow";
import type { Field, FieldList, NameOf } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { Narrow, StackUp } from "@/ui/Layout";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";
import { Stat, Stats } from "@/ui/Stats";

import { UnlessBlocked } from "./BlockedCard";

const INITIAL = { months: "6", purchase: "" };

const MONTHS: Field<NameOf<Values>> = { kind: "segment", label: "Pay over", name: "months", options: PLAN_MONTHS.map((months) => ({ label: `${months} months`, value: String(months) })) };

const SECTIONS = { fresh: "Split a purchase", plans: "Your plans" } as const;

type Values = typeof INITIAL;

export function InstalmentsPage() {
  const [section, setSection] = useState<keyof typeof SECTIONS>("fresh");

  return <FeaturePage name="Pay in instalments">
    <StackUp>
      <SectionSwitch label="Pay in instalments" names={SECTIONS} onChange={setSection} value={section} />
      {section === "fresh" ? <UnlessBlocked><SplitPurchase /></UnlessBlocked> : <PlanTable />}
    </StackUp>
  </FeaturePage>;
}

function SplitPurchase() {
  const { t } = useTranslation();

  const [round, setRound] = useState(0);

  const bank = useBank();

  const [canSplit, setCanSplit] = useState(() => splittable(bank).length > 0);

  const restart = () => {
    setCanSplit(splittable(bank).length > 0);
    setRound(round + 1);
  };

  if (!canSplit) return <Narrow><Panel><Empty title={t("Nothing to split")}>{t("Purchases of LKR {} or more that aren’t billed yet will show up here.", "5,000")}</Empty></Panel></Narrow>;

  return <Flow key={round} again="Split another" change={(current, { months, purchase }) => startPlan(current, { months: Number(months), id: purchase })} getAction={() => "Start this plan"} getFields={getFields} getResult={() => ({ text: "The first payment goes on your next bill. This was a demo, so your real card isn’t affected.", title: "Plan started" })} getRows={getRows} initial={INITIAL} needsCode onRestart={restart} prefix="PLN" warning="The full amount still counts towards your card limit until you’ve paid it." />;
}

const getFields = (bank: Bank, values: Values): FieldList<NameOf<Values>> => [{ items: splittable(bank).map((payment) => ({ detail: <PurchaseDetail payment={payment} />, icon: "card", id: payment.id, name: payment.name })), kind: "picks", label: "Purchase", name: "purchase" }, MONTHS, { content: <CostStats values={values} />, id: "cost", kind: "content" }];

function PurchaseDetail({ payment: { amount, date } }: { readonly payment: CardPayment }) {
  const { showDay } = useTranslation();

  return <>
    <Money amount={amount} />
    {`, ${showDay(date)}`}
  </>;
}

function CostStats({ values }: { readonly values: Values }) {
  const { t } = useTranslation();

  const { each, fee, total } = costOf(useBank(), values);

  return <div className="stack">
    <Stats>
      <Stat name={t("Each month")}><Money amount={each} /></Stat>
      <Stat name={t("Fee")}><Money amount={fee} /></Stat>
      <Stat name={t("Total")}><Money amount={total} /></Stat>
    </Stats>
    <p className="small muted">{t("Sample fees, not Seylan’s real ones.")}</p>
  </div>;
}

function getRows(bank: Bank, values: Values) {
  const { each, fee, total } = costOf(bank, values);
  return [{ name: "Each month", value: each }, { name: "Fee", value: fee }, { name: "Total", value: total }] as const;
}

const costOf = ({ cardPayments }: Bank, { months, purchase }: Values) => planCost(cardPayments.find(({ id }) => id === purchase)?.amount ?? 0, Number(months));

function PlanTable() {
  const { showDay, t, tName } = useTranslation();

  const { plans } = useBank();

  const cellsOf = ({ date, each, months, name, paid, ref }: Plan) => [tName(name), t("{} of {}", paid, months), showDay(date), ref, <Money key="each" amount={each} />];

  return <Panel><DataTable columns={[{ name: t("Purchase") }, { name: t("Paid so far") }, { name: t("Next payment") }, { name: t("Reference") }, { isNumber: true, name: t("Each month") }]} empty={<Empty title={t("No plans yet")}>{t("Split a purchase and it will show up here.")}</Empty>} rows={plans.map((plan) => ({ cells: cellsOf(plan), id: plan.ref }))} /></Panel>;
}
