import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { type Bank, isReceiver, type Remittance } from "@/domain/bank";
import { collectRemittance, rateOf, toRupees } from "@/domain/currency";
import { formatMoney } from "@/domain/money";
import { DialogButton } from "@/features/actions/DialogButton";
import { type Field, type FieldList, type NameOf, optionsOf } from "@/features/form/fields";
import { FormDialog } from "@/features/form/FormDialog";
import { useTranslation } from "@/i18n/LanguageProvider";
import { RowBetween, StackUp } from "@/ui/Layout";
import { Money } from "@/ui/Money";
import { Note } from "@/ui/Note";
import { Panel, PanelHead } from "@/ui/Panel";
import { Track } from "@/ui/Track";

import styles from "./AbroadPage.module.css";

const READY = 2;

const INITIAL = { to: "salary", why: "Family support" };

const WHY: Field<NameOf<Values>> = { hasBlank: false, isWide: true, kind: "select", label: "What it’s for", name: "why", options: optionsOf(["Family support", "Savings", "Salary", "Gift"]) };

type Values = typeof INITIAL;

interface RemittanceProps {
  readonly item: Remittance;
}

interface CollectDialogProps extends RemittanceProps {
  readonly onClose: () => void;
}

export function AbroadPage() {
  const { t } = useTranslation();

  const { abroad } = useBank();

  return <FeaturePage name="Money from abroad">
    <StackUp>
      <Note isWarning>{t("Rupee amounts use sample rates, not Seylan’s live rates.")}</Note>
      {abroad.map((item) => <RemittancePanel key={item.ref} item={item} />)}
    </StackUp>
  </FeaturePage>;
}

function RemittancePanel({ item }: RemittanceProps) {
  const { showDay, t, tName } = useTranslation();

  const { country, currency, date, ref, sender, sent, stage } = item;

  return <Panel>
    <PanelHead detail={tName(country)} title={sender}>
      <div className="right">
        <p className={styles.amount}><Money amount={toRupees(sent, currency)} /></p>
        <p className="small muted">{`${currency} ${formatMoney(sent)}`}</p>
      </div>
    </PanelHead>
    <Track done={stage} stages={[t("Sent"), t("Reached Seylan"), t("In your account")]} />
    <RowBetween>
      <p className="small muted">{`${ref}, ${showDay(date)}`}</p>
      {stage === READY && <DialogButton look="primary" renderDialog={(close) => <CollectDialog item={item} onClose={close} />} size="small">{t("Collect")}</DialogButton>}
    </RowBetween>
  </Panel>;
}

const CollectDialog = ({ item: { currency, ref, sent }, onClose }: CollectDialogProps) => <FormDialog action="Collect money" change={(bank, { to }, day) => collectRemittance(bank, ref, to, day)} getFields={getFields} initial={INITIAL} message="Money added to your account" onClose={onClose} text={["{} {} at {} rupees each.", currency, formatMoney(sent), formatMoney(rateOf(currency).buy)]} title={["Collect {}", `LKR ${formatMoney(toRupees(sent, currency))}`]} />;

const getFields = ({ accounts }: Bank): FieldList<NameOf<Values>> => [{ hasBlank: false, isWide: true, kind: "select", label: "Put it in", name: "to", options: accounts.filter(isReceiver).map(({ id, name }) => ({ label: name, value: id })) }, WHY];
