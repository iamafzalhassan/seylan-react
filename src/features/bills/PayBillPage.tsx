import { getRouteApi } from "@tanstack/react-router";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { type Bank, type Biller, isPayer } from "@/domain/bank";
import { payBill, payBiller, saveBiller } from "@/domain/bills";
import { formatMoney, toNumber } from "@/domain/money";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import { amountText, type Field, type FieldList, type NameOf, optionsOf } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Note } from "@/ui/Note";

import { checkBill, fromRow, leftRow } from "./billFields";
import { BILL_TYPES, companiesOf } from "./companies";

const AMOUNT: BillField = { kind: "amount", label: "Amount", name: "amount" };
const KEEP: BillField = { kind: "check", label: "Save this biller for next time", name: "keep" };
const NOTE: BillField = { isOptional: true, isWide: true, kind: "text", label: "Your own reference", name: "note" };
const NUMBER: BillField = { isWide: true, kind: "text", label: "Account number on the bill", name: "number" };
const WHO: BillField = { kind: "segment", label: "Bill", name: "who", options: [{ label: "Saved biller", value: "saved" }, { label: "One-off bill", value: "new" }] };

const route = getRouteApi("/bank/bills/pay");

type BillField = Field<NameOf<Values>>;

type Values = ReturnType<typeof createValues>;

export function PayBillPage() {
  const { biller } = route.useSearch();

  const { billers } = useBank();

  const asked = billers.find(({ id }) => id === biller);

  return <FeaturePage name="Pay a bill"><Flow again="Pay another bill" change={pay} check={checkBill} derive={(name, values) => followChoice(billers, name, values)} getAction={({ amount }) => ["Pay LKR {}", formatMoney(toNumber(amount))]} getFields={getFields} getPayee={payeeOf} getResult={() => ({ text: "This was a demo payment. No real money moved.", title: "Bill paid" })} getSlip={getSlip} initial={createValues(asked)} needsCode prefix="PAY" spends warning="Bill payments can’t be reversed. Check the account number first." /></FeaturePage>;
}

function pay(bank: Bank, values: Values, day: string): Bank {
  const amount = toNumber(values.amount);
  if (values.who === "saved") return payBiller(bank, { amount, account: values.from, id: values.biller }, day);
  const kept = values.keep ? saveBiller(bank, { category: values.category, company: values.company, nick: values.company, number: values.number.trim() }) : bank;
  return payBill(kept, { amount, account: values.from, name: values.company, group: "Bill" }, day);
}

function followChoice(billers: readonly Biller[], name: NameOf<Values>, values: Values): Values {
  if (name === "biller") return { ...values, amount: amountText(billers.find(({ id }) => id === values.biller)?.due ?? 0) };
  if (name !== "category") return values;
  const [only, ...others] = companiesOf(values.category);
  return { ...values, company: others.length ? "" : only ?? "" };
}

function getFields({ accounts, billers }: Bank, { biller, category, who }: Values): FieldList<NameOf<Values>> {
  const chosen = billers.find(({ id }) => id === biller);
  const saved: BillField = { isWide: true, kind: "select", label: "Biller", name: "biller", options: billers.map(({ company, id, nick }) => ({ label: ["{}, {}", nick, company], value: id })) };
  const due: BillField | false = chosen !== undefined && { content: <DueNote biller={chosen} />, id: "due", kind: "content" };
  const type: BillField = { kind: "select", label: "Type of bill", name: "category", options: optionsOf(BILL_TYPES) };
  const company: BillField = { kind: "select", label: "Company", name: "company", options: optionsOf(companiesOf(category)) };
  const from: BillField = { accounts: accounts.filter(isPayer), kind: "accounts", label: "Pay from", name: "from" };
  return who === "saved" ? [WHO, saved, due, AMOUNT, from, NOTE] : [WHO, type, company, NUMBER, AMOUNT, from, NOTE, KEEP];
}

function DueNote({ biller: { due, dueDate } }: { readonly biller: Biller }) {
  const { showDay, t } = useTranslation();

  return <Note>{due ? t("LKR {} is due {}.", formatMoney(due), showDay(dueDate)) : t("Nothing is due right now. You can still pay ahead.")}</Note>;
}

const payeeOf = ({ billers }: Bank, { biller, company, who }: Values): string => who === "saved" ? billers.find(({ id }) => id === biller)?.nick ?? "" : company;

function getSlip(bank: Bank, values: Values): FlowSlip {
  const number = values.who === "saved" ? bank.billers.find(({ id }) => id === values.biller)?.number : values.number;
  return { amount: toNumber(values.amount), account: values.from, rows: [{ detail: number ?? "", name: "To", value: payeeOf(bank, values) }, fromRow(bank, values), leftRow(bank, values)], title: "You’re paying" };
}

const createValues = (biller?: Biller) => ({ amount: amountText(biller?.due ?? 0), biller: biller?.id ?? "", category: "", company: "", from: "house", keep: false, note: "", number: "", who: "saved" });
