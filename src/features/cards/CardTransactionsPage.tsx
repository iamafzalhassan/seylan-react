import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { totalOf } from "@/domain/money";
import { useTranslation } from "@/i18n/LanguageProvider";
import { ButtonLink } from "@/ui/ButtonLink";
import { StackUp } from "@/ui/Layout";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";
import { Stat, Stats } from "@/ui/Stats";

import { CardPayments } from "./CardPayments";

const SECTIONS = { open: "Not billed yet", billed: "Last bill" } as const;

export function CardTransactionsPage() {
  const { t } = useTranslation();

  const [section, setSection] = useState<keyof typeof SECTIONS>("open");

  const { cardPayments } = useBank();

  const payments = cardPayments.filter(({ isBilled }) => isBilled === (section === "billed"));

  return <FeaturePage actions={<ButtonLink to="/cards/statement">{t("Request a statement")}</ButtonLink>} name="Card transactions">
    <StackUp>
      <SectionSwitch label="Card transactions" names={SECTIONS} onChange={setSection} value={section} />
      <Panel>
        <Stats><Stat name={t(section === "open" ? "Total not billed yet" : "Total on last bill")}><Money amount={totalOf(payments)} /></Stat></Stats>
        <CardPayments payments={payments} />
      </Panel>
    </StackUp>
  </FeaturePage>;
}
