import { Link } from "@tanstack/react-router";

import { useBank } from "@/api/queries";
import type { Card, Goal } from "@/domain/bank";
import { usedOnCard } from "@/domain/cards";
import { shareOfTotal } from "@/domain/insights";
import { maskNumber } from "@/domain/money";
import { type UpcomingPayment, upcomingPayments } from "@/domain/planning";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { Avatar } from "@/ui/Avatar";
import { ButtonLink } from "@/ui/ButtonLink";
import { Empty } from "@/ui/Empty";
import { Icon } from "@/ui/Icon";
import { RowBetween } from "@/ui/Layout";
import { List, ListRow } from "@/ui/ListRow";
import { Meter } from "@/ui/Meter";
import { Money } from "@/ui/Money";
import { Panel, PanelHead } from "@/ui/Panel";
import { TextLink } from "@/ui/TextLink";

import styles from "./SidePanels.module.css";

const GOALS_SHOWN = 2;
const PEOPLE_SHOWN = 4;
const UPCOMING_SHOWN = 5;

const NEWS: readonly NewsItem[] = [{ path: "/planning/forecast", text: "The bill forecast adds up everything still to come.", title: "See what’s left on payday" }, { path: "/qr/scan", text: "Scan a LankaQR code, or show your own to get paid.", title: "Pay shops by QR" }, { path: "/transfers/new-standing", text: "Pay rent and other regular bills without a branch visit.", title: "Set up standing orders online" }, { path: "/services/calendar", text: "See when payments may take longer.", title: "Bank holidays for 2027" }, { path: "/services/help", text: "Find answers in the help pages.", title: "New to this site?" }];

interface NewsItem {
  readonly path: string;

  readonly text: MessageKey;
  readonly title: MessageKey;
}

export function PeoplePanel() {
  const { t } = useTranslation();

  const { people } = useBank();

  return <Panel>
    <PanelHead title={t("Send again")}><TextLink isSmall to="/transfers/beneficiaries">{t("See all")}</TextLink></PanelHead>
    <div className={styles.people}>{people.slice(0, PEOPLE_SHOWN).map(({ id, name }) => <Link key={id} className={styles.person} search={{ to: id }} to="/transfers/send">
      <Avatar isLarge name={name} />
      {name.split(" ")[0]}
    </Link>)}</div>
  </Panel>;
}

export function CardPanel() {
  const { showDay, t } = useTranslation();

  const { card } = useBank();

  const percent = shareOfTotal(usedOnCard(card), card.limit);

  return <Panel>
    <PanelHead title={card.name}><span className="muted">{maskNumber(card.number)}</span></PanelHead>
    <div>
      <p className={styles.left}><Money amount={card.available} /></p>
      <p className="small muted">{t("left of")} <Money amount={card.limit} /> {t(limitText(card))}</p>
      <Meter label={t("{}% of limit used", percent)} percent={percent} />
      <p className="small muted">{card.owed ? <><Money amount={card.owed} /> {t("due {}", showDay(card.due))}</> : t("Nothing due")}</p>
    </div>
    <ButtonLink size="wide" to="/cards/pay">{t("Pay card bill")}</ButtonLink>
  </Panel>;
}

function limitText({ isBlocked, isFrozen }: Card): MessageKey {
  if (isBlocked) return "limit, card blocked";
  return isFrozen ? "limit, card frozen" : "limit";
}

export function GoalsPanel() {
  const { t } = useTranslation();

  const { goals } = useBank();

  if (!goals.length) return null;

  return <Panel>
    <PanelHead title={t("Savings goals")}><TextLink isSmall to="/savings/goals">{t("See all")}</TextLink></PanelHead>
    {goals.slice(0, GOALS_SHOWN).map((goal) => <GoalLine key={goal.id} goal={goal} />)}
  </Panel>;
}

function GoalLine({ goal: { name, saved, target } }: { readonly goal: Goal }) {
  const { t, tName } = useTranslation();

  const percent = Math.min(100, shareOfTotal(saved, target));

  return <div>
    <RowBetween>
      <p>{tName(name)}</p>
      <p className="small muted">{`${percent}%`}</p>
    </RowBetween>
    <Meter label={t("{}% saved", percent)} percent={percent} />
  </div>;
}

export function UpcomingPanel() {
  const { t } = useTranslation();

  const payments = upcomingPayments(useBank()).slice(0, UPCOMING_SHOWN);

  return <Panel>
    <h2>{t("Coming up")}</h2>
    {payments.length ? <List>{payments.map((payment) => <UpcomingRow key={`${payment.kind}${payment.name}${payment.date}`} payment={payment} />)}</List> : <Empty title={t("Nothing coming up")}>{t("Bills and planned payments will show up here.")}</Empty>}
  </Panel>;
}

function UpcomingRow({ payment: { amount, date, kind, name } }: { readonly payment: UpcomingPayment }) {
  const { showDay, tName } = useTranslation();

  const end = <div className="right">
    <p><Money amount={amount} /></p>
    <p className="small muted">{showDay(date)}</p>
  </div>;

  return <ListRow detail={tName(kind)} end={end} title={tName(name)} />;
}

export function NewsPanel() {
  const { t } = useTranslation();

  return <Panel>
    <h2>{t("News")}</h2>
    <div>{NEWS.map(({ path, text, title }) => <Link key={path} className={styles.news} to={path}><ListRow detail={t(text)} end={<Icon name="chevron" size={18} />} title={t(title)} /></Link>)}</div>
  </Panel>;
}
