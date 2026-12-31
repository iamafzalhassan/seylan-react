import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank, Biller } from "@/domain/bank";
import { removeBiller, saveBiller } from "@/domain/bills";
import { ActionButton } from "@/features/actions/ActionButton";
import { DialogButton } from "@/features/actions/DialogButton";
import type { Field, FieldList, NameOf, Problems } from "@/features/form/fields";
import { optionsOf } from "@/features/form/fields";
import { FormDialog } from "@/features/form/FormDialog";
import { useTranslation } from "@/i18n/LanguageProvider";
import { IconAvatar } from "@/ui/Avatar";
import { ButtonLink } from "@/ui/ButtonLink";
import { Empty } from "@/ui/Empty";
import { Icon } from "@/ui/Icon";
import { List, ListRow } from "@/ui/ListRow";
import { Panel } from "@/ui/Panel";

import { BILL_TYPES, companiesOf } from "./companies";

const CATEGORY: BillerField = { hasBlank: false, kind: "select", label: "Type of bill", name: "category", options: optionsOf(BILL_TYPES) };
const NICK: BillerField = { kind: "text", label: "Name it", name: "nick", placeholder: "For example, Mum’s electricity" };
const NUMBER: BillerField = { kind: "text", label: "Account number on the bill", missing: "Enter the number printed on the bill.", name: "number" };

const NEW_BILLER = { category: "Electricity", company: companiesOf("Electricity")[0] ?? "", nick: "", number: "" };

type BillerField = Field<NameOf<Values>>;

type Values = typeof NEW_BILLER;

interface BillerDialogProps {
  readonly onClose: () => void;

  readonly biller?: Biller;
}

export function BillersPage() {
  const { t } = useTranslation();

  const { billers } = useBank();

  const addButton = <DialogButton look="primary" renderDialog={(close) => <BillerDialog onClose={close} />}>
    <Icon name="plus" size={18} />
    {t("Add a biller")}
  </DialogButton>;

  return <FeaturePage actions={addButton} name="Saved billers">
    <Panel>
      {billers.length > 0 && <List>{billers.map((biller) => <BillerRow key={biller.id} biller={biller} />)}</List>}
      {!billers.length && <Empty title={t("No saved billers")}>{t("Add one to pay it faster next time.")}</Empty>}
    </Panel>
  </FeaturePage>;
}

function BillerRow({ biller }: { readonly biller: Biller }) {
  const { t, tName } = useTranslation();

  const { company, id, nick, number } = biller;

  const detail = <>
    <p>{tName(company)}</p>
    <p>{number}</p>
  </>;

  const buttons = <>
    <ButtonLink search={{ biller: id }} size="small" to="/bills/pay">{t("Pay")}</ButtonLink>
    <DialogButton aria-label={t("Edit {}", nick)} renderDialog={(close) => <BillerDialog biller={biller} onClose={close} />} size="small">{t("Edit")}</DialogButton>
    <ActionButton aria-label={t("Delete {}", nick)} change={(bank) => removeBiller(bank, id)} message="Biller deleted" question={{ action: "Delete", text: "Past payments stay in your history.", title: ["Delete {}?", nick] }} size="small">{t("Delete")}</ActionButton>
  </>;

  return <ListRow detail={detail} end={buttons} isWrapped picture={<IconAvatar icon="bill" size={18} />} title={tName(nick)} />;
}

const BillerDialog = ({ onClose, biller }: BillerDialogProps) => <FormDialog action={biller ? "Save changes" : "Add biller"} change={(bank, { category, company, nick, number }) => saveBiller(bank, { category, company, nick: nick.trim(), number: number.trim() }, biller?.id)} check={check} derive={pickCompany} getFields={getFields} initial={biller ? { category: biller.category, company: biller.company, nick: biller.nick, number: biller.number } : NEW_BILLER} message={biller ? "Changes saved" : "Biller added"} onClose={onClose} title={biller ? "Edit biller" : "Add a biller"} />;

const check = (_: Bank, { number }: Values): Problems<NameOf<Values>> => ({ number: number.trim().length > 3 ? null : ["Enter the number printed on the bill."] });

const pickCompany = (name: NameOf<Values>, values: Values): Values => name === "category" ? { ...values, company: companiesOf(values.category)[0] ?? "" } : values;

const getFields = (_: Bank, { category }: Values): FieldList<NameOf<Values>> => [CATEGORY, { hasBlank: false, kind: "select", label: "Company", name: "company", options: optionsOf(companiesOf(category)) }, NUMBER, NICK];
