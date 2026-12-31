import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank, Pot } from "@/domain/bank";
import { shareOfTotal } from "@/domain/insights";
import { toNumber, totalOf } from "@/domain/money";
import { namesOf } from "@/domain/people";
import { createPot, leavePot, movePotMoney, type MoveWay, myShare } from "@/domain/savings";
import { ActionButton } from "@/features/actions/ActionButton";
import { DialogButton } from "@/features/actions/DialogButton";
import type { Field, FieldList, NameOf } from "@/features/form/fields";
import { FormDialog } from "@/features/form/FormDialog";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Avatar } from "@/ui/Avatar";
import { Empty } from "@/ui/Empty";
import { Icon } from "@/ui/Icon";
import { List, ListRow } from "@/ui/ListRow";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { ProgressCard, ProgressCards } from "@/ui/ProgressCard";

import { MoveDialog } from "./MoveDialog";

const INITIAL: PotValues = { name: "", people: [], target: "" };

const NAME: PotField = { kind: "text", label: "Pot name", maxLength: 50, name: "name", placeholder: "For example, Family trip" };
const TARGET: PotField = { kind: "money", label: "Target, in LKR", missing: "Enter an amount above zero.", name: "target" };

type PotField = Field<NameOf<PotValues>>;

type PotValues = { readonly people: readonly string[]; readonly name: string; readonly target: string };

export function SharedPage() {
  const { t } = useTranslation();

  const { pots } = useBank();

  const newPot = <DialogButton look="primary" renderDialog={(close) => <NewPotDialog onClose={close} />}>
    <Icon name="plus" size={18} />
    {t("New shared pot")}
  </DialogButton>;

  return <FeaturePage actions={newPot} name="Shared pots">{pots.length ? <ProgressCards size="large">{pots.map((pot) => <PotCard key={pot.id} pot={pot} />)}</ProgressCards> : <Panel><Empty title={t("No shared pots")}>{t("Save together for a trip, a gift or the house.")}</Empty></Panel>}</FeaturePage>;
}

const NewPotDialog = ({ onClose }: { readonly onClose: () => void }) => <FormDialog action="Create pot" change={(bank, { name, people, target }) => createPot(bank, { target: toNumber(target), name: name.trim(), people: namesOf(bank, people) })} check={(_, { people }) => ({ people: people.length ? null : ["Choose at least one person."] })} getFields={potFields} initial={INITIAL} message="Shared pot created" onClose={onClose} title="New shared pot" />;

const potFields = ({ people }: Bank): FieldList<NameOf<PotValues>> => [NAME, TARGET, { kind: "people", label: "Who’s joining?", name: "people", people }];

function PotCard({ pot }: { readonly pot: Pot }) {
  const { t, tName } = useTranslation();

  const { id, mesh, name, shares, target } = pot;

  const saved = totalOf(shares);

  const percent = shareOfTotal(saved, target);

  const moveButton = (way: MoveWay) => <DialogButton look={way === "in" ? "primary" : "secondary"} renderDialog={(close) => <MoveDialog change={(bank, amount, account, day) => movePotMoney(bank, { amount, account, id, way }, day)} most={myShare(pot)} name={name} onClose={close} way={way} {...way === "out" && { text: "You can only take out what you put in." }} />} size="small">{t(way === "in" ? "Add money" : "Take out")}</DialogButton>;

  const actions = <>
    {moveButton("in")}
    {moveButton("out")}
    <ActionButton change={(bank, day) => leavePot(bank, id, day)} message="You left the pot" question={{ action: "Leave pot", text: "Your share goes back to Salary savings. The others keep theirs.", title: ["Leave {}?", name] }} size="small">{t("Leave")}</ActionButton>
  </>;

  return <ProgressCard actions={actions} mesh={mesh} name={tName(name)} percent={percent} progressText={t("{}% saved", percent)} reached={saved} total={target}><List>{shares.map((share, i) => <ListRow key={`${share.name}${i}`} end={<Money amount={share.amount} />} picture={<Avatar name={share.name} />} title={tName(share.name)} />)}</List></ProgressCard>;
}
