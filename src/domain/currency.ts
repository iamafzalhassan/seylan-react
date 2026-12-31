import type { Message } from "@/i18n/message";

import type { Bank, Currency, Direction, Trip, Wallet } from "./bank";
import { updateCard } from "./cards";
import { daysBetween } from "./day";
import { credit, debit } from "./ledger";
import { paymentProblem } from "./limits";
import { formatMoney, roundCents } from "./money";

const COLLECTED = 3;

export const RATES: readonly Rate[] = [{ buy: 301.5, sell: 309.2, name: "US dollar", code: "USD" }, { buy: 346.1, sell: 358.4, name: "Euro", code: "EUR" }, { buy: 397.8, sell: 411.6, name: "British pound", code: "GBP" }, { buy: 194.2, sell: 203.5, name: "Australian dollar", code: "AUD" }, { buy: 81.4, sell: 84.9, name: "UAE dirham", code: "AED" }, { buy: 3.35, sell: 3.62, name: "Indian rupee", code: "INR" }, { buy: 1.94, sell: 2.05, name: "Japanese yen", code: "JPY" }];

const RATE_BY_CODE = Object.fromEntries(RATES.map((rate) => [rate.code, rate])) as Readonly<Record<Currency, Rate>>;

const READY = 2;

interface ExchangeInput {
  readonly amount: number;

  readonly account: string;

  readonly code: Currency;

  readonly way: Direction;
}

export interface Rate {
  readonly buy: number;
  readonly sell: number;

  readonly name: string;

  readonly code: Currency;
}

interface Swap {
  readonly other: number;
  readonly rate: number;
}

interface TripInput {
  readonly usesCard: boolean;

  readonly budget: number;

  readonly end: string;
  readonly place: string;
  readonly start: string;
}

export const addTripSpending = (bank: Bank, { amount, name }: { readonly amount: number; readonly name: string }, day: string): Bank => ({ ...bank, trip: bank.trip && { ...bank.trip, spent: [{ amount, date: day, name }, ...bank.trip.spent] } });

export function collectRemittance(bank: Bank, ref: string, account: string, day: string): Bank {
  const remittance = bank.abroad.find((item) => item.ref === ref && item.stage === READY);
  if (!remittance) return bank;
  const paid = credit(bank, { amount: toRupees(remittance.sent, remittance.currency), account, name: remittance.sender, kind: "From abroad" }, day);
  return { ...paid, abroad: paid.abroad.map((item) => item.ref === ref ? { ...item, stage: COLLECTED } : item) };
}

export const toRupees = (amount: number, code: Currency): number => roundCents(amount * rateOf(code).buy);

export const rateOf = (code: Currency): Rate => RATE_BY_CODE[code];

export const daysOf = (trip: Trip): number => daysBetween(trip.start, trip.end) + 1;

export const endTrip = (bank: Bank): Bank => bank.trip ? { ...updateCard(bank, { allowsOverseas: bank.trip.wasOverseas }), trip: null } : bank;

export function exchange(bank: Bank, input: ExchangeInput, day: string): Bank {
  if (input.amount <= 0 || exchangeProblem(bank, input)) throw new Error("Exchange refused");
  const { amount, account, code, way } = input;
  const { other, rate } = swapOf(input);
  const entry = { amount, account, name: `${code} wallet`, kind: "Currency exchange" } as const;
  const paid = way === "buy" ? debit(bank, entry, day) : credit(bank, entry, day);
  const wallets = findWallet(paid, code) ? paid.wallets : [...paid.wallets, { balance: 0, code }];
  return { ...paid, exchanges: [{ other, rate, date: day, code, way }, ...paid.exchanges], wallets: wallets.map((wallet) => wallet.code === code ? { ...wallet, balance: roundCents(wallet.balance + (way === "buy" ? other : -other)) } : wallet) };
}

export function exchangeProblem(bank: Bank, input: ExchangeInput): Message | null {
  const { other } = swapOf(input);
  const held = findWallet(bank, input.code)?.balance ?? 0;
  if (!other) return ["Enter a larger amount."];
  if (input.way === "buy") return paymentProblem(bank, input.account, input.amount);
  return other > held ? ["You have {} to change.", `${input.code} ${formatMoney(held)}`] : null;
}

export function swapOf({ amount, code, way }: Pick<ExchangeInput, "amount" | "code" | "way">): Swap {
  const rate = way === "buy" ? rateOf(code).sell : rateOf(code).buy;
  return { other: roundCents(amount / rate), rate };
}

export const findWallet = (bank: Bank, code: Currency): Wallet | undefined => bank.wallets.find((wallet) => wallet.code === code);

export const startTrip = (bank: Bank, trip: TripInput): Bank => ({ ...updateCard(bank, { allowsOverseas: trip.usesCard || bank.card.allowsOverseas }), trip: { ...trip, wasOverseas: bank.card.allowsOverseas, spent: [] } });
