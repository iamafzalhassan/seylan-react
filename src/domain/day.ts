const DAY_MS = 86_400_000;

export const toDay = (date: Date): string => [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");

const pad = (part: number): string => String(part).padStart(2, "0");

export function addDays(day: string, count: number): string {
  const date = toDate(day);
  date.setDate(date.getDate() + count);
  return toDay(date);
}

export function addMonths(day: string, count: number): string {
  const date = toDate(day);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + count + 1, 0).getDate();
  return toDay(new Date(date.getFullYear(), date.getMonth() + count, Math.min(date.getDate(), lastDay)));
}

export function toDate(day: string): Date {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
}

export const today = (): string => toDay(new Date());

export const daysBetween = (start: string, end: string): number => Math.round((toDate(end).getTime() - toDate(start).getTime()) / DAY_MS);
