import { addDays, addMonths, toDate } from "@/domain/day";

const YEARS_SHOWN = 12;

const COLUMNS: Readonly<Record<CalendarView, number>> = { days: 7, months: 3, years: 4 };

const MONTHS_PER_CELL: Readonly<Record<CalendarView, number>> = { days: 0, months: 1, years: 12 };

export const MONTHS_PER_PAGE: Readonly<Record<CalendarView, number>> = { days: 1, months: 12, years: 144 };

export type CalendarView = "days" | "months" | "years";

export function clampDay(day: string, min = "", max = ""): string {
  if (day < min) return min;
  return max && day > max ? max : day;
}

export const daysOfMonth = (day: string): readonly string[] => Array.from({ length: new Date(toDate(day).getFullYear(), toDate(day).getMonth() + 1, 0).getDate() }, (_, i) => addDays(firstOfMonth(day), i));

export const firstOfMonth = (day: string): string => `${day.slice(0, 7)}-01`;

export const leadOf = (day: string): number => weekdayOf(firstOfMonth(day)) + 1;

export const monthsOfYear = (day: string): readonly string[] => Array.from({ length: 12 }, (_, i) => addMonths(day, i - toDate(day).getMonth()));

export function moveBy(day: string, view: CalendarView, key: string): string | null {
  const columns = COLUMNS[view];
  const place = placeOf(day, view);
  const step = (count: number) => view === "days" ? addDays(day, count) : addMonths(day, count * MONTHS_PER_CELL[view]);
  switch (key) {
    case "ArrowDown":
      return step(columns);
    case "ArrowLeft":
      return step(-1);
    case "ArrowRight":
      return step(1);
    case "ArrowUp":
      return step(-columns);
    case "End":
      return step(columns - 1 - place);
    case "Home":
      return step(-place);
    case "PageDown":
      return addMonths(day, MONTHS_PER_PAGE[view]);
    case "PageUp":
      return addMonths(day, -MONTHS_PER_PAGE[view]);
    default:
      return null;
  }
}

function placeOf(day: string, view: CalendarView): number {
  if (view === "days") return weekdayOf(day);
  return (view === "months" ? toDate(day).getMonth() : toDate(day).getFullYear() % YEARS_SHOWN) % COLUMNS[view];
}

const weekdayOf = (day: string): number => (toDate(day).getDay() + 6) % 7;

export const yearsAround = (day: string): readonly string[] => Array.from({ length: YEARS_SHOWN }, (_, i) => addMonths(day, (i - toDate(day).getFullYear() % YEARS_SHOWN) * 12));
