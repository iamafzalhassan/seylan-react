import type { Bank, Goal, Mesh, Pot } from "./bank";
import { toDate } from "./day";
import { credit, debit } from "./ledger";
import { paymentProblem } from "./limits";
import { roundCents } from "./money";
import { countUp } from "./refs";

const MESHES: readonly Mesh[] = ["ember", "rose", "dusk", "ink"];

const MONTH_MS = 2_629_800_000;

const MY_SHARE = "You";

export type MoveWay = "in" | "out";

interface GoalInput {
  readonly target: number;

  readonly by: string;
  readonly name: string;
}

interface MoveInput {
  readonly amount: number;

  readonly account: string;
  readonly id: string;

  readonly way: MoveWay;
}

interface PotInput {
  readonly target: number;

  readonly name: string;

  readonly people: readonly string[];
}

interface TaskInput {
  readonly amount: number;

  readonly name: string;
}

export function addTask(bank: Bank, task: TaskInput): Bank {
  const next = countUp(bank);
  return { ...next, tasks: [...next.tasks, { ...task, id: `k${next.counter}` }] };
}

export function closeGoal(bank: Bank, id: string, day: string): Bank {
  const goal = findGoal(bank, id);
  const paid = goal.saved ? credit(bank, { amount: goal.saved, account: "salary", name: `${goal.name} goal`, kind: "Own transfer" }, day) : bank;
  const goals = paid.goals.filter((item) => item.id !== id);
  const follow = (current: string) => current === id ? goals[0]?.id ?? "" : current;
  return { ...paid, goals, roundUps: { ...paid.roundUps, goal: follow(paid.roundUps.goal) }, sorter: paid.sorter && { ...paid.sorter, goal: follow(paid.sorter.goal) } };
}

export function moveGoalMoney(bank: Bank, { amount, account, id, way }: MoveInput, day: string): Bank {
  const goal = findGoal(bank, id);
  if (way === "out" && amount > goal.saved) throw new Error("Not enough saved");
  const moved = moveMoney(bank, { amount, account, id, way }, { name: `${goal.name} goal`, kind: "Own transfer" }, day);
  return { ...moved, goals: moved.goals.map((item) => item.id === id ? { ...item, saved: roundCents(item.saved + (way === "in" ? amount : -amount)) } : item) };
}

function findGoal(bank: Bank, id: string): Goal {
  const goal = bank.goals.find((item) => item.id === id);
  if (!goal) throw new Error(`No goal ${id}`);
  return goal;
}

function moveMoney(bank: Bank, { amount, account, way }: MoveInput, entry: { readonly name: string; readonly kind: "Own transfer" | "Shared pot" }, day: string): Bank {
  if (amount <= 0 || way === "in" && paymentProblem(bank, account, amount)) throw new Error("Payment refused");
  return way === "in" ? debit(bank, { ...entry, amount, account }, day) : credit(bank, { ...entry, amount, account }, day);
}

export function createGoal(bank: Bank, { target, by, name }: GoalInput): Bank {
  const next = countUp(bank);
  const id = `o${next.counter}`;
  const follow = (current: string) => next.goals.some((goal) => goal.id === current) ? current : id;
  return { ...next, goals: [...next.goals, { saved: 0, target, by, id, name, mesh: meshAt(next.goals.length) }], roundUps: { ...next.roundUps, goal: follow(next.roundUps.goal) }, sorter: next.sorter && { ...next.sorter, goal: follow(next.sorter.goal) } };
}

const meshAt = (index: number): Mesh => MESHES[index % MESHES.length] ?? "ember";

export function createPot(bank: Bank, { target, name, people }: PotInput): Bank {
  const next = countUp(bank);
  return { ...next, pots: [...next.pots, { target, id: `w${next.counter}`, name, shares: [MY_SHARE, ...people].map((person) => ({ amount: 0, name: person })), mesh: meshAt(next.pots.length) }] };
}

export function leavePot(bank: Bank, id: string, day: string): Bank {
  const pot = findPot(bank, id);
  const mine = myShare(pot);
  const paid = mine ? credit(bank, { amount: mine, account: "salary", name: pot.name, kind: "Shared pot" }, day) : bank;
  return { ...paid, pots: paid.pots.filter((item) => item.id !== id) };
}

function findPot(bank: Bank, id: string): Pot {
  const pot = bank.pots.find((item) => item.id === id);
  if (!pot) throw new Error(`No pot ${id}`);
  return pot;
}

export const myShare = (pot: Pot): number => pot.shares.find(({ name }) => name === MY_SHARE)?.amount ?? 0;

export const monthlyNeed = (goal: Goal, day: string): number => (goal.target - goal.saved) / Math.max(1, Math.ceil((toDate(goal.by).getTime() - toDate(day).getTime()) / MONTH_MS));

export function movePotMoney(bank: Bank, { amount, account, id, way }: MoveInput, day: string): Bank {
  const pot = findPot(bank, id);
  if (way === "out" && amount > myShare(pot)) throw new Error("Not enough saved");
  const moved = moveMoney(bank, { amount, account, id, way }, { name: pot.name, kind: "Shared pot" }, day);
  const change = way === "in" ? amount : -amount;
  return { ...moved, pots: moved.pots.map((item) => item.id === id ? { ...item, shares: item.shares.map((share) => share.name === MY_SHARE ? { ...share, amount: roundCents(share.amount + change) } : share) } : item) };
}

export function payTask(bank: Bank, id: string, day: string): Bank {
  const task = bank.tasks.find((item) => item.id === id);
  if (!task) throw new Error(`No task ${id}`);
  return removeTask(giveToChild(bank, task, day), id);
}

export const removeTask = (bank: Bank, id: string): Bank => ({ ...bank, tasks: bank.tasks.filter((task) => task.id !== id) });

export const sendPocketMoney = (bank: Bank, day: string): Bank => giveToChild(bank, { amount: bank.pocket.amount, name: "Pocket money" }, day);

function giveToChild(bank: Bank, { amount, name }: TaskInput, day: string): Bank {
  const child = bank.accounts.find(({ isMinor }) => isMinor);
  if (!child || paymentProblem(bank, bank.pocket.from, amount)) throw new Error("Payment refused");
  return credit(debit(bank, { amount, account: bank.pocket.from, name, kind: "Own transfer" }, day), { amount, account: child.id, name, kind: "Own transfer" }, day);
}

export const updatePocket = (bank: Bank, changes: Partial<Bank["pocket"]>): Bank => ({ ...bank, pocket: { ...bank.pocket, ...changes } });

export const updateRoundUps = (bank: Bank, changes: Partial<Bank["roundUps"]>): Bank => ({ ...bank, roundUps: { ...bank.roundUps, ...changes } });
