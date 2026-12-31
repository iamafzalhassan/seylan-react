import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank, Dispute } from "@/domain/bank";
import { formatMoney } from "@/domain/money";
import { disputable, type Disputable, disputeProblem, reportPayment } from "@/domain/services";
import { Flow } from "@/features/flow/Flow";
import type { Field, FieldList, NameOf, PickItem, Problems } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Chip } from "@/ui/Chip";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { StackUp } from "@/ui/Layout";
import { Money } from "@/ui/Money";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";
import { TextLink } from "@/ui/TextLink";

const INITIAL = { item: "", text: "", why: "" };

const REASONS: readonly PickItem[] = [{ detail: null, id: "mine", name: "I didn’t make this payment" }, { detail: null, id: "twice", name: "I was charged twice" }, { detail: null, id: "wrong", name: "The amount is wrong" }, { detail: null, id: "goods", name: "I never got what I paid for" }, { detail: null, id: "atm", name: "The cash machine didn’t pay out" }];

const SECTIONS = { report: "Report a payment", list: "Your reports" } as const;

const TEXT: DisputeField = { hint: "Never include your password, PIN or one-time codes.", isOptional: true, kind: "textarea", label: "Anything else we should know?", name: "text" };

const WHY: DisputeField = { items: REASONS, kind: "picks", label: "What went wrong?", name: "why" };

type DisputeField = Field<NameOf<Values>>;

type Values = typeof INITIAL;

export function DisputePage() {
  const [section, setSection] = useState<keyof typeof SECTIONS>("report");

  return <FeaturePage name="Dispute a payment">
    <StackUp>
      <SectionSwitch label="Dispute a payment" names={SECTIONS} onChange={setSection} value={section} />
      {section === "report" ? <ReportFlow /> : <ReportList />}
    </StackUp>
  </FeaturePage>;
}

function ReportFlow() {
  const { showDay, tName } = useTranslation();

  const labelOf = ({ amount, name, paidOn }: Disputable) => `${tName(name)}, LKR ${formatMoney(amount)}, ${showDay(paidOn)}`;
  const getFields = (bank: Bank, { why }: Values): FieldList<NameOf<Values>> => [{ isWide: true, kind: "select", label: "Which payment?", name: "item", options: disputable(bank).map((payment) => ({ label: labelOf(payment), value: payment.id })) }, WHY, why === "mine" && { content: <StolenNote />, id: "stolen", kind: "content" }, TEXT];

  return <Flow again="Report another" change={report} check={check} getAction={() => "Send report"} getFields={getFields} getResult={() => ({ text: "This is a demo, so nothing reached the bank. You can follow it under Your reports.", title: "Report sent" })} initial={INITIAL} intro="Tell us about a payment that looks wrong. If you didn’t make it, freeze your card first." needsCode prefix="DSP" />;
}

function report(bank: Bank, { item }: Values, day: string): Bank {
  const payment = findPayment(bank, item);
  if (!payment) throw new Error("Report refused");
  return reportPayment(bank, payment, day);
}

const findPayment = (bank: Bank, id: string) => disputable(bank).find((payment) => payment.id === id);

function check(bank: Bank, { item }: Values): Problems<NameOf<Values>> {
  const payment = findPayment(bank, item);
  return { item: payment ? disputeProblem(bank, payment) : null };
}

function StolenNote() {
  const { t } = useTranslation();

  return <Note isWarning>{t("Someone may have your details.")} <TextLink to="/cards/card">{t("Freeze your card")}</TextLink> {t("or call {}.", "011 2 00 88 88")}</Note>;
}

function ReportList() {
  const { showDay, t, tName } = useTranslation();

  const { disputes } = useBank();

  const cellsOf = ({ amount, date, name, ref, status }: Dispute) => [tName(name), showDay(date), ref, <Chip key="status" isWaiting>{tName(status)}</Chip>, <Money key="amount" amount={amount} />];

  return <Panel><DataTable columns={[{ name: t("Payment") }, { name: t("Reported") }, { name: t("Reference") }, { name: t("Status") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("No reports yet")}>{t("Payments you report will show up here.")}</Empty>} rows={disputes.map((dispute) => ({ cells: cellsOf(dispute), id: dispute.ref }))} /></Panel>;
}
