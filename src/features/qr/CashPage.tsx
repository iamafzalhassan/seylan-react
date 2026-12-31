import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Bank, type CashCode, isPayer } from "@/domain/bank";
import { digitsOf, toNumber } from "@/domain/money";
import { cancelCode, createCode } from "@/domain/qr";
import { ActionButton } from "@/features/actions/ActionButton";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import { type Field, type FieldList, leftIn, type NameOf, optionsOf, type Problems } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { Message } from "@/i18n/message";
import { Chip } from "@/ui/Chip";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { StackUp } from "@/ui/Layout";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";

const MOST_CASH = 40000;
const STEP = 500;

const BAD_PHONE: Message = ["Enter {} digits, starting with {}.", 10, 0];
const SOMEONE = "Someone else";

const AMOUNT: CashField = { hint: ["In steps of LKR {}, up to LKR {}", "500", "40,000"], kind: "amount", label: "Amount", name: "amount", quick: [2000, 5000, 10000, 20000] };
const PHONE: CashField = { isWide: true, kind: "digits", label: "Their mobile number", least: 10, most: 10, name: "phone", placeholder: "0770000123", wrong: BAD_PHONE };
const WHO: CashField = { kind: "segment", label: "Who’s collecting?", name: "who", options: optionsOf(["Me", SOMEONE]) };

const INITIAL = { amount: "", from: "salary", phone: "", who: "Me" };

const SECTIONS = { get: "Get a code", codes: "Your codes" } as const;

type CashField = Field<NameOf<Values>>;

type Values = typeof INITIAL;

export function CashPage() {
  const [section, setSection] = useState<keyof typeof SECTIONS>("get");

  return <FeaturePage name="Cash without a card">
    <StackUp>
      <SectionSwitch label="Cash without a card" names={SECTIONS} onChange={setSection} value={section} />
      {section === "get" ? <CashFlow /> : <CodeList />}
    </StackUp>
  </FeaturePage>;
}

const CashFlow = () => <Flow again="Get another code" change={(bank, values, day) => createCode(bank, { amount: toNumber(values.amount), account: values.from, code: randomCode(), person: values.who === SOMEONE ? values.phone : "You" }, day)} check={check} getAction={() => "Get my code"} getFields={getFields} getResult={({ codes }) => ({ text: "Use it within 24 hours. This is a demo, so it won’t work at a real cash machine.", title: ["Your code is {}", spaced(codes[0]?.code ?? "")] })} getSlip={getSlip} initial={INITIAL} intro="Get a one-time code, then type it at the cash machine instead of using your card." needsCode prefix="ATM" spends warning="Anyone with this code can take the money. Only share it with someone you trust." />;

const randomCode = (): string => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) % 900000);

const check = (_: Bank, { amount, phone, who }: Values): Problems<NameOf<Values>> => ({ amount: cashProblem(toNumber(amount)), phone: who === SOMEONE && !digitsOf(phone).startsWith("0") ? BAD_PHONE : null });

function cashProblem(amount: number): Message | null {
  if (amount % STEP) return ["Enter an amount in steps of LKR {}.", "500"];
  return amount > MOST_CASH ? ["You can take up to LKR {} at a time.", "40,000"] : null;
}

const getFields = ({ accounts }: Bank, { who }: Values): FieldList<NameOf<Values>> => [WHO, who === SOMEONE && PHONE, AMOUNT, { accounts: accounts.filter(isPayer), kind: "accounts", label: "Take it from", name: "from" }];

const spaced = (code: string): string => `${code.slice(0, 3)} ${code.slice(3)}`;

const getSlip = (bank: Bank, { amount, from, who }: Values): FlowSlip => ({ amount: toNumber(amount), account: from, rows: [{ name: "Collected by", value: who }, { name: "From", value: accountName(bank, from) }, { name: "Left after this", value: leftIn(bank, from, amount) }], title: "Cash to collect" });

function CodeList() {
  const { showDay, t, tName } = useTranslation();

  const { codes } = useBank();

  const cellsOf = ({ amount, code, date, person, ref, status }: CashCode) => [status === "Ready" ? spaced(code) : t("Not in use"), tName(person), showDay(date), <Chip key="status" isWaiting={status !== "Ready"}>{tName(status)}</Chip>, status === "Ready" ? <CancelCode key="cancel" code={ref} /> : t("None"), <Money key="amount" amount={amount} />];

  return <Panel><DataTable columns={[{ name: t("Code") }, { name: t("Collected by") }, { name: t("Date") }, { name: t("Status") }, { name: t("Actions") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("No codes yet")}>{t("Codes you create will show up here.")}</Empty>} rows={codes.map((code) => ({ cells: cellsOf(code), id: code.ref }))} /></Panel>;
}

function CancelCode({ code }: { readonly code: string }) {
  const { t } = useTranslation();

  return <ActionButton change={(bank, day) => cancelCode(bank, code, day)} message="Code cancelled" question={{ action: "Cancel code", text: "It stops working straight away and the money goes back to your account.", title: "Cancel this code?" }} size="small">{t("Cancel")}</ActionButton>;
}
