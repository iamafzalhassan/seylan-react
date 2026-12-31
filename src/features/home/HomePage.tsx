import { Link } from "@tanstack/react-router";

import { useBank } from "@/api/queries";
import { PageTitle } from "@/app/PageTitle";
import { usePreferences } from "@/app/PreferencesProvider";
import { AccountCards } from "@/features/accounts/AccountCards";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { classNames } from "@/lib/classNames";
import { ButtonLink } from "@/ui/ButtonLink";
import { Icon, type IconName } from "@/ui/Icon";
import { PageHead } from "@/ui/PageHead";
import { Panel, PanelHead } from "@/ui/Panel";

import { ActivityPanel } from "./ActivityPanel";
import { FlowPanel } from "./FlowPanel";
import { CardPanel, GoalsPanel, NewsPanel, PeoplePanel, UpcomingPanel } from "./SidePanels";
import { TotalPanel } from "./TotalPanel";

import styles from "./HomePage.module.css";

const AFTERNOON = 12;
const EVENING = 17;

const SHORTCUTS: readonly Shortcut[] = [{ icon: "qr", name: "Scan to pay", path: "/qr/scan" }, { icon: "cash", name: "Get cash", path: "/qr/cash" }, { icon: "people", name: "Split a bill", path: "/qr/split" }, { icon: "bank", name: "Other banks", path: "/accounts/linked" }, { icon: "shield", name: "Government", path: "/bills/government" }, { icon: "heart", name: "Give", path: "/bills/giving" }];
const SIMPLE_SHORTCUTS: readonly Shortcut[] = [{ icon: "send", name: "Send money", path: "/transfers/send" }, { icon: "bill", name: "Pay a bill", path: "/bills/pay" }, { icon: "wallet", name: "Account history", path: "/accounts/history" }, { icon: "card", name: "Your card", path: "/cards/card" }, { icon: "phone", name: "Is this call real?", path: "/safety/call" }, { icon: "info", name: "Help", path: "/services/help" }];

interface Shortcut {
  readonly path: string;

  readonly icon: IconName;
  readonly name: MessageKey;
}

export function HomePage() {
  const { isSimple } = usePreferences();
  const { t } = useTranslation();

  const { accounts, customer } = useBank();

  const actions = <>
    <ButtonLink look="primary" to="/transfers/send">
      <Icon name="send" size={18} />
      {t("Send money")}
    </ButtonLink>
    <ButtonLink to="/bills/pay">
      <Icon name="bill" size={18} />
      {t("Pay a bill")}
    </ButtonLink>
  </>;

  return <>
    <PageTitle name="Home" />
    <PageHead detail={t("Here’s where your money stands today.")} title={t(greetingAt(new Date().getHours()), customer)}>{!isSimple && actions}</PageHead>
    <nav aria-label={t("Shortcuts")} className={classNames(styles.shortcuts, isSimple && styles.simple)}>{(isSimple ? SIMPLE_SHORTCUTS : SHORTCUTS).map(({ icon, name, path }) => <Link key={path} to={path}>
      <Icon name={icon} />
      <span>{t(name)}</span>
    </Link>)}</nav>
    <div className={isSimple ? undefined : styles.home}>
      <div className={isSimple ? "stack" : undefined}>
        <TotalPanel />
        <Panel>
          <PanelHead title={t("Your accounts")}>
            <ButtonLink size="small" to="/accounts/open">
              <Icon name="plus" size={17} />
              {t("Open an account")}
            </ButtonLink>
          </PanelHead>
          <AccountCards accounts={accounts.filter(({ isLinked }) => !isLinked)} />
        </Panel>
        <FlowPanel />
        <ActivityPanel />
      </div>
      {!isSimple && <div className={styles.side}>
        <PeoplePanel />
        <CardPanel />
        <GoalsPanel />
        <UpcomingPanel />
        <NewsPanel />
      </div>}
    </div>
  </>;
}

function greetingAt(hour: number): MessageKey {
  if (hour < AFTERNOON) return "Good morning, {}";
  return hour < EVENING ? "Good afternoon, {}" : "Good evening, {}";
}
