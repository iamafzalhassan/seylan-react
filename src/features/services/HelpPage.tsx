import { FeaturePage } from "@/app/FeaturePage";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { buttonClass } from "@/ui/Button";
import { ButtonLink } from "@/ui/ButtonLink";
import { Icon } from "@/ui/Icon";
import { Split } from "@/ui/Layout";
import { List, ListRow } from "@/ui/ListRow";
import { Panel } from "@/ui/Panel";

import styles from "./HelpPage.module.css";

const QUESTIONS: readonly Question[] = [{ answer: "Go to Transfers, then Send money. Choose Instant to use CEFTS, or Not urgent to use SLIPS.", question: "How do I send money to another bank?" }, { answer: "Transfers can’t be reversed. Call us straight away. Getting the money back depends on the other person agreeing.", question: "What if I send money to the wrong account?" }, { answer: "Go to Cards, then Lost or stolen card. If you might find it, freeze it instead.", question: "I’ve lost my card. What now?" }, { answer: "Yes. Go to QR and cash, then Cash without a card, to get a one-time code for the cash machine.", question: "Can I get cash without my card?" }, { answer: "Go to Bills and government, then Government payments, and search for “fine”.", question: "How do I pay a traffic fine?" }, { answer: "Poya days are bank holidays, so payments that need bank processing may wait for the next working day. Check the bank calendar.", question: "Will my payment go out on a Poya day?" }, { answer: "Visit your branch with your NIC. Codes go to this number, so it can’t be changed online.", question: "How do I change my mobile number?" }];

interface Question {
  readonly answer: MessageKey;
  readonly question: MessageKey;
}

export function HelpPage() {
  const { t } = useTranslation();

  return <FeaturePage name="Help">
    <Split>
      <Panel className={styles.questions}>
        <h2>{t("Common questions")}</h2>
        {QUESTIONS.map(({ answer, question }) => <details key={question}>
          <summary>
            {t(question)}
            <Icon name="chevron" size={18} />
          </summary>
          <p>{t(answer)}</p>
        </details>)}
      </Panel>
      <Panel>
        <h2>{t("Talk to us")}</h2>
        <List>
          <ListRow detail="011 2 00 88 88" end={<a className={buttonClass("secondary", "small")} href="tel:+94112008888">{t("Call")}</a>} title={t("Call centre")} />
          <ListRow detail="info@seylan.lk" end={<a className={buttonClass("secondary", "small")} href="mailto:info@seylan.lk">{t("Email")}</a>} title={t("Email")} />
          <ListRow detail={t("Seylan Towers, 90 Galle Road, Colombo 3")} title={t("Head office")} />
        </List>
        <ButtonLink size="wide" to="/services/messages">{t("Send a message")}</ButtonLink>
      </Panel>
    </Split>
  </FeaturePage>;
}
