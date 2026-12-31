import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Bank, isReceiver } from "@/domain/bank";
import { monthlyPayment, mostAgainst } from "@/domain/loans";
import { formatMoney, maskNumber, toNumber } from "@/domain/money";
import { addRequest } from "@/domain/requests";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import { type Field, type FieldList, type NameOf, optionsOf, type Problems } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Note } from "@/ui/Note";

const RATE = 12;

const AGREE: DepositField = { kind: "check", label: "I agree to use my fixed deposit as security", must: "Tick this to continue.", name: "agrees" };

const AMOUNT: DepositField = { kind: "amount", label: "Amount to borrow", name: "amount", quick: [100000, 250000, 500000] };

const INITIAL = { agrees: false, account: "salary", amount: "", months: "12", why: "" };

const MONTHS: DepositField = { kind: "segment", label: "Pay it back over", name: "months", options: [6, 12, 24].map((months) => ({ label: `${months} months`, value: String(months) })) };

const WHY: DepositField = { isWide: true, kind: "select", label: "What is it for?", name: "why", options: optionsOf(["Education", "Medical", "Home improvement", "Business", "Personal"]) };

type DepositField = Field<NameOf<Values>>;

type Values = typeof INITIAL;

export const DepositPage = () => <FeaturePage name="Borrow against a deposit"><Flow again="Start again" change={(bank, { amount, months }, day) => addRequest(bank, { detail: `LKR ${formatMoney(toNumber(amount))} over ${months} months`, type: "Loan against deposit" }, day)} check={checkAmount} getAction={() => "Send request"} getFields={getFields} getResult={() => ({ text: "You can follow it under Your requests. No money has moved yet.", title: "Request sent" })} getSlip={getSlip} initial={INITIAL} intro="Borrow without breaking your fixed deposit. It keeps earning interest while it secures the loan." needsCode prefix="REQ" warning="If the loan isn’t repaid, the bank can take what’s owed from your deposit." /></FeaturePage>;

function checkAmount(bank: Bank, { amount }: Values): Problems<NameOf<Values>> {
  const most = mostAgainst(depositOf(bank)?.balance ?? 0);
  return { amount: toNumber(amount) > most ? ["You can borrow up to LKR {}.", formatMoney(most)] : null };
}

const depositOf = ({ accounts }: Bank) => accounts.find(({ isFixed }) => isFixed);

const getFields = ({ accounts }: Bank): FieldList<NameOf<Values>> => [{ content: <DepositNote />, id: "note", kind: "content" }, AMOUNT, MONTHS, WHY, { accounts: accounts.filter(isReceiver), kind: "accounts", label: "Send the money to", name: "account" }, AGREE];

function DepositNote() {
  const { t, tName } = useTranslation();

  const deposit = depositOf(useBank());

  return deposit && <Note>{t("{} {} holds LKR {}. In this demo you can borrow up to {}% of it.", tName(deposit.name), maskNumber(deposit.number), formatMoney(deposit.balance), 80)}</Note>;
}

const getSlip = (bank: Bank, { account, amount, months }: Values): FlowSlip => ({ amount: toNumber(amount), account: "fixed", rows: [{ name: "To", value: accountName(bank, account) }, { detail: ["Estimate at a sample {}% a year", RATE], name: "Monthly payment", value: monthlyPayment(toNumber(amount), RATE, Number(months)) }], title: "You’d like to borrow" });
