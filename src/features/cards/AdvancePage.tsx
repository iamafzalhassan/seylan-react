import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Bank, isReceiver } from "@/domain/bank";
import { advanceProblem, mostAdvance, takeAdvance } from "@/domain/cards";
import { formatMoney, maskNumber, toNumber } from "@/domain/money";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import type { FieldList, NameOf } from "@/features/form/fields";

import { UnlessBlocked } from "./BlockedCard";

const INITIAL = { amount: "", to: "salary" };

type Values = typeof INITIAL;

export const AdvancePage = () => <FeaturePage name="Cash advance"><UnlessBlocked><Flow again="Take another" change={(bank, { amount, to }, day) => takeAdvance(bank, { amount: toNumber(amount), account: to }, day)} check={(bank, { amount }) => ({ amount: advanceProblem(bank, toNumber(amount)) })} getAction={({ amount }) => ["Move LKR {}", formatMoney(toNumber(amount))]} getFields={getFields} getResult={() => ({ text: "This was a demo advance. No real money moved.", title: "Money moved" })} getSlip={getSlip} initial={INITIAL} intro="Move money from your card limit into an account. Interest usually starts the same day." needsCode prefix="ADV" warning="Cash advances cost more than card purchases. Check the fee and rate with the bank first." /></UnlessBlocked></FeaturePage>;

const getFields = ({ accounts, card }: Bank): FieldList<NameOf<Values>> => [{ hint: ["Up to LKR {}", formatMoney(mostAdvance(card))], kind: "amount", label: "Amount", name: "amount", quick: [10000, 25000, 50000] }, { accounts: accounts.filter(isReceiver), kind: "accounts", label: "Move to", name: "to" }];

const getSlip = (bank: Bank, { amount, to }: Values): FlowSlip => ({ amount: toNumber(amount), account: to, rows: [{ detail: maskNumber(bank.card.number), name: "From", value: bank.card.name }, { name: "To", value: accountName(bank, to) }, { name: "Card limit left", value: bank.card.available - toNumber(amount) }], title: "Cash advance" });
