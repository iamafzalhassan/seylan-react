import { useBank, useChangeNow } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Settings } from "@/domain/bank";
import { updateSettings } from "@/domain/settings";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { Narrow } from "@/ui/Layout";
import { List, ToggleRow } from "@/ui/ListRow";
import { Panel } from "@/ui/Panel";
import { useToast } from "@/ui/ToastProvider";

const ALERTS: readonly Alert[] = [{ detail: "When someone pays you.", name: "Money in", id: "credit" }, { detail: "When money leaves your account.", name: "Money out", id: "debit" }, { detail: "Three days before a saved bill is due.", name: "Bills due", id: "due" }, { detail: "When your account is opened on a new device.", name: "New sign-ins", id: "login" }, { detail: "Occasional news about cards and accounts.", name: "Offers", id: "offers" }];

interface Alert {
  readonly detail: MessageKey;
  readonly name: MessageKey;

  readonly id: keyof Settings["alerts"];
}

export function AlertsPage() {
  const { t } = useTranslation();

  const { settings: { alerts } } = useBank();
  const changeNow = useChangeNow();
  const toast = useToast();

  const change = (id: Alert["id"], isOn: boolean) => {
    changeNow((bank) => updateSettings(bank, { alerts: { ...bank.settings.alerts, [id]: isOn } }));
    toast(t("Alerts saved"));
  };

  return <FeaturePage name="Alerts"><Narrow><Panel><List>{ALERTS.map(({ detail, id, name }) => <ToggleRow key={id} detail={t(detail)} isOn={alerts[id]} onChange={(isOn) => change(id, isOn)} title={t(name)} />)}</List></Panel></Narrow></FeaturePage>;
}
