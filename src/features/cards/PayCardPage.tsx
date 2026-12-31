import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Bank, type Card, isPayer } from "@/domain/bank";
import { payCard, usedOnCard } from "@/domain/cards";
import { formatMoney, maskNumber, toNumber } from "@/domain/money";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import { amountText, type Field, type FieldList, type NameOf } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Note } from "@/ui/Note";

const AMOUNT: Field<NameOf<Values>> = { kind: "amount", label: "Amount", name: "amount" };
const HOW: Field<NameOf<Values>> = { kind: "segment", label: "How much?", name: "how", options: [{ label: "Full amount", value: "full" }, { label: "Minimum", value: "minimum" }, { label: "Other amount", value: "other" }] };

type Values = ReturnType<typeof valuesOf>;

export function PayCardPage() {
  const { card } = useBank();

  return <FeaturePage name="Pay card bill"><Flow again="Pay again" change={(bank, { amount, from }, day) => payCard(bank, { amount: toNumber(amount), account: from }, day)} check={(bank, { amount }) => ({ amount: toNumber(amount) > usedOnCard(bank.card) ? ["You only owe LKR {} in total.", formatMoney(usedOnCard(bank.card))] : null })} derive={(name, values) => fillAmount(card, name, values)} getAction={({ amount }) => ["Pay LKR {}", formatMoney(toNumber(amount))]} getFields={getFields} getPayee={(bank) => bank.card.name} getResult={() => ({ text: "This was a demo payment. No real money moved.", title: "Card payment made" })} getSlip={getSlip} initial={valuesOf(card)} prefix="CRD" spends /></FeaturePage>;
}

function fillAmount(card: Card, name: NameOf<Values>, values: Values): Values {
  if (name === "amount") return { ...values, how: "other" };
  return name === "how" ? { ...values, amount: { full: amountText(card.owed), minimum: amountText(Math.min(card.minimum, card.owed)) }[values.how] ?? "" } : values;
}

const getFields = ({ accounts }: Bank, { how }: Values): FieldList<NameOf<Values>> => [HOW, how === "minimum" && { content: <MinimumNote />, id: "minimum", kind: "content" }, AMOUNT, { accounts: accounts.filter(isPayer), kind: "accounts", label: "Pay from", name: "from" }];

function MinimumNote() {
  const { t } = useTranslation();

  return <Note isWarning>{t("Paying only the minimum means interest is charged on the rest.")}</Note>;
}

const getSlip = (bank: Bank, { amount, from }: Values): FlowSlip => ({ amount: toNumber(amount), account: from, rows: [{ detail: maskNumber(bank.card.number), name: "Card", value: bank.card.name }, { name: "From", value: accountName(bank, from) }, { name: "Still due after this", value: Math.max(0, bank.card.owed - toNumber(amount)) }], title: "Paying your card" });

const valuesOf = ({ owed }: Card) => ({ amount: amountText(owed), from: "salary", how: "full" });
