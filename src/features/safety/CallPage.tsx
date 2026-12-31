import { useBank, useChangeNow } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { updateSafety } from "@/domain/settings";
import { ActionButton } from "@/features/actions/ActionButton";
import { useTranslation } from "@/i18n/LanguageProvider";
import { BigState } from "@/ui/BigState";
import { Icon } from "@/ui/Icon";
import { Narrow, StackUp } from "@/ui/Layout";
import { ToggleRow } from "@/ui/ListRow";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";

export function CallPage() {
  const { t } = useTranslation();

  const { safety: { isCalling } } = useBank();
  const changeNow = useChangeNow();

  return <FeaturePage name="Is this call real?">
    <Narrow>
      <StackUp>
        <Panel><BigState mark={<Icon name="phone" size={30} />} text={isCalling ? t("It’s about your new card. We still won’t ask for a password, PIN or code.") : t("If someone on the phone says they’re from the bank, hang up.")} title={isCalling ? t("Yes, we’re calling you now") : t("We’re not calling you right now")} tone={isCalling ? "good" : "bad"}><ActionButton change={(bank) => bank} look="primary" message="Checked just now">{t("Check again")}</ActionButton></BigState></Panel>
        <Panel><ToggleRow detail={t("Only for this demo, to show the other answer.")} isOn={isCalling} onChange={(isOn) => changeNow((bank) => updateSafety(bank, { isCalling: isOn }))} title={t("Pretend the bank is calling")} /></Panel>
        <Note>{t("A real bank call never asks you to share a code, install an app or move your money.")}</Note>
      </StackUp>
    </Narrow>
  </FeaturePage>;
}
