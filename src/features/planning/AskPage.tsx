import { type SyntheticEvent, useEffect, useRef, useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank } from "@/domain/bank";
import { today } from "@/domain/day";
import { formatMoney, totalOf } from "@/domain/money";
import { answerFor, forecastOf, readyToSpend, type Topic, TOPICS } from "@/domain/planning";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey, Text } from "@/i18n/message";
import { classNames } from "@/lib/classNames";
import { Button } from "@/ui/Button";
import { Narrow } from "@/ui/Layout";
import { Panel } from "@/ui/Panel";
import { TextField } from "@/ui/TextField";
import { TextLink } from "@/ui/TextLink";

import styles from "./AskPage.module.css";

const FOOD: ReadonlySet<string> = new Set(["Eating out", "Groceries"]);

const TOPIC_LINKS: Readonly<Record<Topic, TopicLink>> = { balance: { path: "/accounts/balances", ask: "How much do I have?", link: "See balances" }, bill: { path: "/bills/bulk", ask: "What’s my next bill?", link: "Pay bills" }, card: { path: "/cards/pay", ask: "What do I owe on my card?", link: "Pay card bill" }, food: { path: "/cards/spending", ask: "How much did I spend on food?", link: "See spending" }, goals: { path: "/savings/goals", ask: "How much have I saved?", link: "See goals" }, payday: { path: "/planning/forecast", ask: "What will be left on payday?", link: "See the forecast" }, subscriptions: { path: "/cards/subscriptions", ask: "What do my subscriptions cost?", link: "See subscriptions" } };

interface Exchange {
  readonly question: string;

  readonly topic: Topic | null;
}

interface TopicLink {
  readonly path: string;

  readonly ask: MessageKey;
  readonly link: MessageKey;
}

export function AskPage() {
  const { t } = useTranslation();

  const chatRef = useRef<HTMLDivElement>(null);

  const [question, setQuestion] = useState("");

  const [exchanges, setExchanges] = useState<readonly Exchange[]>([]);

  const add = (exchange: Exchange) => setExchanges([...exchanges, exchange]);

  const ask = (event: SyntheticEvent) => {
    event.preventDefault();
    const typed = question.trim();
    if (!typed) return;
    add({ question: typed, topic: answerFor(typed) });
    setQuestion("");
  };

  useEffect(() => {
    const chat = chatRef.current;
    if (chat) chat.scrollTop = chat.scrollHeight;
  }, [exchanges]);

  return <FeaturePage name="Ask your bank">
    <Narrow>
      <Panel>
        <div ref={chatRef} aria-label={t("Ask your bank")} className={styles.chat} role="log" tabIndex={0}>
          <p className={styles.bubble}>{t("Ask about your money, or choose a question below.")}</p>
          {exchanges.map((exchange, i) => <ExchangeBubbles key={i} exchange={exchange} />)}
        </div>
        <form autoComplete="off" className={styles.form} noValidate onSubmit={ask}>
          <TextField aria-label={t("Your question")} label="" maxLength={120} name="question" onChange={(event) => setQuestion(event.target.value)} placeholder={t("Type a question")} value={question} />
          <Button look="primary" type="submit">{t("Ask")}</Button>
        </form>
        <div className={styles.quick}>{TOPICS.map((topic) => <Button key={topic} onClick={() => add({ question: t(TOPIC_LINKS[topic].ask), topic })} size="small">{t(TOPIC_LINKS[topic].ask)}</Button>)}</div>
        <p className="small muted">{t("This demo matches a few set questions. It isn’t AI, and nothing you type is sent anywhere.")}</p>
      </Panel>
    </Narrow>
  </FeaturePage>;
}

function ExchangeBubbles({ exchange: { question, topic } }: { readonly exchange: Exchange }) {
  const { say, showDay, t } = useTranslation();

  const bank = useBank();

  return <>
    <p className={classNames(styles.bubble, styles.mine)}>{question}</p>
    {topic ? <div className={styles.bubble}>
      <p className="money">{say(answerOf(bank, topic, showDay))}</p>
      <TextLink isSmall to={TOPIC_LINKS[topic].path}>{t(TOPIC_LINKS[topic].link)}</TextLink>
    </div> : <p className={styles.bubble}>{t("I can’t answer that one yet. Try one of the questions below.")}</p>}
  </>;
}

function answerOf(bank: Bank, topic: Topic, showDay: (day: string) => string): Text {
  const { card, cardPayments, goals, subscriptions } = bank;
  switch (topic) {
    case "balance":
      return ["You have LKR {} ready to spend.", formatMoney(readyToSpend(bank))];
    case "bill":
      return nextBill(bank, showDay);
    case "card":
      return card.owed ? ["You owe LKR {}, due {}.", formatMoney(card.owed), showDay(card.due)] : "Your card bill is paid.";
    case "food":
      return ["You spent LKR {} on food with your card lately.", formatMoney(totalOf(cardPayments.filter(({ category }) => FOOD.has(category))))];
    case "goals":
      return ["You’ve set aside LKR {} for goals.", formatMoney(goals.reduce((sum, { saved }) => sum + saved, 0))];
    case "payday":
      return ["About LKR {}, after everything we know about.", formatMoney(forecastOf(bank, today()).left)];
    case "subscriptions":
      return ["Your subscriptions cost LKR {} a month.", formatMoney(totalOf(subscriptions.filter(({ isOn }) => isOn)))];
  }
}

function nextBill({ billers }: Bank, showDay: (day: string) => string): Text {
  const [bill] = billers.filter(({ due }) => due).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return bill ? ["{} is next: LKR {}, due {}.", bill.nick, formatMoney(bill.due), showDay(bill.dueDate)] : "No saved bills are due.";
}
