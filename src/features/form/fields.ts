import type { ReactNode } from "react";

import { type Account, type Bank, findAccount } from "@/domain/bank";
import { FROZEN, paymentProblem } from "@/domain/limits";
import { digitsOf, formatMoney, toNumber } from "@/domain/money";
import type { Message, MessageKey, Text } from "@/i18n/message";
import type { IconName } from "@/ui/Icon";

const NEEDS_CHOICE: ReadonlySet<Field["kind"]> = new Set(["account", "accounts", "picks", "segment", "select"]);

const NEVER_LISTED: ReadonlySet<Field["kind"]> = new Set(["check", "content", "password", "people"]);

export type Field<Name extends string = string> = AccountsField<Name, "account"> | AccountsField<Name, "accounts"> | AmountField<Name> | CheckField<Name> | ContentField | DateField<Name> | DigitsField<Name> | MoneyField<Name> | PeopleField<Name> | PicksField<Name> | SegmentField<Name> | SelectField<Name> | WritingField<Name>;

export type FieldList<Name extends string = string> = readonly (false | Field<Name>)[];

export type FieldValue = boolean | readonly string[] | string;

export type FormValues = Readonly<Record<string, FieldValue>>;

export type NamedField<Name extends string = string> = Exclude<Field<Name>, ContentField>;

export type NameOf<Values> = Extract<keyof Values, string>;

export type RowValue = Message | number | string | { readonly day: string } | { readonly month: string } | undefined;

export type Problems<Name extends string = string> = Readonly<Partial<Record<Name, Message | null>>>;

interface FieldBase<Name extends string> {
  readonly isOptional?: boolean;
  readonly isWide?: boolean;

  readonly name: Name;

  readonly hint?: Text;
  readonly label: Text;
  readonly missing?: MessageKey;
}

interface AccountsField<Name extends string, Kind extends "account" | "accounts"> extends FieldBase<Name> {
  readonly accounts: readonly Account[];

  readonly kind: Kind;
}

interface AmountField<Name extends string> extends FieldBase<Name> {
  readonly quick?: readonly number[];

  readonly kind: "amount";
}

interface CheckField<Name extends string> extends FieldBase<Name> {
  readonly kind: "check";
  readonly must?: MessageKey;
}

interface ContentField {
  readonly id: string;

  readonly content: ReactNode;
  readonly kind: "content";
}

interface DateField<Name extends string> extends FieldBase<Name> {
  readonly max?: string;
  readonly min?: string;

  readonly kind: "date" | "month";
}

interface DigitsField<Name extends string> extends FieldBase<Name> {
  readonly least?: number;
  readonly most?: number;
  readonly placeholder?: string;

  readonly kind: "digits";
  readonly wrong?: Message;
}

interface MoneyField<Name extends string> extends FieldBase<Name> {
  readonly kind: "money";
}

interface PeopleField<Name extends string> extends FieldBase<Name> {
  readonly people: readonly PersonItem[];

  readonly kind: "people";
}

interface PicksField<Name extends string> extends FieldBase<Name> {
  readonly items: readonly PickItem[];

  readonly kind: "picks";
}

interface PersonItem {
  readonly id: string;
  readonly name: string;
}

export interface PickItem {
  readonly id: string;
  readonly name: string;

  readonly detail: ReactNode;
  readonly icon?: IconName;
}

interface SegmentField<Name extends string> extends FieldBase<Name> {
  readonly options: readonly FieldOption[];

  readonly kind: "segment";
}

interface SelectField<Name extends string> extends FieldBase<Name> {
  readonly hasBlank?: boolean;

  readonly blank?: MessageKey;

  readonly options: readonly FieldOption[];

  readonly kind: "select";
  readonly note?: ReactNode;
}

interface WritingField<Name extends string> extends FieldBase<Name> {
  readonly maxLength?: number;
  readonly placeholder?: MessageKey;

  readonly ideas?: readonly MessageKey[];
  readonly kind: "email" | "password" | "text" | "textarea";
}

interface FieldOption {
  readonly label: Message | string;

  readonly value: string;
}

interface CheckOptions {
  readonly spends: boolean;

  readonly bank: Bank;
  readonly showDay: (day: string) => string;
}

