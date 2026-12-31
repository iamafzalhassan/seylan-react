import type { Message } from "@/i18n/message";

import { type Bank, findAccount } from "./bank";
import { formatMoney, totalOf } from "./money";

export const FROZEN: Message = ["Everything is frozen. Unfreeze it on the Safety page first."];

export function billProblem(bank: Bank, amount: number, day: string): Message | null {
  const paid = bank.payments.filter((payment) => payment.date === day && payment.group !== "Giving");
  return totalOf(paid) + amount > bank.settings.billLimit ? ["That would pass your daily bill limit. You can change it in Settings."] : null;
}

export function leftToSend(bank: Bank, day: string): number {
  const sent = bank.transfers.filter((transfer) => transfer.date === day && transfer.status === "Sent" && transfer.kind !== "own");
  return Math.max(0, bank.settings.transferLimit - totalOf(sent));
}

export function paymentProblem(bank: Bank, accountId: string, amount: number): Message | null {
  if (bank.safety.isFrozen) return FROZEN;
  const account = findAccount(bank, accountId);
  if (!account) return ["Choose an account."];
  return amount > account.balance ? ["That’s more than the LKR {} in {}.", formatMoney(account.balance), account.name] : null;
}
