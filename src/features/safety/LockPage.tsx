import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Bank, isPayer, type Lock } from "@/domain/bank";
import { lockMoney, releaseLock, requestUnlock } from "@/domain/ledger";
import { toNumber, totalOf } from "@/domain/money";
import { ActionButton } from "@/features/actions/ActionButton";
import { DialogButton } from "@/features/actions/DialogButton";
import type { Field, FieldList, NameOf } from "@/features/form/fields";
import { FormDialog } from "@/features/form/FormDialog";
import { useTranslation } from "@/i18n/LanguageProvider";
import { BigAmount } from "@/ui/BigAmount";
import { Empty } from "@/ui/Empty";
import { Icon } from "@/ui/Icon";
import { Split } from "@/ui/Layout";
import { List, ListRow } from "@/ui/ListRow";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { Ticks } from "@/ui/Ticks";

const AMOUNT: Field<NameOf<Values>> = { kind: "money", label: "Amount, in LKR", missing: "Enter an amount above zero.", name: "amount" };

const INITIAL = { amount: "", from: "salary" };

type Values = typeof INITIAL;

export function LockPage() {
  const { t } = useTranslation();

  const { locks } = useBank();

  const lockButton = <DialogButton look="primary" renderDialog={(close) => <LockDialog onClose={close} />}>
    <Icon name="lock" size={18} />
    {t("Lock money")}
  </DialogButton>;

  return <FeaturePage actions={lockButton} name="Money lock">
    <Split>
      <Panel>
        <BigAmount amount={totalOf(locks)} name={t("Locked away")} />
        {locks.length ? <List>{locks.map((lock) => <LockRow key={lock.id} lock={lock} />)}</List> : <Empty title={t("Nothing locked")}>{t("Lock savings you don’t need soon.")}</Empty>}
      </Panel>
      <Panel>
        <h2>{t("How it works")}</h2>
        <Ticks items={[t("Locked money can’t be sent, spent or moved online."), t("It stays locked even if someone has your password."), t("To unlock it, you visit a branch with your NIC.")]} />
      </Panel>
    </Split>
  </FeaturePage>;
}

const LockDialog = ({ onClose }: { readonly onClose: () => void }) => <FormDialog action="Lock it" change={(bank, { amount, from }, day) => lockMoney(bank, { amount: toNumber(amount), account: from }, day)} getFields={getFields} initial={INITIAL} message="Money locked" onClose={onClose} spends title="Lock money" />;

const getFields = ({ accounts }: Bank): FieldList<NameOf<Values>> => [AMOUNT, { accounts: accounts.filter(isPayer), kind: "account", label: "Take it from", name: "from" }];

function LockRow({ lock: { amount, account, date, id, status } }: { readonly lock: Lock }) {
  const { showDay, t, tName } = useTranslation();

  const bank = useBank();

  const button = status === "Locked" ? <ActionButton key="unlock" change={(current) => requestUnlock(current, id)} message="Visit a branch to finish" question={{ action: "Ask to unlock", text: "You’ll need to visit a branch with your NIC. In this demo, you can pretend you did.", title: "Unlock this money?" }} size="small">{t("Unlock")}</ActionButton> : <ActionButton key="visit" change={(current, day) => releaseLock(current, id, day)} message="Money unlocked" size="small">{t("Pretend I visited")}</ActionButton>;

  return <ListRow detail={`${tName(accountName(bank, account))}, ${showDay(date)}`} end={button} title={<Money amount={amount} />} />;
}