export interface Row {
  readonly isShort?: boolean;
  readonly isTyped?: boolean;

  readonly detail?: Message | string | undefined;

  readonly name: Text;
  readonly value: RowValue;
}

export function problemsOf(fields: readonly Field[], values: FormValues, { spends, bank, showDay }: CheckOptions): Problems {
  const found = namedFields(fields).map((field) => [field.name, problemOf(field, values, showDay)] as const).filter(([, problem]) => problem);
  const problems: Problems = Object.fromEntries(found);
  if (!spends) return problems;
  if (bank.safety.isFrozen) return { ...problems, amount: FROZEN };
  const short = problems["amount"] ? null : paymentProblem(bank, textOf(values, "from"), toNumber(textOf(values, "amount")));
  return short ? { ...problems, amount: short } : problems;
}

const namedFields = <Name extends string>(fields: readonly Field<Name>[]): readonly NamedField<Name>[] => fields.filter((field) => field.kind !== "content");

function problemOf(field: NamedField, values: FormValues, showDay: (day: string) => string): Message | null {
  const text = textOf(values, field.name);
  if (field.kind === "check") return field.must && values[field.name] !== true ? [field.must] : null;
  if (field.kind === "people") return null;
  if (!text.trim()) return field.isOptional ? null : missingText(field);
  if (field.kind === "digits") return new RegExp(`^\\d{${field.least ?? 1},${field.most ?? 20}}$`).test(digitsOf(text)) ? null : field.wrong ?? ["Enter digits only."];
  if (field.kind === "email") return /^\S+@\S+\.\S+$/.test(text) ? null : ["Enter an email like {}.", "name@example.com"];
  if (field.kind === "amount" || field.kind === "money") return toNumber(text) > 0 ? null : ["Enter an amount above zero."];
  if (field.kind !== "date") return null;
  if (field.min && text < field.min) return ["Choose {} or later.", showDay(field.min)];
  return field.max && text > field.max ? ["Choose {} or earlier.", showDay(field.max)] : null;
}

export const textOf = (values: FormValues, name: string): string => {
  const value = values[name];
  return typeof value === "string" ? value : "";
};

function missingText({ kind, label, missing }: NamedField): Message {
  if (missing) return [missing];
  if (NEEDS_CHOICE.has(kind)) return ["Choose one."];
  if (kind === "date") return ["Choose a date."];
  const name = (typeof label === "string" ? label : label[0]).replace(/^[A-Z](?![A-Z])/, (first) => first.toLowerCase());
  if (/^(your|the|last|first|new|current|total) /.test(name)) return ["Enter {}.", name];
  return [/^[aeiou]/i.test(name) ? "Enter an {}." : "Enter a {}.", name];
}

export const rowsOf = (fields: readonly Field[], values: FormValues): readonly Row[] => namedFields(fields).filter(({ kind, name }) => !NEVER_LISTED.has(kind) && textOf(values, name)).map((field) => rowOf(field, textOf(values, field.name)));

function rowOf(field: NamedField, value: string): Row {
  const name = field.label;
  switch (field.kind) {
    case "account":
    case "accounts": {
      const account = field.accounts.find(({ id }) => id === value);
      return { detail: account?.number, name, value: account?.name };
    }
    case "amount":
    case "money":
      return { ...field.name === "amount" && { isShort: true }, name, value: toNumber(value) };
    case "date":
      return { name, value: { day: value } };
    case "month":
      return { name, value: { month: value } };
    case "picks":
      return { name, value: field.items.find(({ id }) => id === value)?.name };
    case "segment":
      return { isShort: true, name, value: labelOf(field.options, value) };
    case "select":
      return { name, value: labelOf(field.options, value) };
    default:
      return { isTyped: true, name, value };
  }
}

const labelOf = (options: readonly FieldOption[], value: string): Message | string => options.find((option) => option.value === value)?.label ?? value;

export const leftIn = (bank: Bank, account: string, amount: string): number => (findAccount(bank, account)?.balance ?? 0) - toNumber(amount);

export const optionsOf = (names: readonly string[]): readonly FieldOption[] => names.map((name) => ({ label: name, value: name }));

export const amountText = (amount: number): string => amount ? formatMoney(amount) : "";
