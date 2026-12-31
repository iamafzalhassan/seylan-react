import { type Ref, type ToggleEvent, useEffect, useId, useRef, useState } from "react";

import { formatDay, formatMonth } from "@/i18n/dates";
import { useTranslation } from "@/i18n/LanguageProvider";

import { Calendar, type CalendarUnit } from "./Calendar";
import { errorId, Field } from "./Field";
import { Icon } from "./Icon";
import { OptionalLabel } from "./OptionalLabel";

import styles from "./DatePicker.module.css";

const EDGE = 12;
const GAP = 6;

interface DatePickerProps {
  readonly isOptional?: boolean;

  readonly error?: string;
  readonly label: string;
  readonly max?: string | undefined;
  readonly min?: string | undefined;
  readonly name?: string;
  readonly value: string;

  readonly onChange: (day: string) => void;

  readonly ref?: Ref<HTMLButtonElement>;
  readonly unit?: CalendarUnit;
}

export function DatePicker({ isOptional = false, error = "", label, max = "", min = "", name, value, onChange, ref, unit = "day" }: DatePickerProps) {
  const { language, t } = useTranslation();
  const id = useId();

  const pickerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);

  const emptyText = t(unit === "day" ? "Choose a date" : "Choose a month");

  const text = value ? (unit === "day" ? formatDay(value, language) : formatMonth(`${value}-01`, language)) : emptyText;

  const pick = (day: string) => {
    pickerRef.current?.hidePopover();
    onChange(day);
  };

  const toggle = ({ newState }: ToggleEvent) => setIsOpen(newState === "open");

  useEffect(() => {
    if (!isOpen) return;
    const move = () => placeNear(triggerRef.current, pickerRef.current);
    move();
    document.addEventListener("scroll", move, { capture: true, passive: true });
    window.addEventListener("resize", move);
    return () => {
      document.removeEventListener("scroll", move, { capture: true });
      window.removeEventListener("resize", move);
    };
  }, [isOpen]);

  return <Field error={error} inputId={id} label={isOptional ? <OptionalLabel text={label} /> : label}>
    <div ref={triggerRef}>
      <button ref={ref} aria-describedby={error ? errorId(id) : undefined} aria-expanded={isOpen} aria-haspopup="dialog" aria-invalid={error ? true : undefined} aria-label={`${label}, ${text}`} className={styles.trigger} id={id} name={name} popoverTarget={`${id}-picker`} type="button">
        <span className={value ? "truncate" : "truncate muted"}>{text}</span>
        <Icon name="calendar" />
      </button>
    </div>
    <div ref={pickerRef} aria-label={label} className={styles.picker} id={`${id}-picker`} onToggle={toggle} popover="auto" role="dialog">{isOpen && <Calendar max={max} min={min} onPick={pick} unit={unit} value={value} />}</div>
  </Field>;
}

function placeNear(trigger: HTMLElement | null, picker: HTMLElement | null): void {
  if (!trigger || !picker) return;
  const { bottom, left, top } = trigger.getBoundingClientRect();
  const { offsetHeight, offsetWidth } = picker;
  const fitsBelow = bottom + GAP + offsetHeight <= window.innerHeight - 8;
  const fitsAbove = top - GAP - offsetHeight >= 8;
  const y = !fitsBelow && fitsAbove ? top - GAP - offsetHeight : Math.max(8, Math.min(bottom + GAP, window.innerHeight - offsetHeight - 8));
  picker.style.left = `${Math.max(EDGE, Math.min(left, document.documentElement.clientWidth - offsetWidth - EDGE))}px`;
  picker.style.top = `${y}px`;
}
