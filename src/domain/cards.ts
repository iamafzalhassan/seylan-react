import type { Message } from "@/i18n/message";

import type { Bank, Card, CardPayment, VirtualCard } from "./bank";
import { credit, debit } from "./ledger";
import { FROZEN, paymentProblem } from "./limits";
import { formatMoney, roundCents } from "./money";
import { countUp, lastRef } from "./refs";
import { addRequest } from "./requests";

const MIN_SPLIT = 5000;

const PLAN_FEES: Readonly<Record<number, number>> = { 3: 2, 6: 4, 12: 7 };

export const PLAN_MONTHS = [3, 6, 12] as const;

export const REWARDS = [{ credit: 1000, points: 1000, id: "bill1", name: "LKR 1,000 off your card bill", icon: "card" }, { credit: 5000, points: 5000, id: "bill5", name: "LKR 5,000 off your card bill", icon: "card" }, { credit: 0, points: 2500, id: "food", name: "Supermarket voucher, LKR 2,500", icon: "gift" }, { credit: 0, points: 3000, id: "fuel", name: "Fuel voucher, LKR 3,000", icon: "gift" }, { credit: 0, points: 10000, id: "phone", name: "Phone voucher, LKR 10,000", icon: "gift" }] as const;

type Reward = (typeof REWARDS)[number];

interface BlockInput {
  readonly address: string;
  readonly reason: string;
}

interface CardMoney {
  readonly amount: number;

  readonly account: string;
}

interface PlanCost {
  readonly each: number;
  readonly fee: number;
  readonly total: number;
}

interface PlanInput {
  readonly months: number;

  readonly id: string;
}

interface VirtualCardInput {
  readonly isSingleUse: boolean;

  readonly limit: number;

  readonly name: string;
}

export const blockCard = (bank: Bank, { address, reason }: BlockInput, day: string): Bank => addRequest(updateCard(bank, { isBlocked: true, isFrozen: false }), { detail: `${reason}, send to ${address.toLowerCase()}`, type: "Replacement card" }, day);

export const updateCard = (bank: Bank, changes: Partial<Card>): Bank => ({ ...bank, card: { ...bank.card, ...changes } });

export function chargeVirtual(bank: Bank, id: string, amount: number, day: string): Bank {
  const virtual = findVirtual(bank, id);
  if (amount <= 0 || chargeProblem(bank, id, amount)) throw new Error("Card payment refused");
  const charged = spendOnCard(bank, { amount, category: "Shopping", name: virtual.name }, day);
  return { ...charged, virtualCards: charged.virtualCards.map((item) => item.id === id ? { ...item, isUsed: item.isSingleUse, spent: roundCents(item.spent + amount) } : item) };
}

export function chargeProblem(bank: Bank, id: string, amount: number): Message | null {
  const { card } = bank;
  const virtual = findVirtual(bank, id);
  const left = Math.min(virtual.limit - virtual.spent, card.available);
  if (bank.safety.isFrozen) return FROZEN;
  if (virtual.isFrozen || card.isFrozen) return ["Unfreeze your card first."];
  if (!card.allowsOnline) return ["Turn on online payments in Card controls first."];
  if (card.mostPerPayment && amount > card.mostPerPayment) return ["Your limit for one payment is LKR {}.", formatMoney(card.mostPerPayment)];
  return virtual.isUsed || amount > left ? ["This card can spend up to LKR {}.", formatMoney(virtual.isUsed ? 0 : left)] : null;
}

function findVirtual(bank: Bank, id: string): VirtualCard {
  const virtual = bank.virtualCards.find((item) => item.id === id);
  if (!virtual) throw new Error(`No virtual card ${id}`);
  return virtual;
}

function spendOnCard(bank: Bank, { amount, category, name }: Pick<CardPayment, "amount" | "category" | "name">, day: string): Bank {
  const next = countUp(updateCard(bank, { available: roundCents(bank.card.available - amount) }));
  return { ...next, cardPayments: [{ isBilled: false, isSplit: false, amount, category, date: day, id: `c${next.counter}`, name }, ...next.cardPayments] };
}

export function createVirtual(bank: Bank, { isSingleUse, limit, name }: VirtualCardInput): Bank {
  const next = countUp(bank);
  return { ...next, virtualCards: [...next.virtualCards, { isFrozen: false, isSingleUse, isUsed: false, limit, spent: 0, id: `v${next.counter}`, name, number: String(1000 + next.counter * 7919 % 9000) }] };
}

