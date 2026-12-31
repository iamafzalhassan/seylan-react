import { FeaturePage } from "@/app/FeaturePage";
import { type Bank, isPayer } from "@/domain/bank";
import { payBill } from "@/domain/bills";
import { digitsOf, formatMoney, toNumber } from "@/domain/money";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import { type Field, type FieldList, type NameOf, optionsOf, type Problems } from "@/features/form/fields";

import { checkBill, fromRow, leftRow } from "./billFields";

const AMOUNT: ReloadField = { kind: "amount", label: "Amount", name: "amount", quick: [100, 500, 1000, 2000] };
const NETWORK: ReloadField = { kind: "segment", label: "Network", name: "network", options: optionsOf(["Dialog", "SLT-Mobitel", "Hutch"]) };
const NUMBER: ReloadField = { isWide: true, kind: "digits", label: "Mobile number", least: 10, most: 10, name: "number", placeholder: "0770000123", wrong: ["Enter {} digits, starting with {}.", 10, 0] };

const INITIAL = { amount: "", from: "house", network: "Dialog", number: "" };

type ReloadField = Field<NameOf<Values>>;

type Values = typeof INITIAL;

export const ReloadPage = () => <FeaturePage name="Mobile reload"><Flow again="Reload another number" change={reload} check={check} getAction={({ amount }) => ["Reload LKR {}", formatMoney(toNumber(amount))]} getFields={getFields} getPayee={(_, values) => nameOf(values)} getResult={() => ({ text: "This was a demo reload. No real credit was added.", title: "Reload sent" })} getSlip={getSlip} initial={INITIAL} needsCode prefix="PAY" spends /></FeaturePage>;

const reload = (bank: Bank, values: Values, day: string): Bank => payBill(bank, { amount: toNumber(values.amount), account: values.from, name: nameOf(values), group: "Reload" }, day);

const nameOf = ({ network, number }: Values): string => `${network} reload ${number}`;

const check = (bank: Bank, values: Values): Problems<NameOf<Values>> => ({ ...checkBill(bank, values), number: digitsOf(values.number).startsWith("0") ? null : ["Start the number with 0."] });

const getFields = ({ accounts }: Bank): FieldList<NameOf<Values>> => [NETWORK, NUMBER, AMOUNT, { accounts: accounts.filter(isPayer), kind: "accounts", label: "Pay from", name: "from" }];

const getSlip = (bank: Bank, values: Values): FlowSlip => ({ amount: toNumber(values.amount), account: values.from, rows: [{ isTyped: true, name: "Number", value: values.number }, fromRow(bank, values), leftRow(bank, values)], title: ["{} reload", values.network] });
