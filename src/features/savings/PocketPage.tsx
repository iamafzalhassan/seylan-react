import { useBank, useChangeNow } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Bank, isPayer } from "@/domain/bank";
import { addDays, today } from "@/domain/day";
import { paymentProblem } from "@/domain/limits";
import { formatMoney, toNumber } from "@/domain/money";
import { addTask, payTask, removeTask, sendPocketMoney, updatePocket } from "@/domain/savings";
import { AccountCard } from "@/features/accounts/AccountCards";
import { ActionButton } from "@/features/actions/ActionButton";
import { DialogButton } from "@/features/actions/DialogButton";
import type { Field, FieldList, NameOf } from "@/features/form/fields";
import { optionsOf } from "@/features/form/fields";
import { FormDialog } from "@/features/form/FormDialog";
import { RowFacts } from "@/features/form/RowFacts";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Empty } from "@/ui/Empty";
import { FormActions } from "@/ui/FormActions";
import { Icon } from "@/ui/Icon";
import { IconButton } from "@/ui/IconButton";
import { Split, StackUp } from "@/ui/Layout";
import { List, ListRow, ToggleRow } from "@/ui/ListRow";
import { Money } from "@/ui/Money";
import { Note } from "@/ui/Note";
import { Panel, PanelHead } from "@/ui/Panel";
import { useToast } from "@/ui/ToastProvider";

const EVERY = ["Every week", "Every month"] as const;

const TASK_FIELDS: readonly Field<NameOf<TaskValues>>[] = [{ kind: "text", label: "Task", maxLength: 50, name: "name", placeholder: "For example, Water the plants" }, { kind: "money", label: "Reward, in LKR", missing: "Enter an amount above zero.", name: "amount" }];

const TASK_VALUES = { amount: "", name: "" };

type PlanValues = ReturnType<typeof planValues>;

type TaskValues = typeof TASK_VALUES;

export function PocketPage() {
  const { t } = useTranslation();

  const child = useBank().accounts.find(({ isMinor }) => isMinor);

  return <FeaturePage name="Pocket money">
    <Split>
      <StackUp>
        <PlanPanel childName={child?.name ?? ""} />
        <TaskPanel />
      </StackUp>
      <StackUp>
        {child && <AccountCard account={child} />}
        <Note isWarning>{t("Money sent to a child’s account can’t be moved back.")}</Note>
      </StackUp>
    </Split>
  </FeaturePage>;
}

function PlanPanel({ childName }: { readonly childName: string }) {
  const { showDay, t } = useTranslation();

  const bank = useBank();
  const changeNow = useChangeNow();
  const toast = useToast();

  const { amount, every, from, isOn, next } = bank.pocket;

  const toggle = (nextOn: boolean) => {
    changeNow((current) => updatePocket(current, { isOn: nextOn }));
    toast(t(nextOn ? "Pocket money turned on" : "Pocket money paused"));
  };

  return <Panel>
    <PanelHead title={t("Regular pocket money")}><DialogButton renderDialog={(close) => <PlanDialog onClose={close} />} size="small">{t("Change")}</DialogButton></PanelHead>
    <ToggleRow detail={isOn ? t("Next one goes out {}.", showDay(next)) : t("Nothing goes out until you turn it on.")} isOn={isOn} onChange={toggle} title={t(isOn ? "On" : "Paused")} />
    <RowFacts rows={[{ name: "Amount", value: amount }, { name: "How often", value: every }, { name: "From", value: accountName(bank, from) }]} />
    <FormActions><ActionButton change={sendPocketMoney} getProblem={(current) => paymentProblem(current, from, amount)} message="Pocket money sent" question={{ action: "Send it", text: ["LKR {} goes to {}. This can’t be moved back.", formatMoney(amount), childName], title: "Send pocket money now?" }}>{t("Send one now")}</ActionButton></FormActions>
  </Panel>;
}

function PlanDialog({ onClose }: { readonly onClose: () => void }) {
  const { pocket } = useBank();

  return <FormDialog action="Save changes" change={(bank, { amount, every, from, next }) => updatePocket(bank, { amount: toNumber(amount), every, from, next })} getFields={planFields} initial={planValues(pocket)} message="Changes saved" onClose={onClose} title="Pocket money" />;
}

const planValues = ({ amount, every, from, next }: Bank["pocket"]) => ({ amount: formatMoney(amount), every, from, next });

const planFields = ({ accounts }: Bank): FieldList<NameOf<PlanValues>> => [{ kind: "money", label: "Amount, in LKR", missing: "Enter an amount above zero.", name: "amount" }, { hasBlank: false, kind: "select", label: "How often", name: "every", options: optionsOf(EVERY) }, { accounts: accounts.filter(isPayer), kind: "account", label: "Take it from", name: "from" }, { kind: "date", label: "Next one on", min: addDays(today(), 1), name: "next" }];

function TaskPanel() {
  const { t, tName } = useTranslation();

  const { pocket, tasks } = useBank();
  const changeNow = useChangeNow();
  const toast = useToast();

  const drop = (id: string) => {
    changeNow((bank) => removeTask(bank, id));
    toast(t("Task removed"));
  };

  const buttonsOf = (id: string, amount: number, name: string) => <>
    <ActionButton change={(bank, day) => payTask(bank, id, day)} getProblem={(bank) => paymentProblem(bank, pocket.from, amount)} message="Task paid" size="small">{t("Done, pay it")}</ActionButton>
    <IconButton icon="close" label={t("Remove {}", name)} onClick={() => drop(id)} />
  </>;

  const addButton = <DialogButton renderDialog={(close) => <TaskDialog onClose={close} />} size="small">
    <Icon name="plus" size={17} />
    {t("Add a task")}
  </DialogButton>;

  return <Panel>
    <PanelHead title={t("Earn a little extra")}>{addButton}</PanelHead>
    {tasks.length ? <List>{tasks.map(({ amount, id, name }) => <ListRow key={id} detail={<Money amount={amount} />} end={buttonsOf(id, amount, name)} title={tName(name)} />)}</List> : <Empty title={t("No tasks")}>{t("Add one and pay it when it’s done.")}</Empty>}
  </Panel>;
}

const TaskDialog = ({ onClose }: { readonly onClose: () => void }) => <FormDialog action="Add task" change={(bank, { amount, name }) => addTask(bank, { amount: toNumber(amount), name: name.trim() })} getFields={() => TASK_FIELDS} initial={TASK_VALUES} message="Task added" onClose={onClose} title="Add a task" />;
