import { type ReactNode, useRef, useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Mesh as MeshName } from "@/domain/bank";
import { today } from "@/domain/day";
import { bestMonth, moneyByMonth, rankTotals, shareOfTotal } from "@/domain/insights";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey, Text } from "@/i18n/message";
import { classNames } from "@/lib/classNames";
import { Button } from "@/ui/Button";
import { Mesh } from "@/ui/Mesh";
import { Money } from "@/ui/Money";

import styles from "./YearPage.module.css";

interface StoryCard {
  readonly big: ReactNode;
  readonly mesh: MeshName;
  readonly text: Text;
  readonly title: MessageKey;
}

export function YearPage() {
  const { say, t } = useTranslation();

  const nextRef = useRef<HTMLButtonElement>(null);

  const [at, setAt] = useState(0);

  const cards = useStory();

  const card = cards[at];
  const isLast = at === cards.length - 1;

  const turn = (step: number) => {
    const next = (at + step) % cards.length;
    setAt(next);
    if (!next) nextRef.current?.focus();
  };

  if (!card) return null;

  return <FeaturePage name="Year in review">
    <Mesh className={styles.story} mesh={card.mesh}>
      <div aria-label={t("Card {} of {}", at + 1, cards.length)} className={styles.dots} role="img">{cards.map(({ title }, i) => <i key={title} className={classNames(i <= at && styles.on)} />)}</div>
      <div aria-live="polite" className={styles.text}>
        <p>{t(card.title)}</p>
        <h2>{card.big}</h2>
        <p>{say(card.text)}</p>
      </div>
      <div className={styles.actions}>
        <Button disabled={!at} onClick={() => turn(-1)}>{t("Back")}</Button>
        <Button ref={nextRef} onClick={() => turn(1)}>{t(isLast ? "See it again" : "Next")}</Button>
      </div>
    </Mesh>
  </FeaturePage>;
}

function useStory(): readonly StoryCard[] {
  const { showMonth, t, tName } = useTranslation();

  const bank = useBank();

  const months = moneyByMonth(bank, today());
  const saved = bank.goals.reduce((sum, goal) => sum + goal.saved, 0);

  const received = months.reduce((sum, month) => sum + month.received, 0);
  const kept = received - months.reduce((sum, month) => sum + month.spent, 0);

  const [topKind] = rankTotals(bank.cardPayments.map(({ amount, category }) => ({ amount, name: category })));
  const [topPerson] = rankTotals(bank.transfers.filter(({ kind, status }) => kind !== "own" && status === "Sent").map(({ amount, to }) => ({ amount, name: to })));

  const intro: StoryCard = { big: t("{} months", months.length), mesh: "ember", text: "The big moments, one card at a time.", title: "Your year in money" };
  const cameIn: StoryCard = { big: <Money amount={received} />, mesh: "dusk", text: "Mostly your salary, plus a little interest.", title: "Money that came in" };
  const youKept: StoryCard = { big: <Money amount={kept} />, mesh: "rose", text: ["That’s {}% of everything that came in.", shareOfTotal(kept, received)], title: "What you kept" };
  const best: StoryCard = { big: showMonth(bestMonth(months)), mesh: "ink", text: "You kept more in this month than in any other.", title: "Your best month" };
  const cardSpending: StoryCard = { big: tName(topKind?.name ?? "Nothing yet"), mesh: "ember", text: "It was your biggest kind of spending lately.", title: "Most of your card went on" };
  const person: StoryCard = { big: topPerson?.name ?? t("No one yet"), mesh: "dusk", text: "Your most paid person lately.", title: "You sent the most to" };
  const goals: StoryCard = { big: <Money amount={saved} />, mesh: "rose", text: "Keep going. Small amounts add up.", title: "Set aside for goals" };

  return [intro, cameIn, youKept, best, cardSpending, person, goals];
}
