import { type Bank, isPayer } from "./bank";
import { addDays, addMonths, daysBetween } from "./day";
import { credit, debit } from "./ledger";
import { paymentProblem } from "./limits";
import { roundCents } from "./money";

const TOPIC_WORDS = { balance: ["balance", "do i have", "have i got", "ශේෂ", "තියෙ", "තිබේද", "இருப்பு", "எவ்வளவு உள்ளது"], food: ["food", "grocer", "eat", "restaurant", "කෑම", "ආහාර", "உணவு"], bill: ["bill", "due", "බිල", "பில்"], payday: ["payday", "left", "forecast", "salary", "වැටුප්", "சம்பள"], subscriptions: ["subscription", "දායක", "சந்தா"], goals: ["save", "saving", "goal", "ඉතිරි", "சேமி"], card: ["card", "owe", "credit", "කාඩ්", "அட்டை"] } as const;

export const TOPICS = ["balance", "food", "bill", "payday", "subscriptions", "goals", "card"] as const;

export type Topic = (typeof TOPICS)[number];

export interface Forecast {
  readonly left: number;
  readonly start: number;

  readonly end: string;

  readonly items: readonly ForecastItem[];
}

export interface ForecastItem extends UpcomingPayment {
  readonly left: number;
}

interface SalarySplit {
  readonly bills: number;
  readonly rest: number;
  readonly saving: number;
}

interface SortInput {
  readonly isNow: boolean;

  readonly bills: number;
  readonly saving: number;

  readonly goal: string;
}

export interface UpcomingPayment {
  readonly amount: number;

  readonly date: string;
  readonly kind: string;
  readonly name: string;
}

export function answerFor(question: string): Topic | null {
  const text = question.toLowerCase();
  const score = (topic: Topic) => TOPIC_WORDS[topic].filter((word) => text.includes(word)).length;
  const best = TOPICS.reduce((top, topic) => score(topic) > score(top) ? topic : top);
  return score(best) ? best : null;
}

export function forecastOf(bank: Bank, day: string): Forecast {
  const end = nextPayday(bank, day);
  const start = readyToSpend(bank);
  let left = start;
  const items = paymentsUntil(bank, end).map((item) => {
    left = roundCents(left - item.amount);
    return { ...item, left };
  });
  return { end, items, left, start };
}

export function nextPayday(bank: Bank, day: string): string {
  const last = bank.activity.find(({ kind }) => kind === "Salary")?.date ?? day;
  let count = 0;
  while (addMonths(last, count) <= day) count += 1;
  return addMonths(last, count);
}

export const readyToSpend = (bank: Bank): number => roundCents(bank.accounts.filter(isPayer).reduce((sum, { balance }) => sum + balance, 0));

function paymentsUntil(bank: Bank, end: string): readonly UpcomingPayment[] {
  const { card, pocket } = bank;
  const cardBill = card.owed ? [{ amount: card.owed, date: card.due, kind: "Card bill", name: `${card.name} payment` }] : [];
  const pocketMoney = pocketDays(pocket, end).map((date) => ({ amount: pocket.amount, date, kind: "Savings", name: "Pocket money" }));
  const transfers = bank.transfers.filter(({ kind }) => kind !== "own");
  return byDate([...upcomingPayments({ ...bank, transfers }), ...cardBill, ...pocketMoney].filter(({ date }) => date < end));
}

export function upcomingPayments(bank: Bank): readonly UpcomingPayment[] {
  const bills = bank.billers.filter(({ due }) => due).map(({ due, dueDate, nick }) => ({ amount: due, date: dueDate, kind: "Bill due", name: nick }));
  const orders = bank.orders.filter(({ status }) => status === "Active").map(({ amount, name, next }) => ({ amount, date: next, kind: "Standing order", name }));
  const transfers = bank.transfers.filter(({ status }) => status === "Scheduled").map(({ amount, date, to }) => ({ amount, date, kind: "Scheduled transfer", name: to }));
  return byDate([...transfers, ...orders, ...bills]);
}

const byDate = (items: readonly UpcomingPayment[]): readonly UpcomingPayment[] => items.toSorted((a, b) => a.date.localeCompare(b.date));

function pocketDays({ isOn, every, next }: Bank["pocket"], end: string): readonly string[] {
  const days: string[] = [];
  const dayAt = (count: number) => every === "Every week" ? addDays(next, count * 7) : addMonths(next, count);
  for (let count = 0; isOn && dayAt(count) < end; count += 1) days.push(dayAt(count));
  return days;
}

export const safeEachDay = ({ end, left }: Forecast, day: string): number => Math.max(0, left / Math.max(1, daysBetween(day, end)));

export function sortSalary(bank: Bank, { isNow, bills, goal, saving }: SortInput, day: string): Bank {
  const split = splitOf(bank, bills, saving);
  const saved: Bank = { ...bank, sorter: { bills, goal, saving } };
  const target = bank.goals.find(({ id }) => id === goal);
  if (!isNow) return saved;
  if (paymentProblem(bank, "salary", roundCents(split.bills + split.saving))) throw new Error("Payment refused");
  const forBills = split.bills ? credit(debit(saved, { amount: split.bills, account: "salary", name: "Household savings", kind: "Own transfer" }, day), { amount: split.bills, account: "house", name: "Salary savings", kind: "Own transfer" }, day) : saved;
  if (!split.saving || !target) return forBills;
  const forGoal = debit(forBills, { amount: split.saving, account: "salary", name: `${target.name} goal`, kind: "Own transfer" }, day);
  return { ...forGoal, goals: forGoal.goals.map((item) => item.id === goal ? { ...item, saved: roundCents(item.saved + split.saving) } : item) };
}

export function splitOf(bank: Bank, billShare: number, savingShare: number): SalarySplit {
  const pay = lastSalary(bank);
  const bills = roundCents(pay * billShare / 100);
  const saving = roundCents(pay * savingShare / 100);
  return { bills, rest: roundCents(pay - bills - saving), saving };
}

export const lastSalary = (bank: Bank): number => bank.activity.find(({ kind }) => kind === "Salary")?.amount ?? 0;

export const stopSorter = (bank: Bank): Bank => ({ ...bank, sorter: null });
