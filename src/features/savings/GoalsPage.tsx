import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Goal } from "@/domain/bank";
import { addDays, today } from "@/domain/day";
import { shareOfTotal } from "@/domain/insights";
import { toNumber } from "@/domain/money";
import { closeGoal, createGoal, monthlyNeed, moveGoalMoney, type MoveWay } from "@/domain/savings";
import { ActionButton } from "@/features/actions/ActionButton";
import { DialogButton } from "@/features/actions/DialogButton";
import type { Field, FieldList, NameOf } from "@/features/form/fields";
import { FormDialog } from "@/features/form/FormDialog";
import { useTranslation } from "@/i18n/LanguageProvider";
import { BigAmount } from "@/ui/BigAmount";
import { Empty } from "@/ui/Empty";
import { Icon } from "@/ui/Icon";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { ProgressCard, ProgressCards } from "@/ui/ProgressCard";

import { MoveDialog } from "./MoveDialog";

const LEAST_DAYS = 30;

const INITIAL = { by: "", name: "", target: "" };

const NAME: GoalField = { ideas: ["Avurudu", "Wedding", "School fees", "Travel", "Emergencies"], kind: "text", label: "Goal name", maxLength: 30, name: "name", placeholder: "For example, Wedding" };
const TARGET: GoalField = { kind: "money", label: "Target, in LKR", missing: "Enter an amount above zero.", name: "target" };

type GoalField = Field<NameOf<GoalValues>>;

type GoalValues = typeof INITIAL;

export function GoalsPage() {
  const { t } = useTranslation();

  const { goals } = useBank();

  const newGoal = <DialogButton look="primary" renderDialog={(close) => <NewGoalDialog onClose={close} />}>
    <Icon name="plus" size={18} />
    {t("New goal")}
  </DialogButton>;

  return <FeaturePage actions={newGoal} name="Savings goals">
    <Panel>
      <BigAmount amount={goals.reduce((sum, { saved }) => sum + saved, 0)} name={t("Set aside for goals")} />
      {goals.length ? <ProgressCards>{goals.map((goal) => <GoalCard key={goal.id} goal={goal} />)}</ProgressCards> : <Empty title={t("No goals yet")}>{t("Start one for Avurudu, a wedding or school fees.")}</Empty>}
    </Panel>
  </FeaturePage>;
}

const NewGoalDialog = ({ onClose }: { readonly onClose: () => void }) => <FormDialog action="Create goal" change={(bank, { by, name, target }) => createGoal(bank, { target: toNumber(target), by, name: name.trim() })} getFields={goalFields} initial={INITIAL} message="Goal created" onClose={onClose} title="New goal" />;

const goalFields = (): FieldList<NameOf<GoalValues>> => [NAME, TARGET, { kind: "date", label: "Finish by", min: addDays(today(), LEAST_DAYS), name: "by" }];

function GoalCard({ goal }: { readonly goal: Goal }) {
  const { showDay, t, tName } = useTranslation();

  const { by, id, mesh, name, saved, target } = goal;

  const percent = shareOfTotal(saved, target);

  const moveButton = (way: MoveWay) => <DialogButton renderDialog={(close) => <MoveDialog change={(bank, amount, account, day) => moveGoalMoney(bank, { amount, account, id, way }, day)} most={saved} name={name} onClose={close} way={way} />} size="small">{t(way === "in" ? "Add money" : "Take out")}</DialogButton>;

  const actions = <>
    {moveButton("in")}
    {moveButton("out")}
    <ActionButton aria-label={t("Close {}", name)} change={(bank, day) => closeGoal(bank, id, day)} message="Goal closed" question={{ action: "Close goal", text: saved ? "The money you saved goes back to Salary savings." : "You haven’t saved anything in it yet.", title: ["Close {}?", name] }} size="small">{t("Close")}</ActionButton>
  </>;

  return <ProgressCard actions={actions} mesh={mesh} name={tName(name)} percent={percent} progressText={t("{}% saved", percent)} reached={saved} total={target}><p className="small muted">{saved >= target ? t("Goal reached") : <><Money amount={monthlyNeed(goal, today())} /> {t("a month until {}", showDay(by))}</>}</p></ProgressCard>;
}
