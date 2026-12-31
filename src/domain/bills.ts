import type { Bank, Biller, Payment } from "./bank";
import { addDays } from "./day";
import { debit } from "./ledger";
import { billProblem, paymentProblem } from "./limits";
import { roundCents } from "./money";
import { countUp, lastRef } from "./refs";

export const ETF_SHARE = 0.03;

interface BillInput {
  readonly amount: number;
  readonly kept?: number | undefined;

  readonly account: string;
  readonly name: string;

  readonly group: Payment["group"];
}

interface BillerInput {
  readonly category: string;
  readonly company: string;
  readonly nick: string;
  readonly number: string;
}

interface BillerPayment {
  readonly amount: number;
  readonly kept?: number | undefined;

  readonly account: string;
  readonly id: string;
}

interface EtfDraft {
  readonly earnings: string;
  readonly month: string;
  readonly staff: string;
}

interface EtfInput {
  readonly amount: number;

  readonly account: string;
  readonly month: string;
  readonly staff: string;
  readonly type: string;
  readonly draft?: string | undefined;
}

interface GiftInput {
  readonly isMonthly: boolean;

  readonly amount: number;

  readonly account: string;
  readonly name: string;
}

export function give(bank: Bank, { isMonthly, amount, account, name }: GiftInput, day: string): Bank {
  if (amount <= 0 || paymentProblem(bank, account, amount)) throw new Error("Payment refused");
  const paid = record(isMonthly ? repeatGift(bank, { amount, account, name }, day) : bank, { amount, account, name, group: "Giving" }, day);
  return debit(paid, { amount, account, name, kind: "Donation" }, day);
}

function repeatGift(bank: Bank, { amount, account, name }: Omit<GiftInput, "isMonthly">, day: string): Bank {
  const next = countUp(bank);
  return { ...next, orders: [...next.orders, { amount, bank: "Giving", end: "", from: account, id: `s${next.counter}`, name, next: addDays(day, 30), note: "", number: "Donation", every: "Monthly", status: "Active" }] };
}

export const payBillers = (bank: Bank, ids: readonly string[], account: string, day: string): Bank => ids.reduce((current, id, i) => payBiller(current, { amount: findBiller(bank, id).due, kept: roundCents(ids.slice(i + 1).reduce((sum, later) => sum + findBiller(bank, later).due, 0)), account, id }, day), bank);

export function payBiller(bank: Bank, { amount, kept, account, id }: BillerPayment, day: string): Bank {
  const biller = findBiller(bank, id);
  const paid = payBill(bank, { amount, kept, account, name: biller.nick, group: "Bill" }, day);
  return { ...paid, billers: paid.billers.map((item) => item.id === id ? { ...item, due: Math.max(0, roundCents(item.due - amount)) } : item) };
}

function findBiller(bank: Bank, id: string): Biller {
  const biller = bank.billers.find((item) => item.id === id);
  if (!biller) throw new Error(`No biller ${id}`);
  return biller;
}

export function payEtf(bank: Bank, { amount, account, month, staff, type, draft }: EtfInput, day: string): Bank {
  const paid = payBill(bank, { amount, account, name: `ETF ${type.toLowerCase()}`, group: "ETF" }, day);
  return { ...paid, etf: { ...paid.etf, drafts: paid.etf.drafts.filter(({ id }) => id !== draft), history: [{ amount, staff: Number(staff) || 0, month, ref: lastRef(paid, "PAY"), status: "Paid", type }, ...paid.etf.history] } };
}

export function payBill(bank: Bank, bill: BillInput, day: string): Bank {
  if (bill.amount <= 0 || paymentProblem(bank, bill.account, bill.amount)) throw new Error("Payment refused");
  if (billProblem(bank, bill.amount, day)) throw new Error("Payment refused: over the daily bill limit");
  return debit(record(bank, bill, day), { amount: bill.amount, kept: bill.kept, account: bill.account, name: bill.name, kind: "Bill payment" }, day);
}

function record(bank: Bank, { amount, account, name, group }: BillInput, day: string): Bank {
  const next = countUp(bank);
  return { ...next, payments: [{ amount, date: day, from: account, name, ref: lastRef(next, "PAY"), group, status: "Paid" }, ...next.payments] };
}

export const removeBiller = (bank: Bank, id: string): Bank => ({ ...bank, billers: bank.billers.filter((biller) => biller.id !== id) });

export const removeEtfDraft = (bank: Bank, id: string): Bank => ({ ...bank, etf: { ...bank.etf, drafts: bank.etf.drafts.filter((draft) => draft.id !== id) } });

export const saveEmployer = (bank: Bank, employer: Bank["etf"]["employer"]): Bank => ({ ...bank, etf: { ...bank.etf, employer } });

export function saveBiller(bank: Bank, biller: BillerInput, id?: string): Bank {
  if (id) return { ...bank, billers: bank.billers.map((item) => item.id === id ? { ...item, ...biller } : item) };
  const next = countUp(bank);
  return { ...next, billers: [...next.billers, { ...biller, due: 0, dueDate: "", id: `b${next.counter}` }] };
}

export function saveEtfDraft(bank: Bank, draft: EtfDraft): Bank {
  const next = countUp(bank);
  return { ...next, etf: { ...next.etf, drafts: [{ ...draft, id: `e${next.counter}` }, ...next.etf.drafts] } };
}
