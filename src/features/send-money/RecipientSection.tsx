import { findAccount, isReceiver } from "@/domain/bank";
import { BANKS, HOME_BANK } from "@/domain/draft";
import { maskNumber } from "@/domain/money";
import { AccountPick } from "@/features/form/AccountPick";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Avatar } from "@/ui/Avatar";
import { Check } from "@/ui/Check";
import { Empty } from "@/ui/Empty";
import { Field } from "@/ui/Field";
import { FormSection } from "@/ui/FormSection";
import { Note } from "@/ui/Note";
import { Pick, PickList } from "@/ui/PickList";
import { Segment } from "@/ui/Segment";
import { SelectField } from "@/ui/SelectField";
import { TextField } from "@/ui/TextField";

import { useDraftForm } from "./useDraftForm";

import styles from "./SendMoneyPage.module.css";

const FIELDS = { new: NewRecipient, own: OwnAccounts, saved: SavedPeople } as const;

export function RecipientSection() {
  const { t } = useTranslation();

  const { bindSegment, draft } = useDraftForm();

  const Fields = FIELDS[draft.kind];

  return <FormSection title={t("To")}>
    <Segment label={t("Who you’re paying")} options={[{ label: t("Beneficiary"), value: "saved" }, { label: t("Someone new"), value: "new" }, { label: t("My accounts"), value: "own" }]} {...bindSegment("kind")} />
    <Fields />
  </FormSection>;
}

function NewRecipient() {
  const { t, tName } = useTranslation();

  const { bindSegment, bindText, change, draft, errorOf } = useDraftForm();

  const isCard = draft.type === "card";

  return <>
    <Segment label={t("Where the money goes")} options={[{ label: t("Bank account"), value: "account" }, { label: t("Credit card"), value: "card" }]} {...bindSegment("type")} />
    <div className={styles.columns}>
      <SelectField label={t("Bank")} options={BANKS.map((bank) => ({ label: tName(bank), value: bank }))} {...bindText("bank")} />
      {draft.bank !== HOME_BANK && <TextField error={errorOf("branch")} label={t("Branch")} {...bindText("branch")} />}
      <TextField error={errorOf("number")} inputMode="numeric" label={t(isCard ? "Card number" : "Account number")} {...bindText("number")} />
      <TextField error={errorOf("name")} label={t(isCard ? "Name on the card" : "Name on the account")} {...bindText("name")} />
    </div>
    <Check checked={draft.isKept} label={t("Save to my beneficiaries")} name="isKept" onChange={(event) => change("isKept", event.target.checked)} />
  </>;
}

function OwnAccounts() {
  const { t } = useTranslation();

  const { bank, bindPick, draft, errorOf } = useDraftForm();

  return <>
    <Field error={errorOf("own")}><PickList>{bank.accounts.filter((account) => isReceiver(account) && account.id !== draft.from).map((account) => <AccountPick key={account.id} account={account} {...bindPick("own", account.id)} />)}</PickList></Field>
    {findAccount(bank, draft.own)?.isMinor && <Note isWarning>{t("Money sent to a child’s account can’t be moved back.")}</Note>}
  </>;
}

function SavedPeople() {
  const { t, tName } = useTranslation();

  const { bank, bindPick, errorOf } = useDraftForm();

  if (!bank.people.length) return <Field error={errorOf("person")}><Empty title={t("No saved beneficiaries")}>{t("Choose “Someone new” to enter their details.")}</Empty></Field>;

  return <Field error={errorOf("person")}><PickList>{bank.people.map((person) => <Pick key={person.id} detail={`${tName(person.bank)} ${maskNumber(person.number)}`} picture={<Avatar name={person.name} />} title={person.name} {...bindPick("person", person.id)} />)}</PickList></Field>;
}
