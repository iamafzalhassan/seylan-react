import { useBank } from "@/api/queries";
import { today } from "@/domain/day";
import { type FlowWay, moneyGroups, shareOfTotal } from "@/domain/insights";
import { totalOf } from "@/domain/money";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { Panel, PanelHead } from "@/ui/Panel";
import { ShareBar } from "@/ui/ShareBar";
import { TextLink } from "@/ui/TextLink";

import styles from "./FlowPanel.module.css";

const COLORS: Readonly<Record<FlowWay, readonly string[]>> = { in: ["#1c5cab", "#5598e7", "#b7d3f6"], out: ["#7d0a10", "#b5121a", "#e31e26", "#f0777b", "#f6b3b5"] };

interface FlowProps {
  readonly name: MessageKey;
  readonly way: FlowWay;
}

export function FlowPanel() {
  const { t } = useTranslation();

  return <Panel>
    <PanelHead title={t("Last {} days", 30)}><TextLink isSmall to="/services/budget">{t("Budget")}</TextLink></PanelHead>
    <div className={styles.flows}>
      <Flow name="Money in" way="in" />
      <Flow name="Money out" way="out" />
    </div>
  </Panel>;
}

function Flow({ name, way }: FlowProps) {
  const { t, tName } = useTranslation();

  const groups = moneyGroups(useBank(), today(), way, COLORS[way].length);

  const total = totalOf(groups);

  const [largest] = groups;

  const share = shareOfTotal(largest?.amount ?? 0, total);

  const note = largest ? way === "in" ? t("{}% came from {}.", share, largest.name.toLowerCase()) : t("{} took the largest share, at {}%.", largest.name, share) : t("Nothing in the last {} days.", 30);

  return <ShareBar amount={total} note={note} parts={groups.map((group, i) => ({ amount: group.amount, color: COLORS[way][i] ?? "", name: tName(group.name) }))} title={t(name)} />;
}
