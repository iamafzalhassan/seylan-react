import type { Message } from "@/i18n/message";

import type { Bank, Loan } from "./bank";
import { credit, debit } from "./ledger";
import { FROZEN, paymentProblem } from "./limits";
import { formatMoney, roundCents } from "./money";
import { countUp, lastRef } from "./refs";

const DEPOSIT_SHARE = 0.8;

export type LoanAction = "pay" | "top";

interface LoanInput {
  readonly amount: number;

  readonly account: string;
  readonly id: string;
}

export const mostAgainst = (deposit: number): number => Math.floor(deposit * DEPOSIT_SHARE);

export function monthlyPayment(amount: number, yearlyRate: number, months: number): number {
  const rate = yearlyRate / 1200;
  return rate ? amount * rate / (1 - (1 + rate) ** -months) : amount / months;
}

export function payLoan(bank: Bank, input: LoanInput, day: string): Bank {
  if (input.amount <= 0 || loanProblem(bank, input, "pay")) throw new Error("Loan payment refused");
  const loan = findLoan(bank, input.id);
  const paid = debit(bank, { amount: input.amount, account: input.account, name: nameOf(loan), kind: "Loan payment" }, day);
  return record(paid, { ...loan, left: roundCents(loan.left - input.amount) }, "Part payment", input.amount, day);
}

export function loanProblem(bank: Bank, { amount, account, id }: LoanInput, action: LoanAction): Message | null {
  const { extra, left } = findLoan(bank, id);
  if (action === "top") return amount > extra ? ["You can borrow up to LKR {} more.", formatMoney(extra)] : null;
  if (bank.safety.isFrozen) return FROZEN;
  return amount > left ? ["You only owe LKR {}.", formatMoney(left)] : paymentProblem(bank, account, amount);
}

function findLoan(bank: Bank, id: string): Loan {
  const loan = bank.loans.find((item) => item.id === id);
  if (!loan) throw new Error(`No loan ${id}`);
  return loan;
}

const nameOf = ({ name, number }: Loan): string => `${name} ${number}`;

function record(bank: Bank, loan: Loan, type: string, amount: number, day: string): Bank {
  const next = countUp(bank);
  return { ...next, loanEvents: [{ amount, date: day, name: nameOf(loan), ref: lastRef(next, "LN"), type, status: "Paid" }, ...next.loanEvents], loans: next.loans.map((item) => item.id === loan.id ? loan : item) };
}

export function topUpLoan(bank: Bank, input: LoanInput, day: string): Bank {
  if (input.amount <= 0 || loanProblem(bank, input, "top")) throw new Error("Top-up refused");
  const { amount, account, id } = input;
  const loan = findLoan(bank, id);
  const paid = credit(bank, { amount, account, name: nameOf(loan), kind: "Loan" }, day);
  return record(paid, { ...loan, extra: roundCents(loan.extra - amount), left: roundCents(loan.left + amount), total: roundCents(loan.total + amount) }, "Top-up", amount, day);
}
