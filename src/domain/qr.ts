import type { Bank } from "./bank";
import { credit, debit } from "./ledger";
import { paymentProblem } from "./limits";
import { countUp, lastRef } from "./refs";

interface CodeInput {
  readonly amount: number;

  readonly account: string;
  readonly code: string;
  readonly person: string;
}

interface ShopInput {
  readonly amount: number;

  readonly account: string;
  readonly name: string;
}

interface SplitInput {
  readonly total: number;

  readonly name: string;

  readonly people: readonly string[];
}

export function cancelCode(bank: Bank, ref: string, day: string): Bank {
  const code = bank.codes.find((item) => item.ref === ref && item.status === "Ready");
  if (!code) return bank;
  const paid = credit(bank, { amount: code.amount, account: code.account, name: "Cash code cancelled", kind: "Refund" }, day);
  return { ...paid, codes: paid.codes.map((item) => item.ref === ref ? { ...item, status: "Cancelled" } : item) };
}

export function createCode(bank: Bank, { amount, account, code, person }: CodeInput, day: string): Bank {
  if (amount <= 0 || paymentProblem(bank, account, amount)) throw new Error("Payment refused");
  const paid = countUp(debit(bank, { amount, account, name: "Cash without a card", kind: "Cash" }, day));
  return { ...paid, codes: [{ amount, account, code, date: day, person, ref: lastRef(paid, "ATM"), status: "Ready" }, ...paid.codes] };
}

export function createSplit(bank: Bank, { total, name, people }: SplitInput, day: string): Bank {
  const next = countUp(bank);
  const amount = shareOf(total, people.length);
  return { ...next, splits: [{ total, date: day, id: `t${next.counter}`, name, shares: people.map((person) => ({ isPaid: false, amount, name: person })) }, ...next.splits] };
}

export const shareOf = (total: number, others: number): number => Math.floor(Math.round(total * 100) / (others + 1)) / 100;

export const markPaid = (bank: Bank, id: string, place: number): Bank => ({ ...bank, splits: bank.splits.map((split) => split.id === id ? { ...split, shares: split.shares.map((share, i) => i === place ? { ...share, isPaid: true } : share) } : split) });

export function payShop(bank: Bank, { amount, account, name }: ShopInput, day: string): Bank {
  if (amount <= 0 || paymentProblem(bank, account, amount)) throw new Error("Payment refused");
  const paid = countUp(debit(bank, { amount, account, name, kind: "QR payment" }, day));
  return { ...paid, shopPayments: [{ amount, date: day, from: account, name, ref: lastRef(paid, "QR") }, ...paid.shopPayments] };
}
