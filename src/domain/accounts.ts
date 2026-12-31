import { type Activity, type Bank, findAccount, type Mesh } from "./bank";
import { credit, debit } from "./ledger";
import { paymentProblem } from "./limits";
import { roundCents } from "./money";
import { countUp } from "./refs";

const LINKED_BALANCE = 25_000;

const LINKED_MESHES: readonly Mesh[] = ["ink", "dusk", "rose"];

export type StatementWay = "" | "in" | "out";

interface LinkInput {
  readonly bank: string;
  readonly kind: string;
  readonly number: string;
}

interface MoveInput {
  readonly amount: number;

  readonly from: string;
  readonly to: string;
}

export interface StatementFilter {
  readonly end: string;
  readonly query: string;
  readonly start: string;

  readonly way: StatementWay;
}

export interface StatementLine extends Activity {
  readonly balance: number;
}

export const filterStatement = (lines: readonly StatementLine[], { end, query, start, way }: StatementFilter): readonly StatementLine[] => lines.filter(({ amount, date, name, kind }) => `${name} ${kind}`.toLowerCase().includes(query.trim().toLowerCase()) && (!way || (way === "in") === amount > 0) && (!start || date >= start) && (!end || date <= end));

export function linkAccount(bank: Bank, { bank: other, kind, number }: LinkInput): Bank {
  if (bank.accounts.some((account) => account.number === number)) throw new Error("This account is already linked");
  const next = countUp(bank);
  const count = next.accounts.filter(({ isLinked }) => isLinked).length;
  return { ...next, accounts: [...next.accounts, { isFixed: false, isLinked: true, isMinor: false, balance: LINKED_BALANCE, id: `x${next.counter}`, name: `${other} ${kind}`, number, mesh: LINKED_MESHES[count % LINKED_MESHES.length] ?? "ink" }] };
}

export function moveFromLinked(bank: Bank, { amount, from, to }: MoveInput, day: string): Bank {
  const account = findAccount(bank, from);
  if (!account || amount <= 0 || paymentProblem(bank, from, amount)) throw new Error("Transfer refused");
  const paid = debit(bank, { amount, account: from, name: account.name, kind: "Own transfer" }, day);
  return countUp(credit(paid, { amount, account: to, name: account.name, kind: "Own transfer" }, day));
}

export function statementOf(bank: Bank, id: string): readonly StatementLine[] {
  let running = findAccount(bank, id)?.balance ?? 0;
  return bank.activity.filter(({ account }) => account === id).toSorted((a, b) => b.date.localeCompare(a.date)).map((item) => {
    const line = { ...item, balance: running };
    running = roundCents(running - item.amount);
    return line;
  });
}

export const unlinkAccount = (bank: Bank, id: string): Bank => ({ ...bank, accounts: bank.accounts.filter((account) => account.id !== id || !account.isLinked) });
