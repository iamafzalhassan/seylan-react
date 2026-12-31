import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Bank, type Currency, isPayer } from "@/domain/bank";
import { exchange, exchangeProblem, findWallet, RATES, swapOf } from "@/domain/currency";
import { formatMoney, toNumber } from "@/domain/money";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import type { Field, FieldList, NameOf, Problems, Row } from "@/features/form/fields";

const AMOUNT: ExchangeField = { kind: "amount", label: "Amount in rupees", name: "amount", quick: [5000, 10000, 25000] };

const INITIAL: Values = { amount: "", code: "USD", from: "salary", way: "buy" };

const WAY: ExchangeField = { kind: "segment", label: "What would you like to do?", name: "way", options: [{ label: "Buy currency", value: "buy" }, { label: "Change it back", value: "sell" }] };

type ExchangeField = Field<NameOf<Values>>;

type Values = { readonly amount: string; readonly code: "" | Currency; readonly from: string; readonly way: "buy" | "sell" };

export function ExchangePage() {
  const { wallets } = useBank();

  const keepHeld = (_: string, values: Values): Values => {
    if (values.way === "buy") return values.code ? values : { ...values, code: "USD" };
    const held = wallets.filter(({ balance }) => balance > 0).map(({ code }) => code);
    return held.some((code) => code === values.code) ? values : { ...values, code: held[0] ?? "" };
  };

  return <FeaturePage name="Exchange money"><Flow again="Exchange more" change={swapMoney} check={check} derive={keepHeld} getAction={() => "Exchange now"} getFields={getFields} getResult={(bank, { code }) => ({ text: ["Your wallet now has {}.", `${code} ${formatMoney(heldOf(bank, code))}`], title: "Money exchanged" })} getRows={(_, values) => swapRows(values)} getSlip={getSlip} initial={INITIAL} needsCode /></FeaturePage>;
}

function swapMoney(bank: Bank, values: Values, day: string): Bank {
  if (!values.code) throw new Error("Exchange refused");
  return exchange(bank, { amount: toNumber(values.amount), account: values.from, code: values.code, way: values.way }, day);
}

const check = (bank: Bank, { amount, code, from, way }: Values): Problems<NameOf<Values>> => ({ amount: code ? exchangeProblem(bank, { amount: toNumber(amount), account: from, code, way }) : null });

const getFields = (bank: Bank, { way }: Values): FieldList<NameOf<Values>> => [WAY, { hasBlank: false, isWide: true, kind: "select", label: "Currency", name: "code", options: RATES.filter(({ code }) => way === "buy" || heldOf(bank, code) > 0).map(({ code, name }) => ({ label: ["{}, {}", name, code], value: code })) }, AMOUNT, { accounts: bank.accounts.filter(isPayer), kind: "accounts", label: "Rupee account", name: "from" }];

const heldOf = (bank: Bank, code: "" | Currency): number => code ? findWallet(bank, code)?.balance ?? 0 : 0;

function swapRows({ amount, code, way }: Values): readonly Row[] {
  if (!code) return [];
  const { other, rate } = swapOf({ amount: toNumber(amount), code, way });
  return [{ name: way === "buy" ? "You get" : "You give", value: `${code} ${formatMoney(other)}` }, { name: "Rate", value: rate.toFixed(2) }];
}

const getSlip = (bank: Bank, values: Values): FlowSlip => ({ amount: toNumber(values.amount), account: values.from, rows: [...swapRows(values), { name: values.way === "buy" ? "From" : "To", value: accountName(bank, values.from) }], title: values.way === "buy" ? "Spending" : "Getting back" });
