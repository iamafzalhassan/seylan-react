import type { Bank, Interval } from "./bank";
import { countUp } from "./refs";

interface OrderInput {
  readonly amount: number;

  readonly end: string;
  readonly from: string;
  readonly next: string;
  readonly note: string;
  readonly person: string;

  readonly every: Interval;
}

export const cancelTransfer = (bank: Bank, ref: string): Bank => ({ ...bank, transfers: bank.transfers.map((transfer) => transfer.ref === ref && transfer.status === "Scheduled" ? { ...transfer, status: "Cancelled" } : transfer) });

export function createOrder(bank: Bank, { person: id, ...order }: OrderInput): Bank {
  const person = bank.people.find((item) => item.id === id);
  if (!person || bank.safety.isFrozen || order.amount <= 0) throw new Error("Standing order refused");
  const next = countUp(bank);
  return { ...next, orders: [...next.orders, { ...order, bank: person.bank, id: `s${next.counter}`, name: person.name, number: person.number, status: "Active" }] };
}

export const stopOrder = (bank: Bank, id: string): Bank => ({ ...bank, orders: bank.orders.filter((order) => order.id !== id) });

export const toggleOrder = (bank: Bank, id: string): Bank => ({ ...bank, orders: bank.orders.map((order) => order.id === id ? { ...order, status: order.status === "Active" ? "Paused" : "Active" } : order) });
