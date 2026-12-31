import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Bank, isPayer } from "@/domain/bank";
import { addDays, today } from "@/domain/day";
import { formatMoney, toNumber } from "@/domain/money";
import { addRequest } from "@/domain/requests";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import { type Field, type FieldList, type NameOf, optionsOf, type Row } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { Note } from "@/ui/Note";

const CHILD_DAYS = 6570;

const FIXED = "Fixed deposit";
const FOR_CHILD = "Children’s savings";

const TERMS = { 3: { rate: 7.25, name: "3 months" }, 6: { rate: 7.5, name: "6 months" }, 12: { rate: 8, name: "12 months" }, 24: { rate: 8.5, name: "24 months" }, 60: { rate: 9, name: "60 months" } } as const;

const AGREE: OpenField = { kind: "check", label: "I confirm these details are correct", must: "Tick this to continue.", name: "agree" };
const AMOUNT: OpenField = { kind: "amount", label: "First deposit", name: "amount", quick: [10000, 50000, 100000] };
const CHILD: OpenField = { kind: "text", label: "Child’s full name", name: "child" };
const KIND: OpenField = { kind: "segment", label: "Account type", name: "kind", options: optionsOf(["Savings", FIXED, FOR_CHILD]) };
const NICK: OpenField = { kind: "text", label: "Account name", name: "nick", placeholder: "For example, Holiday fund" };
const PAYOUT: OpenField = { kind: "segment", label: "Pay interest", name: "payout", options: optionsOf(["Every month", "At the end"]) };
const RENEW: OpenField = { hasBlank: false, isWide: true, kind: "select", label: "When it ends", name: "renew", options: optionsOf(["Renew with interest", "Renew and pay out interest", "Pay everything to my account"]) };
const TERM: OpenField = { kind: "segment", label: "Keep it for", name: "term", options: Object.entries(TERMS).map(([value, { name }]) => ({ label: name, value })) };

const INITIAL = { agree: false, amount: "", birth: "", child: "", from: "salary", kind: "Savings", nick: "", payout: "At the end", renew: "Renew with interest", term: "12" };

type OpenField = Field<NameOf<Values>>;

type Values = typeof INITIAL;

interface Estimate {
  readonly interest: number;
  readonly rate: number;

  readonly name: MessageKey;
}

export const OpenPage = () => <FeaturePage name="Open an account"><Flow again="Open another" change={request} getAction={() => "Send request"} getFields={getFields} getResult={() => ({ text: "We’ll message you when the account is ready. No money has moved yet.", title: "Request sent" })} getSlip={getSlip} initial={INITIAL} intro="Choose what you’re saving for. Your branch reviews the request before any money moves." needsCode prefix="REQ" spends /></FeaturePage>;

const request = (bank: Bank, { kind, nick }: Values, day: string): Bank => addRequest(bank, { detail: nick, type: kind === "Savings" ? "Savings account" : kind }, day);

function getFields({ accounts }: Bank, values: Values): FieldList<NameOf<Values>> {
  const isFixed = values.kind === FIXED;
  const isForChild = values.kind === FOR_CHILD;
  const birth: OpenField = { kind: "date", label: "Child’s date of birth", max: today(), min: addDays(today(), -CHILD_DAYS), name: "birth" };
  const from: OpenField = { accounts: accounts.filter(isPayer), kind: "accounts", label: "Pay the first deposit from", name: "from" };
  const estimate: OpenField = { content: <EstimateNote estimate={estimateOf(values)} />, id: "estimate", kind: "content" };
  return [KIND, NICK, isForChild && CHILD, isForChild && birth, from, AMOUNT, isFixed && TERM, isFixed && PAYOUT, isFixed && RENEW, isFixed && estimate, AGREE];
}

function EstimateNote({ estimate: { interest, name, rate } }: { readonly estimate: Estimate }) {
  const { t } = useTranslation();

  return <Note>{t("At a sample rate of {}% a year, you’d earn about LKR {} before tax over {}. This isn’t a live rate.", rate, formatMoney(interest), name)}</Note>;
}

function estimateOf({ amount, term }: Values): Estimate {
  const { name, rate } = TERMS[term as unknown as keyof typeof TERMS];
  return { interest: toNumber(amount) * rate / 100 * Number(term) / 12, rate, name };
}

function getSlip(bank: Bank, values: Values): FlowSlip {
  const interest: Row = { detail: "Estimate, before tax", name: "Interest earned", value: estimateOf(values).interest };
  return { amount: toNumber(values.amount), account: values.from, rows: [{ isTyped: true, name: "Name", value: values.nick }, { name: "From", value: accountName(bank, values.from) }, ...values.kind === FIXED ? [interest] : []], title: ["First deposit, {}", values.kind.toLowerCase()] };
}
