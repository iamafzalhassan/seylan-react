import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank } from "@/domain/bank";
import { findReward, redeemReward, rewardProblem, REWARDS } from "@/domain/cards";
import { formatMoney } from "@/domain/money";
import { Flow } from "@/features/flow/Flow";
import type { FieldList, NameOf } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { StackUp } from "@/ui/Layout";
import { Panel } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";
import { Stat, Stats } from "@/ui/Stats";

const INITIAL = { reward: "" };

const SECTIONS = { use: "Use points", history: "Points history" } as const;

type Values = typeof INITIAL;

export function RewardsPage() {
  const [section, setSection] = useState<keyof typeof SECTIONS>("use");

  return <FeaturePage name="Reward points">
    <StackUp>
      <SectionSwitch label="Reward points" names={SECTIONS} onChange={setSection} value={section} />
      {section === "use" ? <UsePoints /> : <PointsHistory />}
    </StackUp>
  </FeaturePage>;
}

const UsePoints = () => <Flow again="Use more points" change={(bank, { reward }, day) => redeemReward(bank, reward, day)} check={(bank, { reward }) => ({ reward: rewardProblem(bank, reward) })} getAction={({ reward }) => ["Use {} points", showPoints(findReward(reward)?.points ?? 0)]} getFields={getFields} getResult={resultOf} initial={INITIAL} intro="Turn your card points into money off or vouchers. These are sample rewards." prefix="RWD" />;

const showPoints = (points: number): string => points.toLocaleString("en-LK");

const getFields = ({ points }: Bank): FieldList<NameOf<Values>> => [{ content: <PointsStat points={points} />, id: "points", kind: "content" }, { items: REWARDS.map((reward) => ({ detail: <PointsText points={reward.points} />, icon: reward.icon, id: reward.id, name: reward.name })), kind: "picks", label: "Reward", name: "reward" }];

function PointsStat({ points }: { readonly points: number }) {
  const { t } = useTranslation();

  return <Stats><Stat name={t("Your points")}>{showPoints(points)}</Stat></Stats>;
}

function PointsText({ points }: { readonly points: number }) {
  const { t } = useTranslation();

  return t("{} points", showPoints(points));
}

const resultOf = ({ card }: Bank, { reward }: Values) => findReward(reward)?.credit ? { text: ["Your card bill is now LKR {}.", formatMoney(card.owed)], title: "Taken off your bill" } as const : { text: "The real service would send the voucher by SMS. This demo doesn’t create one.", title: "Voucher ready" } as const;

function PointsHistory() {
  const { showDay, t, tName } = useTranslation();

  const { redeemed } = useBank();

  return <Panel><DataTable columns={[{ name: t("Reward") }, { name: t("Date") }, { name: t("Reference") }, { isNumber: true, name: t("Points") }]} empty={<Empty title={t("No points used yet")}>{t("Rewards you choose will show up here.")}</Empty>} rows={redeemed.map(({ date, name, points, ref }) => ({ cells: [tName(name), showDay(date), ref, `−${showPoints(points)}`], id: ref }))} /></Panel>;
}
