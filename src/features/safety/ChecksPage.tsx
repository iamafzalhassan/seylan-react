import { useBank, useChangeNow } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank } from "@/domain/bank";
import { formatMoney } from "@/domain/money";
import { updateSafety } from "@/domain/settings";
import { useTranslation } from "@/i18n/LanguageProvider";
import { ButtonLink } from "@/ui/ButtonLink";
import { Fact, Facts } from "@/ui/Facts";
import { Split } from "@/ui/Layout";
import { ToggleRow } from "@/ui/ListRow";
import { Panel } from "@/ui/Panel";
import { SelectField } from "@/ui/SelectField";
import { useToast } from "@/ui/ToastProvider";

import { CHECK_AMOUNTS } from "./amounts";

export function ChecksPage() {
  const { t } = useTranslation();

  const { safety } = useBank();
  const changeNow = useChangeNow();
  const toast = useToast();

  const change = (changes: Partial<Bank["safety"]>) => {
    changeNow((bank) => updateSafety(bank, changes));
    toast(t("Settings saved"));
  };

  return <FeaturePage name="Payment checks">
    <Split>
      <Panel>
        <ToggleRow detail={t("Asks a few questions before a large first payment to someone.")} isOn={safety.checksScams} onChange={(checksScams) => change({ checksScams })} title={t("Scam check")} />
        <SelectField label={t("Check first payments from")} onChange={(event) => change({ scamFrom: Number(event.target.value) })} options={CHECK_AMOUNTS.map((amount) => ({ label: `LKR ${formatMoney(amount)}`, value: String(amount) }))} value={String(safety.scamFrom)} />
        <ToggleRow detail={t("Compares the name you type with the name on the account.")} isOn={safety.checksNames} onChange={(checksNames) => change({ checksNames })} title={t("Name check")} />
      </Panel>
      <Panel>
        <h2>{t("Try the name check")}</h2>
        <p className="muted">{t("Send money to someone new. In this demo, the last digit of the account number decides the answer.")}</p>
        <Facts>
          <Fact name={t("Ends in {}", 9)}>{t("Doesn’t match")}</Fact>
          <Fact name={t("Ends in {}", 8)}>{t("Nearly matches")}</Fact>
          <Fact name={t("Any other")}>{t("Matches")}</Fact>
        </Facts>
        <ButtonLink size="wide" to="/transfers/send">{t("Send money")}</ButtonLink>
      </Panel>
    </Split>
  </FeaturePage>;
}
