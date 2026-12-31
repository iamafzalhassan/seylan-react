import type { ReactNode } from "react";

import { usePreferences } from "@/app/PreferencesProvider";
import { formatMoney } from "@/domain/money";
import { useTranslation } from "@/i18n/LanguageProvider";
import { AmountField } from "@/ui/AmountField";
import { Avatar, IconAvatar } from "@/ui/Avatar";
import { Button } from "@/ui/Button";
import { Check } from "@/ui/Check";
import { DatePicker } from "@/ui/DatePicker";
import { Field as FieldBox } from "@/ui/Field";
import { MoneyField } from "@/ui/MoneyField";
import { OptionalLabel } from "@/ui/OptionalLabel";
import { CheckPick, Pick, PickList } from "@/ui/PickList";
import { Segment } from "@/ui/Segment";
import { SelectField } from "@/ui/SelectField";
import { TextArea } from "@/ui/TextArea";
import { TextField } from "@/ui/TextField";

import { AccountPick } from "./AccountPick";
import { type Field, type FormValues, type NamedField, textOf } from "./fields";
import type { FieldsState } from "./useFields";

import styles from "./FieldControl.module.css";

const WIDE_KINDS: ReadonlySet<Field["kind"]> = new Set(["accounts", "amount", "check", "content", "people", "picks", "segment", "textarea"]);

interface FieldControlProps<Kind extends Field["kind"] = Field["kind"]> {
  readonly field: Extract<Field, { readonly kind: Kind }>;
  readonly form: Pick<FieldsState<FormValues>, "change" | "errorOf" | "values">;
}

export function FieldControl({ field, form }: FieldControlProps) {
  const isWide = WIDE_KINDS.has(field.kind) || field.kind !== "content" && field.isWide;

  return <div className={isWide ? styles.wide : styles.cell}>{controlOf(field, form)}</div>;
}

function controlOf(field: Field, form: FieldControlProps["form"]): ReactNode {
  switch (field.kind) {
    case "account":
      return <AccountControl field={field} form={form} />;
    case "accounts":
      return <AccountsControl field={field} form={form} />;
    case "amount":
      return <AmountControl field={field} form={form} />;
    case "check":
      return <CheckControl field={field} form={form} />;
    case "content":
      return field.content;
    case "date":
    case "month":
      return <DateControl field={field} form={form} />;
    case "money":
      return <MoneyControl field={field} form={form} />;
    case "people":
      return <PeopleControl field={field} form={form} />;
    case "picks":
      return <PicksControl field={field} form={form} />;
    case "segment":
      return <SegmentControl field={field} form={form} />;
    case "select":
      return <SelectControl field={field} form={form} />;
    default:
      return <WritingControl field={field} form={form} />;
  }
}

function AccountControl({ field, form }: FieldControlProps<"account">) {
  const { isPrivate } = usePreferences();
  const { tName } = useTranslation();

  const { accounts, name } = field;

  const options = accounts.map(({ balance, id, name: account }) => ({ label: isPrivate ? tName(account) : `${tName(account)}, LKR ${formatMoney(balance)}`, value: id }));

  return <SelectField error={form.errorOf(name)} label={<Label field={field} />} name={name} onChange={(event) => form.change(name, event.target.value)} options={options} value={textOf(form.values, name)} />;
}

function AccountsControl({ field: { accounts, label, name }, form }: FieldControlProps<"accounts">) {
  const { say } = useTranslation();

  return <FieldBox error={form.errorOf(name)} groupLabel={say(label)}><PickList>{accounts.map((account) => <AccountPick key={account.id} account={account} checked={form.values[name] === account.id} name={name} onChange={() => form.change(name, account.id)} />)}</PickList></FieldBox>;
}

function AmountControl({ field, form }: FieldControlProps<"amount">) {
  const { say } = useTranslation();

  const { label, name, quick } = field;

  const error = form.errorOf(name);

  return <FieldBox error={error} title={say(label)}>
    <AmountField isInvalid={error !== ""} label={say(label)} name={name} onChange={(value) => form.change(name, value)} value={textOf(form.values, name)} />
    <Hint field={field} />
    {quick && <div className={styles.quick}>{quick.map((amount) => <Button key={amount} onClick={() => form.change(name, formatMoney(amount))} size="small">{amount.toLocaleString("en-LK")}</Button>)}</div>}
  </FieldBox>;
}

function Hint({ field: { hint } }: { readonly field: NamedField }) {
  const { say } = useTranslation();

  return hint && <span className={styles.hint}>{say(hint)}</span>;
}

