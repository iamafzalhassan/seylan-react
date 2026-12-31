import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank } from "@/domain/bank";
import { toggleSubscription } from "@/domain/cards";
import { totalOf } from "@/domain/money";
import { ActionButton } from "@/features/actions/ActionButton";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Avatar } from "@/ui/Avatar";
import { StackUp } from "@/ui/Layout";
import { List, ListRow } from "@/ui/ListRow";
import { Money } from "@/ui/Money";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";
import { Stat, Stats } from "@/ui/Stats";

import styles from "./SubscriptionsPage.module.css";

const LONG_IDLE = 30;

type Subscription = Bank["subscriptions"][number];

export function SubscriptionsPage() {
  const { t } = useTranslation();

  const { subscriptions } = useBank();

  const active = subscriptions.filter(({ isOn }) => isOn);

  const monthly = totalOf(active);

  return <FeaturePage name="Subscriptions">
    <StackUp>
      <Panel>
        <Stats>
          <Stat name={t("Each month")}><Money amount={monthly} /></Stat>
          <Stat name={t("Each year")}><Money amount={monthly * 12} /></Stat>
          <Stat name={t("You could save each year")}><Money amount={totalOf(active.filter(isUnused)) * 12} /></Stat>
        </Stats>
        <List>{subscriptions.map((subscription) => <SubscriptionRow key={subscription.id} subscription={subscription} />)}</List>
      </Panel>
      <Note>{t("Stopping blocks the payment. You may still need to cancel with the company.")}</Note>
    </StackUp>
  </FeaturePage>;
}

const isUnused = ({ idleDays, isOn }: Subscription): boolean => isOn && idleDays > LONG_IDLE;

function SubscriptionRow({ subscription }: { readonly subscription: Subscription }) {
  const { showDay, t, tName } = useTranslation();

  const { amount, id, idleDays, isOn, name, next } = subscription;

  const detail = <>
    <p>{isOn ? t("Next payment {}", showDay(next)) : t("Stopped")}</p>
    {isUnused(subscription) && <p className={styles.unused}>{t("Not used for {} days", idleDays)}</p>}
  </>;

  const stopButton = <ActionButton change={(bank) => toggleSubscription(bank, id)} message="Payments stopped" question={{ action: "Stop payments", text: "We’ll refuse the next payment they ask for.", title: ["Stop {}?", name] }} size="small">{t("Stop")}</ActionButton>;

  const end = <>
    <Money amount={amount} />
    {isOn ? stopButton : <ActionButton change={(bank) => toggleSubscription(bank, id)} message="Payments allowed again" size="small">{t("Allow again")}</ActionButton>}
  </>;

  return <ListRow detail={detail} end={end} picture={<Avatar name={name} />} title={tName(name)} />;
}
