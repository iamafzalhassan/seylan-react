import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Bank, type Interval, isPayer } from "@/domain/bank";
import { addDays, today } from "@/domain/day";
import { toNumber } from "@/domain/money";
import { createOrder } from "@/domain/orders";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import { type Field, type FieldList, type NameOf, optionsOf } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { TextLink } from "@/ui/TextLink";

const AMOUNT: OrderField = { kind: "amount", label: "Amount each time", name: "amount" };
const EVERY: OrderField = { kind: "segment", label: "How often", name: "every", options: optionsOf(["Weekly", "Monthly", "Yearly"]) };
const NOTE: OrderField = { kind: "text", label: "Reference", name: "note" };

type OrderField = Field<NameOf<Values>>;

type Values = ReturnType<typeof createValues>;

export function NewStandingPage() {
  const { showDay } = useTranslation();

  return <FeaturePage name="New standing order"><Flow again="Create another" change={(bank, values) => createOrder(bank, { amount: toNumber(values.amount), end: values.end, every: values.every as Interval, from: values.from, next: values.next, note: values.note.trim(), person: values.to })} check={(_, { end, next }) => ({ end: end && next && end < next ? ["Choose a date after the first payment."] : null })} getAction={() => "Create standing order"} getFields={getFields} getResult={(_, { next }) => ({ text: ["The first payment goes out on {}.", showDay(next)], title: "Standing order created" })} getSlip={getSlip} initial={createValues()} intro="Pay the same amount to the same person automatically." needsCode prefix="STO" spends /></FeaturePage>;
}

function getFields({ accounts, people }: Bank): FieldList<NameOf<Values>> {
  const min = addDays(today(), 1);
  const to: OrderField = { isWide: true, blank: "Choose a beneficiary", kind: "select", label: "Pay to", name: "to", note: <NotListed />, options: people.map(({ bank, id, name }) => ({ label: ["{}, {}", name, bank], value: id })) };
  const next: OrderField = { kind: "date", label: "First payment", min, name: "next" };
  const end: OrderField = { isOptional: true, kind: "date", label: "Last payment", min, name: "end" };
  return [{ accounts: accounts.filter(isPayer), kind: "accounts", label: "From", name: "from" }, to, AMOUNT, EVERY, next, end, NOTE];
}

function NotListed() {
  const { t } = useTranslation();

  return <>{t("Not listed?")} <TextLink to="/transfers/beneficiaries">{t("Add them first")}</TextLink></>;
}

function getSlip(bank: Bank, { amount, every, from, next, to }: Values): FlowSlip {
  const person = bank.people.find(({ id }) => id === to);
  return { amount: toNumber(amount), account: from, rows: [{ name: "From", value: accountName(bank, from) }, { detail: person?.bank ?? "", name: "To", value: person?.name }, { name: "First payment", value: { day: next } }], title: ["{} payment", every] };
}

const createValues = () => ({ amount: "", end: "", every: "Monthly", from: "salary", next: "", note: "", to: "" });