export function payCard(bank: Bank, { amount, account }: CardMoney, day: string): Bank {
  const { card } = bank;
  if (amount <= 0 || amount > usedOnCard(card) || paymentProblem(bank, account, amount)) throw new Error("Card payment refused");
  const paid = debit(bank, { amount, account, name: `${card.name} payment`, kind: "Card payment" }, day);
  return countUp(updateCard(paid, takeOffBill(card, amount)));
}

export const usedOnCard = (card: Card): number => roundCents(card.limit - card.available);

function takeOffBill(card: Card, amount: number): Partial<Card> {
  const owed = Math.max(0, roundCents(card.owed - amount));
  return { available: roundCents(card.available + amount), minimum: Math.min(Math.max(0, roundCents(card.minimum - amount)), owed), owed };
}

export function redeemReward(bank: Bank, id: string, day: string): Bank {
  const { card } = bank;
  const reward = findReward(id);
  if (!reward || rewardProblem(bank, id)) throw new Error("Reward refused");
  const next = countUp(reward.credit ? updateCard(bank, { ...takeOffBill(card, reward.credit), minimum: Math.min(card.minimum, roundCents(card.owed - reward.credit)) }) : bank);
  return { ...next, points: next.points - reward.points, redeemed: [{ points: reward.points, date: day, name: reward.name, ref: lastRef(next, "RWD") }, ...next.redeemed] };
}

export function rewardProblem(bank: Bank, id: string): Message | null {
  const reward = findReward(id);
  if (reward && reward.points > bank.points) return ["You don’t have enough points for this yet."];
  return reward && reward.credit > bank.card.owed ? ["Your bill is only LKR {}.", formatMoney(bank.card.owed)] : null;
}

export const findReward = (id: string): Reward | undefined => REWARDS.find((reward) => reward.id === id);

export const removeVirtual = (bank: Bank, id: string): Bank => ({ ...bank, virtualCards: bank.virtualCards.filter((item) => item.id !== id) });

export function startPlan(bank: Bank, { months, id }: PlanInput): Bank {
  const purchase = splittable(bank).find((item) => item.id === id);
  if (!purchase) throw new Error("Plan refused");
  const next = countUp(bank);
  return { ...next, cardPayments: next.cardPayments.map((item) => item.id === id ? { ...item, isSplit: true } : item), plans: [{ each: planCost(purchase.amount, months).each, months, paid: 0, date: next.card.due, name: purchase.name, ref: lastRef(next, "PLN") }, ...next.plans] };
}

export function planCost(amount: number, months: number): PlanCost {
  const fee = roundCents(amount * (PLAN_FEES[months] ?? 0) / 100);
  const total = roundCents(amount + fee);
  return { each: roundCents(total / months), fee, total };
}

export const splittable = (bank: Bank): readonly CardPayment[] => bank.cardPayments.filter(({ isBilled, isSplit, amount, category }) => !isBilled && !isSplit && amount >= MIN_SPLIT && category !== "Cash");

export function takeAdvance(bank: Bank, { amount, account }: CardMoney, day: string): Bank {
  if (amount <= 0 || advanceProblem(bank, amount)) throw new Error("Cash advance refused");
  const charged = spendOnCard(bank, { amount, category: "Cash", name: "Cash advance" }, day);
  return credit(updateCard(charged, { cashLimit: roundCents(charged.card.cashLimit - amount) }), { amount, account, name: "Cash advance", kind: "Cash advance" }, day);
}

export function advanceProblem(bank: Bank, amount: number): Message | null {
  if (bank.safety.isFrozen) return FROZEN;
  if (bank.card.isFrozen) return ["Unfreeze your card first."];
  return amount > mostAdvance(bank.card) ? ["You can take up to LKR {}.", formatMoney(mostAdvance(bank.card))] : null;
}

export const mostAdvance = (card: Card): number => Math.min(card.cashLimit, card.available);

export const toggleSubscription = (bank: Bank, id: string): Bank => ({ ...bank, subscriptions: bank.subscriptions.map((item) => item.id === id ? { ...item, isOn: !item.isOn } : item) });

export const toggleVirtual = (bank: Bank, id: string): Bank => ({ ...bank, virtualCards: bank.virtualCards.map((item) => item.id === id ? { ...item, isFrozen: !item.isFrozen } : item) });
