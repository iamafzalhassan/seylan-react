import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Bank, isPayer, isReceiver, type Loan } from "@/domain/bank";
import { type LoanAction, loanProblem, payLoan, topUpLoan } from "@/domain/loans";
import { formatMoney, toNumber } from "@/domain/money";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import type { Field, FieldList, NameOf, Problems } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Note } from "@/ui/Note";

const AMOUNT: GoldField = { kind: "amount", label: "Amount", name: "amount" };

const WHAT: GoldField = { kind: "segment", label: "What would you like to do?", name: "what", options: [{ label: "Pay part of it", value: "pay" }, { label: "Borrow more", value: "top" }] };

type GoldField = Field<NameOf<Values>>;

type Values = ReturnType<typeof createValues>;

interface LoanNoteProps {
  readonly loan: Loan;
  readonly what: LoanAction;
}

export function GoldPage() {
  const { loans } = useBank();

  return <FeaturePage name="Gold loans"><Flow again="Do something else" change={change} check={check} derive={keepPayer} getAction={({ amount, what }) => [what === "pay" ? "Pay LKR {}" : "Borrow LKR {}", formatMoney(toNumber(amount))]} getFields={getFields} getPayee={payeeOf} getResult={(_, { what }) => ({ text: "This was a demo. No real money moved.", title: what === "pay" ? "Payment made" : "Money added to your account" })} getSlip={getSlip} initial={createValues(loans.find(({ isGold }) => isGold)?.id ?? "")} needsCode prefix="LN" warning={({ what }) => what === "pay" ? "Part payments can’t be reversed." : "A top-up raises what you owe and the interest you pay."} /></FeaturePage>;
}

const change = (bank: Bank, values: Values, day: string): Bank => (values.what === "pay" ? payLoan : topUpLoan)(bank, inputOf(values), day);

const check = (bank: Bank, values: Values): Problems<NameOf<Values>> => ({ amount: loanProblem(bank, inputOf(values), values.what) });

const inputOf = ({ amount, from, loan }: Values) => ({ amount: toNumber(amount), account: from, id: loan });

const keepPayer = (_: string, values: Values): Values => values.what === "pay" && values.from === "minor" ? { ...values, from: "salary" } : values;

function getFields({ accounts, loans }: Bank, { loan, what }: Values): FieldList<NameOf<Values>> {
  const chosen = loans.find(({ id }) => id === loan);
  const from: GoldField = { accounts: accounts.filter(what === "pay" ? isPayer : isReceiver), kind: "accounts", label: what === "pay" ? "Pay from" : "Send the money to", name: "from" };
  const pick: GoldField = { hasBlank: false, isWide: true, kind: "select", label: "Gold loan", name: "loan", options: loans.filter(({ isGold }) => isGold).map(({ detail, id, number }) => ({ label: ["{}, {}", number, detail], value: id })) };
  return [WHAT, pick, chosen !== undefined && { content: <LoanNote loan={chosen} what={what} />, id: "note", kind: "content" }, AMOUNT, from];
}

const payeeOf = ({ loans }: Bank, { loan, what }: Values): string => what === "pay" ? `Gold loan ${loans.find(({ id }) => id === loan)?.number ?? ""}` : "";

function LoanNote({ loan: { due, extra, left }, what }: LoanNoteProps) {
  const { showDay, t } = useTranslation();

  return <Note>{what === "pay" ? t("LKR {} left to pay. Redeem by {}.", formatMoney(left), showDay(due)) : t("You can borrow up to LKR {} more against these items.", formatMoney(extra))}</Note>;
}

function getSlip(bank: Bank, { amount, from, loan, what }: Values): FlowSlip {
  const chosen = bank.loans.find(({ id }) => id === loan);
  const change = what === "pay" ? -toNumber(amount) : toNumber(amount);
  return { amount: toNumber(amount), account: from, rows: [{ detail: chosen?.detail, name: "Loan", value: chosen?.number }, { name: what === "pay" ? "From" : "To", value: accountName(bank, from) }, { name: "You’ll owe", value: Math.max(0, (chosen?.left ?? 0) + change) }], title: what === "pay" ? "Paying off" : "Borrowing" };
}

const createValues = (loan: string) => ({ amount: "", from: "salary", loan, what: "pay" as LoanAction });
