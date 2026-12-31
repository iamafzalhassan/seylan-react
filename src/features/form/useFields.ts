import { useState } from "react";

import { useBank } from "@/api/queries";
import type { Bank } from "@/domain/bank";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { Message } from "@/i18n/message";

import { type Field, type FieldList, type FieldValue, type FormValues, type NameOf, type Problems, problemsOf } from "./fields";

export interface FieldsOptions<Values extends FormValues> {
  readonly spends?: boolean;

  readonly check?: (bank: Bank, values: Values) => Problems<NameOf<Values>>;
  readonly derive?: (name: NameOf<Values>, values: Values) => Values;
  readonly getFields: (bank: Bank, values: Values) => FieldList<NameOf<Values>>;
  readonly initial: Values;
}

export interface FieldsState<Values extends FormValues> {
  readonly change: (name: string, value: FieldValue) => void;
  readonly errorOf: (name: string) => string;
  readonly fields: readonly Field[];
  readonly reset: (next?: Values) => void;
  readonly validate: (form: HTMLElement) => boolean;
  readonly values: Values;
}

export function useFields<Values extends FormValues>({ spends = false, check, derive, getFields, initial }: FieldsOptions<Values>): FieldsState<Values> {
  const { showDay, t } = useTranslation();

  const [errors, setErrors] = useState<Readonly<Record<string, Message | null | undefined>>>({});
  const [values, setValues] = useState(initial);

  const bank = useBank();

  const fields = getFields(bank, values).filter((field): field is Exclude<typeof field, false> => field !== false);

  const change = (name: string, value: FieldValue) => {
    const next = { ...values, [name]: value };
    setValues(derive ? derive(name as NameOf<Values>, next) : next);
    setErrors({ ...errors, [name]: null, ...name === "from" && { amount: null } });
  };

  const errorOf = (name: string): string => {
    const error = errors[name];
    return error ? t(...error) : "";
  };

  const reset = (next = initial) => {
    setErrors({});
    setValues(next);
  };

  const validate = (form: HTMLElement): boolean => {
    const problems = { ...check?.(bank, values), ...problemsOf(fields, values, { spends, bank, showDay }) };
    const isValid = !Object.values(problems).some(Boolean);
    setErrors(problems);
    if (!isValid) [...form.querySelectorAll<HTMLButtonElement | HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("[name]")].find(({ name }) => problems[name as NameOf<Values>])?.focus();
    return isValid;
  };

  return { change, errorOf, fields, reset, validate, values };
}
