import type { SyntheticEvent } from "react";

import { isPayer } from "@/domain/bank";
import { addDays, today } from "@/domain/day";
import { isToOtherBank, PURPOSES } from "@/domain/draft";
import { formatMoney } from "@/domain/money";
import { AccountPick } from "@/features/form/AccountPick";
import { useTranslation } from "@/i18n/LanguageProvider";
import { AmountField } from "@/ui/AmountField";
import { Button } from "@/ui/Button";
import { DatePicker } from "@/ui/DatePicker";
import { Field } from "@/ui/Field";
import { FormActions } from "@/ui/FormActions";
import { FormSection } from "@/ui/FormSection";
import { OptionalLabel } from "@/ui/OptionalLabel";
import { Pick, PickList } from "@/ui/PickList";
import { Segment } from "@/ui/Segment";
import { SelectField } from "@/ui/SelectField";
import { TextField } from "@/ui/TextField";

import { RecipientSection } from "./RecipientSection";
import { useDraftForm } from "./useDraftForm";

import styles from "./SendMoneyPage.module.css";

const QUICK_AMOUNTS = [5000, 10000, 25000, 50000] as const;

interface DetailsStepProps {
  readonly onClear: () => void;
  readonly onReview: () => void;
}

export function DetailsStep({ onClear, onReview }: DetailsStepProps) {
  const { t } = useTranslation();

  const { bank, draft } = useDraftForm();

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    onReview();
  };

  return <form autoComplete="off" noValidate onSubmit={submit}>
    <FromSection />
    <RecipientSection />
    <AmountSection />
    <WhenSection />
    {isToOtherBank(bank, draft) && <SpeedSection />}
    <NotesSection />
    <FormActions>
      <Button look="primary" type="submit">{t("Review transfer")}</Button>
      <Button onClick={onClear}>{t("Clear")}</Button>
    </FormActions>
  </form>;
}

function FromSection() {
  const { t } = useTranslation();

  const { bank, bindPick } = useDraftForm();

  return <FormSection title={t("From")}><PickList>{bank.accounts.filter(isPayer).map((account) => <AccountPick key={account.id} account={account} {...bindPick("from", account.id)} />)}</PickList></FormSection>;
}

function AmountSection() {
  const { t } = useTranslation();

  const { change, draft, errorOf } = useDraftForm();

  const error = errorOf("amount");

  return <FormSection title={t("Amount")}>
    <Field error={error}>
      <AmountField isInvalid={error !== ""} label={t("Amount in rupees")} name="amount" onChange={(amount) => change("amount", amount)} value={draft.amount} />
      <div className={styles.quick}>{QUICK_AMOUNTS.map((amount) => <Button key={amount} onClick={() => change("amount", formatMoney(amount))} size="small">{amount.toLocaleString("en-LK")}</Button>)}</div>
    </Field>
  </FormSection>;
}

function WhenSection() {
  const { t } = useTranslation();

  const { bindSegment, draft } = useDraftForm();

  return <FormSection title={t("When")}>
    <Segment label={t("When to send")} options={[{ label: t("Now"), value: "now" }, { label: t("On a later date"), value: "later" }]} {...bindSegment("when")} />
    {draft.when === "later" && <LaterDate />}
  </FormSection>;
}

function LaterDate() {
  const { t } = useTranslation();

  const { change, draft, errorOf } = useDraftForm();

  return <div className={styles.day}><DatePicker error={errorOf("date")} label={t("Send on")} min={addDays(today(), 1)} name="date" onChange={(date) => change("date", date)} value={draft.date} /></div>;
}

function SpeedSection() {
  const { t } = useTranslation();

  const { bindPick } = useDraftForm();

  return <FormSection title={t("How fast")}>
    <PickList>
      <Pick detail={t("CEFTS, up to LKR {} million", 5)} title={t("Instant")} {...bindPick("speed", "CEFTS")} />
      <Pick detail={t("SLIPS, processed in batches")} title={t("Not urgent")} {...bindPick("speed", "SLIPS")} />
    </PickList>
  </FormSection>;
}

function NotesSection() {
  const { t } = useTranslation();

  const { bindText, draft, errorOf } = useDraftForm();

  const isExternal = draft.kind !== "own";

  const purposes = [{ label: t("Choose a purpose"), value: "" }, ...PURPOSES.map((purpose) => ({ label: t(purpose), value: purpose }))];


  return <FormSection title={t("Notes")}>
    <div className={styles.columns}>
      {isExternal && <SelectField error={errorOf("purpose")} label={t("Purpose")} options={purposes} {...bindText("purpose")} />}
      {isExternal && <TextField error={errorOf("theirRef")} label={t("Reference they’ll see")} {...bindText("theirRef")} />}
      <TextField label={<OptionalLabel text={t("Your own reference")} />} {...bindText("yourRef")} />
    </div>
  </FormSection>;
}
