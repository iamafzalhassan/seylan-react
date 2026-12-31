import type { ActivityKind, Bank } from "./bank";
import { addDays, addMonths } from "./day";
import { roundCents, totalOf } from "./money";

const KIND_NAMES: Readonly<Partial<Record<ActivityKind, string>>> = { "Bill payment": "Bills and reloads", "Card payment": "Card payments", Deposit: "Deposits", "Standing order": "Standing orders", Transfer: "Transfers" };

const PAST_MONTHS: readonly (readonly [received: number, spent: number])[] = [[231000, 176000], [231000, 192000], [238000, 164000], [236000, 205000], [243000, 188000], [241000, 171000], [262000, 214000], [245000, 182000], [249000, 196000], [247000, 169000], [255000, 201000]];

const RECENT_DAYS = 30;

export type FlowWay = "in" | "out";

export interface MonthMoney {
  readonly received: number;
  readonly spent: number;

  readonly month: string;
}

interface NamedAmount {
  readonly amount: number;

  readonly name: string;
}

export const bestMonth = (months: readonly MonthMoney[]): string => months.reduce<MonthMoney | null>((best, item) => best && keptIn(best) >= keptIn(item) ? best : item, null)?.month ?? "";

const keptIn = ({ received, spent }: MonthMoney): number => received - spent;

export function moneyByMonth(bank: Bank, day: string): readonly MonthMoney[] {
  const latest = [totalOf(recentFlows(bank, day, "in")), totalOf(recentFlows(bank, day, "out"))] as const;
  const months = [...PAST_MONTHS, latest];
  return months.map(([received, spent], i) => ({ received, spent, month: addMonths(`${day.slice(0, 7)}-01`, i + 1 - months.length).slice(0, 7) }));
}

export function moneyGroups(bank: Bank, day: string, way: FlowWay, most: number): readonly NamedAmount[] {
  const ranked = rankTotals(recentFlows(bank, day, way));
  return ranked.length > most ? [...ranked.slice(0, most - 1), { amount: totalOf(ranked.slice(most - 1)), name: "Other" }] : ranked;
}

export function rankTotals(items: readonly NamedAmount[]): readonly NamedAmount[] {
  const totals = new Map<string, number>();
  for (const { amount, name } of items) totals.set(name, roundCents((totals.get(name) ?? 0) + amount));
  return [...totals].map(([name, amount]) => ({ amount, name })).sort((a, b) => b.amount - a.amount);
}

function recentFlows({ activity }: Bank, day: string, way: FlowWay): readonly NamedAmount[] {
  const start = addDays(day, -RECENT_DAYS);
  return activity.filter(({ amount, date, kind }) => date > start && kind !== "Own transfer" && amount > 0 === (way === "in")).map(({ amount, kind }) => ({ amount: Math.abs(amount), name: KIND_NAMES[kind] ?? kind }));
}

export const shareOfTotal = (part: number, total: number): number => total ? Math.round(part / total * 100) : 0;