function CheckControl({ field: { label, name }, form }: FieldControlProps<"check">) {
  const { say } = useTranslation();

  return <FieldBox error={form.errorOf(name)}><Check checked={form.values[name] === true} label={say(label)} name={name} onChange={(event) => form.change(name, event.target.checked)} /></FieldBox>;
}

function DateControl({ field, form }: FieldControlProps<"date" | "month">) {
  const { say } = useTranslation();

  const { isOptional = false, kind, label, max, min, name } = field;

  return <DatePicker error={form.errorOf(name)} isOptional={isOptional} label={say(label)} max={max} min={min} name={name} onChange={(day) => form.change(name, day)} unit={kind === "month" ? "month" : "day"} value={textOf(form.values, name)} />;
}

function MoneyControl({ field: { label, name }, form }: FieldControlProps<"money">) {
  const { say } = useTranslation();

  return <MoneyField error={form.errorOf(name)} label={say(label)} name={name} onChange={(value) => form.change(name, value)} value={textOf(form.values, name)} />;
}

function PeopleControl({ field: { label, name, people }, form }: FieldControlProps<"people">) {
  const { say } = useTranslation();

  const value = form.values[name];

  const chosen = Array.isArray(value) ? value as readonly string[] : [];

  const toggle = (id: string) => form.change(name, chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id]);

  return <FieldBox error={form.errorOf(name)} groupLabel={say(label)} role="group"><PickList>{people.map((person) => <CheckPick key={person.id} checked={chosen.includes(person.id)} name={name} onChange={() => toggle(person.id)} picture={<Avatar name={person.name} />} title={person.name} />)}</PickList></FieldBox>;
}

function PicksControl({ field: { items, label, name }, form }: FieldControlProps<"picks">) {
  const { say, tName } = useTranslation();

  return <FieldBox error={form.errorOf(name)} groupLabel={say(label)}><PickList>{items.map(({ detail, icon, id, name: title }) => <Pick key={id} checked={form.values[name] === id} detail={typeof detail === "string" ? tName(detail) : detail} isWrapped name={name} onChange={() => form.change(name, id)} picture={icon && <IconAvatar icon={icon} />} title={tName(title)} value={id} />)}</PickList></FieldBox>;
}

function SegmentControl({ field, form }: FieldControlProps<"segment">) {
  const { say, tName } = useTranslation();

  const { label, name, options } = field;

  return <FieldBox error={form.errorOf(name)} groupLabel={say(label)}>
    <Segment isWrapped label={say(label)} name={name} onPick={(value) => form.change(name, value)} options={options.map((option) => ({ ...option, label: tName(option.label) }))} value={textOf(form.values, name)} />
    <Hint field={field} />
  </FieldBox>;
}

function SelectControl({ field, form }: FieldControlProps<"select">) {
  const { t, tName } = useTranslation();

  const { hasBlank = true, blank = "Choose one", name, note, options } = field;

  const translated = options.map((option) => ({ ...option, label: tName(option.label) }));

  return <SelectField error={form.errorOf(name)} label={<Label field={field} />} name={name} note={note && <span className={styles.hint}>{note}</span>} onChange={(event) => form.change(name, event.target.value)} options={hasBlank ? [{ label: t(blank), value: "" }, ...translated] : translated} value={textOf(form.values, name)} />;
}

function Label({ field: { isOptional, label } }: { readonly field: NamedField }) {
  const { say } = useTranslation();

  return isOptional ? <OptionalLabel text={say(label)} /> : say(label);
}

function WritingControl({ field, form }: FieldControlProps<"digits" | "email" | "password" | "text" | "textarea">) {
  const { say, tName } = useTranslation();

  const { hint, kind, name, placeholder } = field;

  const shared = { error: form.errorOf(name), hint: hint && say(hint), label: <Label field={field} />, name, onChange: ({ target }: { readonly target: { readonly value: string } }) => form.change(name, target.value), placeholder: placeholder && tName(placeholder), value: textOf(form.values, name) };

  if (kind === "textarea") return <TextArea {...shared} maxLength={field.maxLength} />;

  if (kind === "digits") return <TextField {...shared} inputMode="numeric" type="text" />;

  const input = <TextField {...shared} maxLength={field.maxLength} type={kind} />;

  return field.ideas ? <div className={styles.ideas}>
    {input}
    <div className={styles.quick}>{field.ideas.map((idea) => <Button key={idea} onClick={() => form.change(name, tName(idea))} size="small">{tName(idea)}</Button>)}</div>
  </div> : input;
}
