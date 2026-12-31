import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Loan } from "@/domain/bank";
import { shareOfTotal } from "@/domain/insights";
import { useTranslation } from "@/i18n/LanguageProvider";
import { BigAmount } from "@/ui/BigAmount";
import { ButtonLink } from "@/ui/ButtonLink";
import { Fact, Facts } from "@/ui/Facts";
import { Halves, StackUp } from "@/ui/Layout";
import { Meter } from "@/ui/Meter";
import { Money } from "@/ui/Money";
import { Panel, PanelHead } from "@/ui/Panel";
import { Stat, Stats } from "@/ui/Stats";

export function LoansPage() {
  const { t } = useTranslation();

  const { loans } = useBank();

  return <FeaturePage actions={<ButtonLink look="primary" to="/loans/calculator">{t("Loan calculator")}</ButtonLink>} name="Your loans">
    <StackUp>
      <Stats isRaised><Stat name={t("Left to pay in total")}><Money amount={loans.reduce((sum, { left }) => sum + left, 0)} /></Stat></Stats>
      <Halves>{loans.map((loan) => <LoanPanel key={loan.id} loan={loan} />)}</Halves>
    </StackUp>
  </FeaturePage>;
}

function LoanPanel({ loan: { detail, due, isGold, left, name, number, rate, total } }: { readonly loan: Loan }) {
  const { showDay, t, tName } = useTranslation();

  const percent = shareOfTotal(total - left, total);

  return <Panel>
    <PanelHead detail={`${tName(detail)}, ${number}`} title={tName(name)} />
    <BigAmount amount={left} isSmall name={t("Left to pay")} nameLook="small" />
    <Meter label={t("{}% paid", percent)} percent={percent} />
    <p className="small muted">{t("{}% paid of", percent)} <Money amount={total} /></p>
    <Facts>
      <Fact name={t(isGold ? "Redeem by" : "Next payment")}>{showDay(due)}</Fact>
      <Fact name={t("Interest")}>{t("{}% a year", rate)}</Fact>
    </Facts>
  </Panel>;
}
