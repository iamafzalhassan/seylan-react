import { useState } from "react";

import { useBank, useChangeBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { type Bank, isPayer } from "@/domain/bank";
import { ETF_SHARE, payEtf, removeEtfDraft, saveEmployer, saveEtfDraft } from "@/domain/bills";
import { addDays, today } from "@/domain/day";
import { formatMoney, toNumber } from "@/domain/money";
import { InstantButton } from "@/features/actions/InstantButton";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import { amountText, type Field, type FieldList, type NameOf } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { Actions, StackUp } from "@/ui/Layout";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";
import { useToast } from "@/ui/ToastProvider";

import { checkBill, leftRow } from "./billFields";

const EARNINGS: EtfField = { kind: "amount", label: "Total earnings", name: "earnings" };
const EMPLOYER: readonly Field<"name" | "number">[] = [{ kind: "text", label: "Business name", name: "name" }, { kind: "text", label: "ETF employer number", name: "number" }];
const MONTH: EtfField = { kind: "month", label: "For the month", name: "month" };
const NOTICE: EtfField = { kind: "text", label: "Notice number", name: "notice" };
const STAFF: EtfField = { kind: "digits", label: "Number of employees", name: "staff" };

const SECTIONS = { pay: "Contribution", surcharge: "Surcharge", drafts: "Drafts", history: "History", employer: "Employer details" } as const;

type Draft = Bank["etf"]["drafts"][number];

type EtfField = Field<NameOf<Values>>;

type Section = keyof typeof SECTIONS;

type Values = ReturnType<typeof createValues>;

export function EtfPage() {
  const [section, setSection] = useState<Section>("pay");

  const [draft, setDraft] = useState<Draft | null>(null);

  const open = (next: Section) => {
    setDraft(null);
    setSection(next);
  };

  const resume = (chosen: Draft) => {
    setDraft(chosen);
    setSection("pay");
  };

  return <FeaturePage name="ETF payments">
    <StackUp>
      <SectionSwitch label="ETF payments" names={SECTIONS} onChange={open} value={section} />
      {section === "pay" && <ContributionFlow draft={draft} onDraft={() => open("drafts")} onRestart={() => setDraft(null)} />}
      {section === "surcharge" && <SurchargeFlow />}
      {section === "drafts" && <DraftsPanel onResume={resume} />}
      {section === "history" && <HistoryPanel />}
      {section === "employer" && <EmployerFlow />}
    </StackUp>
  </FeaturePage>;
}

interface ContributionFlowProps {
  readonly draft: Draft | null;
  readonly onDraft: () => void;
  readonly onRestart: () => void;
}

function ContributionFlow({ draft, onDraft, onRestart }: ContributionFlowProps) {
  const { t } = useTranslation();

  const toast = useToast();

  const finish = () => {
    toast(t("Draft saved"));
    onDraft();
  };

  const { isPending, mutate } = useChangeBank(finish);

  const saveDraft = ({ earnings, month, staff }: Values) => mutate((bank) => saveEtfDraft(bank, { earnings, month, staff }));

  return <Flow again="Make another payment" change={(bank, values, day) => payEtf(bank, { amount: toNumber(values.amount), account: values.from, draft: draft?.id, month: values.month, staff: values.staff, type: "Contribution" }, day)} check={checkBill} derive={addShare} extra={{ isBusy: isPending, name: "Save as draft", run: saveDraft }} getAction={actionOf} getFields={({ accounts }) => [MONTH, STAFF, EARNINGS, { kind: "amount", label: "ETF to pay (3%)", name: "amount" }, { accounts: accounts.filter(isPayer), kind: "accounts", label: "Pay from", name: "from" }]} getPayee={() => "ETF contribution"} getResult={resultOf} getSlip={(bank, values) => slipOf(bank, values, "ETF contribution")} initial={createValues(draft)} intro="Employers pay 3% of each employee’s monthly earnings to the Employees’ Trust Fund." needsCode onRestart={onRestart} prefix="PAY" spends />;
}

const addShare = (name: NameOf<Values>, values: Values): Values => name === "earnings" ? { ...values, amount: shareOf(values.earnings) } : values;

const shareOf = (earnings: string): string => amountText(toNumber(earnings) * ETF_SHARE);

const actionOf = ({ amount }: Values) => ["Pay LKR {}", formatMoney(toNumber(amount))] as const;

const resultOf = () => ({ text: "This was a demo payment. Nothing was sent to the ETF Board.", title: "ETF payment made" }) as const;

const slipOf = (bank: Bank, values: Values, title: MessageKey): FlowSlip => ({ amount: toNumber(values.amount), account: values.from, rows: [{ detail: bank.etf.employer.number, name: "Employer", value: bank.etf.employer.name }, { name: "Month", value: { month: values.month } }, leftRow(bank, values)], title });

const SurchargeFlow = () => <Flow again="Make another payment" change={(bank, values, day) => payEtf(bank, { amount: toNumber(values.amount), account: values.from, month: values.month, staff: "", type: "Surcharge" }, day)} check={checkBill} getAction={actionOf} getFields={surchargeFields} getPayee={() => "ETF surcharge"} getResult={resultOf} getSlip={(bank, values) => slipOf(bank, values, "ETF surcharge")} initial={createValues(null)} intro="Pay the surcharge shown on your late payment notice." needsCode prefix="PAY" spends />;

const surchargeFields = ({ accounts }: Bank): FieldList<NameOf<Values>> => [MONTH, NOTICE, { kind: "amount", label: "Surcharge", name: "amount" }, { accounts: accounts.filter(isPayer), kind: "accounts", label: "Pay from", name: "from" }];

function DraftsPanel({ onResume }: { readonly onResume: (draft: Draft) => void }) {
  const { showMonth, t } = useTranslation();

  const { etf } = useBank();

  const buttonsOf = (draft: Draft) => <Actions>
    <Button onClick={() => onResume(draft)} size="small">{t("Continue")}</Button>
    <InstantButton change={(bank) => removeEtfDraft(bank, draft.id)} message="Draft deleted" size="small">{t("Delete")}</InstantButton>
  </Actions>;

  return <Panel><DataTable columns={[{ name: t("Month") }, { name: t("Employees") }, { name: t("Actions") }, { isNumber: true, name: t("Earnings") }]} empty={<Empty title={t("No drafts")}>{t("Save a contribution as a draft to finish it later.")}</Empty>} rows={etf.drafts.map((draft) => ({ cells: [draft.month ? showMonth(draft.month) : t("No month yet"), draft.staff || t("Not entered"), buttonsOf(draft), <Money key="earnings" amount={toNumber(draft.earnings)} />], id: draft.id }))} /></Panel>;
}

function HistoryPanel() {
  const { showMonth, t, tName } = useTranslation();

  const { etf } = useBank();

  return <Panel><DataTable columns={[{ name: t("Type") }, { name: t("Month") }, { name: t("Employees") }, { name: t("Reference") }, { name: t("Status") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("Nothing here yet")}>{t("New items will show up here.")}</Empty>} rows={etf.history.map(({ amount, month, ref, staff, status, type }) => ({ cells: [tName(type), showMonth(month), staff || t("Not needed"), ref, <Chip key="status">{tName(status)}</Chip>, <Money key="amount" amount={amount} />], id: ref }))} /></Panel>;
}

function EmployerFlow() {
  const { etf } = useBank();

  return <Flow again="Edit again" change={(bank, { name, number }) => saveEmployer(bank, { name: name.trim(), number: number.trim() })} getAction={() => "Save details"} getFields={() => EMPLOYER} getResult={() => ({ text: "New ETF payments will use these details.", title: "Details saved" })} hasReview={false} initial={{ name: etf.employer.name, number: etf.employer.number }} />;
}

const createValues = (draft: Draft | null) => ({ amount: shareOf(draft?.earnings ?? ""), earnings: draft?.earnings ?? "", from: "salary", month: draft?.month ?? lastMonth(), notice: "", staff: draft?.staff ?? "" });

const lastMonth = (): string => addDays(`${today().slice(0, 7)}-01`, -1).slice(0, 7);
