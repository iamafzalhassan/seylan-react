import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank, Person, RecipientType } from "@/domain/bank";
import { BANKS, HOME_BANK } from "@/domain/draft";
import { findPeople, type PersonInput, personProblems, removePerson, savePerson } from "@/domain/people";
import { ActionButton } from "@/features/actions/ActionButton";
import { DialogButton } from "@/features/actions/DialogButton";
import { type Field, type FieldList, type NameOf, optionsOf } from "@/features/form/fields";
import { FormDialog } from "@/features/form/FormDialog";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Avatar } from "@/ui/Avatar";
import { ButtonLink } from "@/ui/ButtonLink";
import { Empty } from "@/ui/Empty";
import { Icon } from "@/ui/Icon";
import { List, ListRow } from "@/ui/ListRow";
import { Panel } from "@/ui/Panel";
import { SearchBox } from "@/ui/SearchBox";

const BANK: PersonField = { hasBlank: false, isWide: true, kind: "select", label: "Bank", name: "bank", options: optionsOf(BANKS) };
const BRANCH: PersonField = { kind: "text", label: "Branch", missing: "Enter the branch.", name: "branch" };
const NAME: PersonField = { kind: "text", label: "Name", name: "name" };
const NUMBER: PersonField = { kind: "digits", label: "Account or card number", least: 6, most: 19, name: "number", wrong: ["Enter {} to {} digits.", 6, 19] };
const TYPE: PersonField = { kind: "segment", label: "Where the money goes", name: "type", options: [{ label: "Bank account", value: "account" }, { label: "Credit card", value: "card" }] };

const NEW_PERSON = { bank: HOME_BANK, branch: "", name: "", number: "", type: "account" };

type PersonField = Field<NameOf<Values>>;

type Values = Record<keyof PersonInput, string>;

interface PersonDialogProps {
  readonly onClose: () => void;

  readonly person?: Person;
}

export function BeneficiariesPage() {
  const { t } = useTranslation();

  const [query, setQuery] = useState("");

  const bank = useBank();

  const found = findPeople(bank, query);

  const addButton = <DialogButton look="primary" renderDialog={(close) => <PersonDialog onClose={close} />}>
    <Icon name="plus" size={18} />
    {t("Add beneficiary")}
  </DialogButton>;

  return <FeaturePage actions={addButton} name="Beneficiaries">
    <Panel>
      <SearchBox label={t("Search beneficiaries")} onSearch={setQuery} placeholder={t("Search by name, bank or number")} query={query} />
      {found.length > 0 && <List>{found.map((person) => <PersonRow key={person.id} person={person} />)}</List>}
      {!found.length && <NobodyFound isEmpty={!bank.people.length} />}
    </Panel>
  </FeaturePage>;
}

function PersonRow({ person }: { readonly person: Person }) {
  const { t, tName } = useTranslation();

  const { bank, branch, id, name, number } = person;

  const detail = <>
    <p>{[bank, branch].filter(Boolean).map(tName).join(", ")}</p>
    <p>{number}</p>
  </>;

  const buttons = <>
    <ButtonLink search={{ to: id }} size="small" to="/transfers/send">{t("Send")}</ButtonLink>
    <DialogButton aria-label={t("Edit {}", name)} renderDialog={(close) => <PersonDialog onClose={close} person={person} />} size="small">{t("Edit")}</DialogButton>
    <ActionButton aria-label={t("Delete {}", name)} change={(current) => removePerson(current, id)} message="Beneficiary deleted" question={{ action: "Delete", text: "You’ll need to enter their details again to pay them. Past transfers stay in your history.", title: ["Delete {}?", name] }} size="small">{t("Delete")}</ActionButton>
  </>;

  return <ListRow detail={detail} end={buttons} isWrapped picture={<Avatar name={name} />} title={name} />;
}

const PersonDialog = ({ onClose, person }: PersonDialogProps) => <FormDialog action={person ? "Save changes" : "Add beneficiary"} change={(bank, values) => savePerson(bank, toPerson(values), person?.id)} check={(bank, values) => personProblems(bank, toPerson(values), person?.id)} getFields={getFields} initial={person ? { bank: person.bank, branch: person.branch, name: person.name, number: person.number, type: person.type } : NEW_PERSON} message={person ? "Changes saved" : "Beneficiary added"} onClose={onClose} title={person ? "Edit beneficiary" : "Add beneficiary"} />;

const toPerson = (values: Values): PersonInput => ({ ...values, type: values.type as RecipientType });

const getFields = (_: Bank, { bank }: Values): FieldList<NameOf<Values>> => [TYPE, NAME, BANK, bank !== HOME_BANK && BRANCH, NUMBER];

function NobodyFound({ isEmpty }: { readonly isEmpty: boolean }) {
  const { t } = useTranslation();

  return <Empty title={t(isEmpty ? "No beneficiaries yet" : "No one matches that")}>{t(isEmpty ? "Add someone to pay them faster next time." : "Check the spelling, or search by bank.")}</Empty>;
}
