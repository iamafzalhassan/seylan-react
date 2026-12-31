import { FeaturePage } from "@/app/FeaturePage";
import { type Bank, isPayer } from "@/domain/bank";
import { give } from "@/domain/bills";
import { formatMoney, toNumber } from "@/domain/money";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import { type Field, type FieldList, type NameOf, optionsOf, type Row } from "@/features/form/fields";
import type { Text } from "@/i18n/message";

import { leftRow } from "./billFields";
import { CAUSES } from "./causes";

const AMOUNT: GiftField = { kind: "amount", label: "Amount", name: "amount", quick: [500, 1000, 2500, 5000] };
const CAUSE: GiftField = { items: CAUSES, kind: "picks", label: "Give to", name: "cause" };
const OFTEN: GiftField = { kind: "segment", label: "How often", name: "often", options: optionsOf(["Once", "Every month"]) };
const QUIET: GiftField = { kind: "check", label: "Don’t share my name with them", name: "quiet" };

const INITIAL = { amount: "", cause: "", from: "salary", often: "Once", quiet: false };

type GiftField = Field<NameOf<Values>>;

type Values = typeof INITIAL;

export const GivingPage = () => <FeaturePage name="Giving"><Flow again="Give again" change={giveOnce} getAction={({ amount }) => ["Give LKR {}", formatMoney(toNumber(amount))]} getFields={getFields} getPayee={(_, values) => causeOf(values)} getResult={(_, values) => ({ text: thanksFor(values), title: "Thank you for giving" })} getRows={(_, { quiet }): readonly Row[] => [{ name: "Your name", value: quiet ? "Hidden" : "Shared" }]} getSlip={getSlip} initial={INITIAL} intro="Give once or every month. These causes are made up for the design." needsCode prefix="PAY" spends /></FeaturePage>;

const giveOnce = (bank: Bank, values: Values, day: string): Bank => give(bank, { isMonthly: isMonthly(values), amount: toNumber(values.amount), account: values.from, name: causeOf(values) }, day);

const isMonthly = ({ often }: Values): boolean => often === "Every month";

const causeOf = ({ cause }: Values): string => CAUSES.find(({ id }) => id === cause)?.name ?? "";

const getFields = ({ accounts }: Bank): FieldList<NameOf<Values>> => [CAUSE, OFTEN, AMOUNT, { accounts: accounts.filter(isPayer), kind: "accounts", label: "Give from", name: "from" }, QUIET];

const thanksFor = (values: Values): Text => isMonthly(values) ? "You can stop it any time under Standing orders. This was a demo, so no real money moved." : "This was a demo donation. No real money moved.";

const getSlip = (bank: Bank, values: Values): FlowSlip => ({ amount: toNumber(values.amount), account: values.from, rows: [{ name: "To", value: causeOf(values) }, { name: "How often", value: values.often }, leftRow(bank, values)], title: "You’re giving" });
