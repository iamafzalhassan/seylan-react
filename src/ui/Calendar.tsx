import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from "react";

import { addDays, addMonths, toDate, today } from "@/domain/day";
import { formatFullDay, formatMonth, monthNames, weekdayNames, yearOf } from "@/i18n/dates";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { Language } from "@/i18n/message";

import { type CalendarView, clampDay, daysOfMonth, firstOfMonth, leadOf, MONTHS_PER_PAGE, monthsOfYear, moveBy, yearsAround } from "./calendarDays";
import { Icon } from "./Icon";

import styles from "./DatePicker.module.css";

const LABELS = { days: ["Previous month", "Next month"], months: ["Previous year", "Next year"], years: ["Previous years", "Next years"] } as const;

export type CalendarUnit = "day" | "month";

interface CalendarProps {
  readonly max: string;
  readonly min: string;
  readonly value: string;

  readonly onPick: (day: string) => void;
  readonly unit: CalendarUnit;
}

export function Calendar({ max, min, value, onPick, unit }: CalendarProps) {
  const { language, t } = useTranslation();

  const base = unit === "day" ? "days" : "months";

  const gridRef = useRef<HTMLDivElement>(null);
  const movesFocusRef = useRef(true);

  const [focused, setFocused] = useState(() => clampDay(fullDay(value || today()), min, max));

  const [view, setView] = useState<CalendarView>(base);

  const isAllowed = (day: string, length: number) => day.slice(0, length) >= min.slice(0, length) && (!max || day.slice(0, length) <= max.slice(0, length));

  const isFirstPage = addDays(firstOf(focused, view), -1) < min;
  const isLastPage = max !== "" && firstOf(addMonths(focused, MONTHS_PER_PAGE[view]), view) > max;

  const title = titleOf(focused, view, language);

  const cells = { days: daysOfMonth, months: monthsOfYear, years: yearsAround }[view](focused);

  const choose = (day: string) => {
    if (view === base) return onPick(day.slice(0, lengthOf(base)));
    show(day, view === "years" ? "months" : "days");
  };

  const jump = (direction: number) => setFocused(clampDay(addMonths(focused, direction * MONTHS_PER_PAGE[view]), min, max));

  const press = (event: KeyboardEvent) => {
    const next = moveBy(focused, view, event.key);
    if (!next) return;
    event.preventDefault();
    show(next, view);
  };

  const show = (day: string, nextView: CalendarView) => {
    movesFocusRef.current = true;
    setFocused(clampDay(day, min, max));
    setView(nextView);
  };

  useEffect(() => {
    if (movesFocusRef.current) focusDay(gridRef.current);
    movesFocusRef.current = false;
  }, [focused, view]);

  return <>
    <div className={styles.head}>
      <button aria-label={t(LABELS[view][0])} className={styles.move} disabled={isFirstPage} onClick={() => jump(-1)} type="button"><Icon name="chevron" /></button>
      {view === "years" && <p className={styles.title}>{title}</p>}
      {view !== "years" && <button aria-label={t(view === "days" ? "{}, choose a month" : "{}, choose a year", title)} className={styles.title} onClick={() => show(focused, view === "days" ? "months" : "years")} type="button">
        {title}
        <Icon name="chevron" size={16} />
      </button>}
      <button aria-label={t(LABELS[view][1])} className={`${styles.move} ${styles.next}`} disabled={isLastPage} onClick={() => jump(1)} type="button"><Icon name="chevron" /></button>
    </div>
    {view === "days" && <div aria-hidden="true" className={styles.week}>{weekdayNames(language).map((name) => <span key={name}>{name}</span>)}</div>}
    <div ref={gridRef} className={`${styles.grid} ${styles[view]}`} onKeyDown={press} style={gridStyle(focused, view)}>{cells.map((day) => <button key={day} aria-current={isSame(day, today(), view) ? "date" : undefined} aria-label={cellName(day, view, language)} aria-pressed={isSame(day, value, view)} disabled={!isAllowed(day, lengthOf(view))} onClick={() => choose(day)} tabIndex={day === focused ? 0 : -1} type="button">{cellText(day, view, language)}</button>)}</div>
    <div className={styles.foot}>
      <button disabled={!isAllowed(today(), lengthOf(base))} onClick={() => onPick(today().slice(0, lengthOf(base)))} type="button">{t(unit === "day" ? "Today" : "This month")}</button>
      {value && <button onClick={() => onPick("")} type="button">{t("Clear")}</button>}
    </div>
  </>;
}

function cellName(day: string, view: CalendarView, language: Language): string {
  if (view === "days") return formatFullDay(day, language);
  return view === "months" ? `${cellText(day, view, language)} ${yearOf(day)}` : yearOf(day);
}

function cellText(day: string, view: CalendarView, language: Language): string {
  if (view === "days") return String(toDate(day).getDate());
  return view === "months" ? monthNames(language)[toDate(day).getMonth()] ?? "" : yearOf(day);
}

const focusDay = (grid: HTMLElement | null): void => grid?.querySelector<HTMLElement>("[tabindex='0']")?.focus({ preventScroll: true });

function firstOf(day: string, view: CalendarView): string {
  if (view === "days") return firstOfMonth(day);
  return `${yearOf(view === "months" ? day : yearsAround(day)[0] ?? day)}-01-01`;
}

const fullDay = (value: string): string => `${value}-01`.slice(0, 10);

const gridStyle = (day: string, view: CalendarView): CSSProperties => ({ "--columns": { days: 7, months: 3, years: 4 }[view], "--lead": view === "days" ? leadOf(day) : 1 }) as CSSProperties;

const isSame = (day: string, other: string, view: CalendarView): boolean => other !== "" && day.slice(0, lengthOf(view)) === other.slice(0, lengthOf(view));

const lengthOf = (view: CalendarView): number => ({ days: 10, months: 7, years: 4 })[view];

function titleOf(day: string, view: CalendarView, language: Language): string {
  const years = yearsAround(day);
  if (view === "years") return `${yearOf(years[0] ?? day)}–${yearOf(years.at(-1) ?? day)}`;
  return view === "days" ? formatMonth(day, language) : yearOf(day);
}
