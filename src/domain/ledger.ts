import { type Account, type ActivityKind, type Bank, findAccount } from "./bank";
import { roundCents } from "./money";
import { countUp } from "./refs";

const ROUNDED_KINDS: readonly ActivityKind[] = ["Bill payment", "QR payment"];

interface Entry {
  readonly amount: number;
  readonly kept?: number | undefined;

  readonly account: string;
  readonly name: string;

  readonly kind: ActivityKind;
}

interface LockRequest {
  readonly amount: number;

  readonly account: string;
}

export function lockMoney(bank: Bank, { amount, account }: LockRequest, day: string): Bank {
  const paid = countUp(debit(bank, { amount, account, name: "Money lock", kind: "Own transfer" }, day));
  return { ...paid, locks: [{ amount, account, date: day, id: `h${paid.counter}`, status: "Locked" }, ...paid.locks] };
}

export function releaseLock(bank: Bank, id: string, day: string): Bank {
  const lock = bank.locks.find((item) => item.id === id && item.status === "Visit a branch");
  if (!lock) return bank;
  const paid = credit(bank, { amount: lock.amount, account: lock.account, name: "Money lock", kind: "Own transfer" }, day);
  return { ...paid, locks: paid.locks.filter((item) => item !== lock) };
}

export const requestUnlock = (bank: Bank, id: string): Bank => ({ ...bank, locks: bank.locks.map((lock) => lock.id === id ? { ...lock, status: "Visit a branch" } : lock) });

export function debit(bank: Bank, entry: Entry, day: string): Bank {
  const paid = post(bank, { ...entry, amount: -entry.amount }, day);
  return ROUNDED_KINDS.includes(entry.kind) && !accountOf(paid, entry.account).isLinked ? roundUp(paid, entry, day) : paid;
}

function roundUp(bank: Bank, { amount, kept = 0, account, name }: Entry, day: string): Bank {
  const plan = bank.roundUps;
  const spare = roundCents(Math.ceil(amount / plan.to) * plan.to - amount);
  const hasGoal = bank.goals.some((goal) => goal.id === plan.goal);
  if (!plan.isOn || !hasGoal || !spare || accountOf(bank, account).balance < spare + kept) return bank;
  const saved = post(bank, { amount: -spare, account, name: "Round-up", kind: "Own transfer" }, day);
  return { ...saved, goals: saved.goals.map((goal) => goal.id === plan.goal ? { ...goal, saved: roundCents(goal.saved + spare) } : goal), roundUps: { ...plan, total: roundCents(plan.total + spare), items: [{ amount: spare, date: day, name }, ...plan.items] } };
}

export const credit = (bank: Bank, entry: Entry, day: string): Bank => post(bank, entry, day);

function post(bank: Bank, { amount, account: id, name, kind }: Entry, day: string): Bank {
  const account = accountOf(bank, id);
  const accounts = bank.accounts.map((item) => item === account ? { ...item, balance: roundCents(item.balance + amount) } : item);
  return { ...bank, accounts, activity: account.isLinked ? bank.activity : [{ amount, account: id, date: day, name, kind }, ...bank.activity] };
}

function accountOf(bank: Bank, id: string): Account {
  const account = findAccount(bank, id);
  if (!account) throw new Error(`No account ${id}`);
  return account;
}
