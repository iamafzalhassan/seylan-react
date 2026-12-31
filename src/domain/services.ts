import type { Message, MessageKey } from "@/i18n/message";

import type { ActivityKind, Bank } from "./bank";
import { addDays, toDate } from "./day";
import { roundCents } from "./money";
import { countUp, lastRef } from "./refs";

const DISPUTED_KINDS: ReadonlySet<ActivityKind> = new Set(["Bill payment", "Cash", "QR payment"]);

export const HOLIDAYS: Readonly<Record<string, MessageKey>> = { "2027-01-15": "Tamil Thai Pongal Day", "2027-01-22": "Duruthu Poya", "2027-02-04": "Independence Day", "2027-02-20": "Navam Poya", "2027-03-06": "Mahasivarathri Day", "2027-03-10": "Eid-ul-Fitr", "2027-03-22": "Medin Poya", "2027-03-26": "Good Friday", "2027-04-13": "Day before New Year", "2027-04-14": "Sinhala and Tamil New Year", "2027-04-20": "Bak Poya", "2027-05-01": "May Day", "2027-05-17": "Eid-ul-Adha", "2027-05-19": "Vesak Poya", "2027-05-20": "Day after Vesak", "2027-06-18": "Poson Poya", "2027-07-18": "Esala Poya", "2027-08-15": "Milad-un-Nabi", "2027-08-16": "Nikini Poya", "2027-09-15": "Binara Poya", "2027-10-15": "Vap Poya", "2027-10-28": "Deepavali", "2027-11-13": "Ill Poya", "2027-12-13": "Unduvap Poya", "2027-12-25": "Christmas Day" };

const MOST_DISPUTABLE = 12;

export interface Disputable extends DisputeInput {
  readonly id: string;
}

interface DisputeInput {
  readonly amount: number;

  readonly name: string;
  readonly paidOn: string;
}

interface MailInput {
  readonly subject: string;
  readonly text: string;
}

interface VisitInput {
  readonly branch: string;
  readonly date: string;
  readonly reason: string;
  readonly time: string;
}

export function bookVisit(bank: Bank, visit: VisitInput): Bank {
  if (visitProblem(bank, visit.date, visit.time)) throw new Error("Visit refused");
  const next = countUp(bank);
  return { ...next, visits: [{ ...visit, ref: lastRef(next, "VIS") }, ...next.visits] };
}

export function visitProblem(bank: Bank, date: string, time: string): Message | null {
  const holiday = HOLIDAYS[date];
  if (holiday) return ["The bank is closed for {}. Choose another day.", holiday];
  if (isWeekend(date)) return ["Branches are closed at weekends. Choose a weekday."];
  return bank.visits.some((visit) => visit.date === date && visit.time === time) ? ["You already have a visit at this time."] : null;
}

export const isWeekend = (day: string): boolean => [0, 6].includes(toDate(day).getDay());

export const cancelVisit = (bank: Bank, ref: string): Bank => ({ ...bank, visits: bank.visits.filter((visit) => visit.ref !== ref) });

export function disputable(bank: Bank): readonly Disputable[] {
  const onCard = bank.cardPayments.map(({ amount, date, id, name }) => ({ amount, id, name, paidOn: date }));
  const fromAccounts = bank.activity.filter(({ amount, kind }) => amount < 0 && DISPUTED_KINDS.has(kind)).map(({ amount, date, name }, i) => ({ amount: -amount, id: `a${i}`, name, paidOn: date }));
  return [...onCard, ...fromAccounts].sort((a, b) => b.paidOn.localeCompare(a.paidOn)).slice(0, MOST_DISPUTABLE);
}

export const disputeProblem = (bank: Bank, { amount, name, paidOn }: DisputeInput): Message | null => bank.disputes.some((item) => item.name === name && item.paidOn === paidOn && item.amount === amount) ? ["You already reported this payment."] : null;

export const deleteMail = (bank: Bank, id: string): Bank => ({ ...bank, mail: bank.mail.filter((mail) => mail.id !== id) });

export const readMail = (bank: Bank, id: string): Bank => ({ ...bank, mail: bank.mail.map((mail) => mail.id === id ? { ...mail, isUnread: false } : mail) });

export const removeBudget = (bank: Bank, name: string): Bank => ({ ...bank, budgets: bank.budgets.filter((budget) => budget.name !== name) });

export function reportPayment(bank: Bank, { amount, name, paidOn }: DisputeInput, day: string): Bank {
  const next = countUp(bank);
  return { ...next, disputes: [{ amount, date: day, name, paidOn, ref: lastRef(next, "DSP"), status: "In review" }, ...next.disputes] };
}

export const saveBudget = (bank: Bank, name: string, limit: number): Bank => ({ ...bank, budgets: bank.budgets.some((budget) => budget.name === name) ? bank.budgets.map((budget) => budget.name === name ? { ...budget, limit } : budget) : [...bank.budgets, { limit, name }] });

export function sendMail(bank: Bank, { subject, text }: MailInput, day: string): Bank {
  const next = countUp(bank);
  return { ...next, mail: [{ isFromBank: false, isUnread: false, date: day, id: `m${next.counter}`, subject, text }, ...next.mail] };
}

export const spentOn = (bank: Bank, kind: ActivityKind, day: string): number => roundCents(bank.activity.filter((item) => item.kind === kind && item.amount < 0 && item.date > addDays(day, -30)).reduce((sum, { amount }) => sum - amount, 0));

export function stopCheque(bank: Bank, number: string): Bank {
  if (chequeProblem(bank, number)) throw new Error("Cheque refused");
  const next = countUp(bank);
  const isKnown = next.cheques.some((cheque) => cheque.number === number);
  return { ...next, cheques: isKnown ? next.cheques.map((cheque) => cheque.number === number ? { ...cheque, status: "Stopped" } : cheque) : [...next.cheques, { amount: 0, date: "", number, payee: "Not recorded", status: "Stopped" }] };
}

export function chequeProblem(bank: Bank, number: string): Message | null {
  const status = bank.cheques.find((cheque) => cheque.number === number)?.status;
  if (status === "Cleared") return ["This cheque has already cleared."];
  return status === "Stopped" ? ["This cheque is already stopped."] : null;
}
