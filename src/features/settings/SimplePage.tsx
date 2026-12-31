import { FeaturePage } from "@/app/FeaturePage";
import { usePreferences } from "@/app/PreferencesProvider";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Narrow } from "@/ui/Layout";
import { ToggleRow } from "@/ui/ListRow";
import { Panel } from "@/ui/Panel";
import { Ticks } from "@/ui/Ticks";

export function SimplePage() {
  const { t } = useTranslation();
  const { isSimple, toggleSimple } = usePreferences();

  return <FeaturePage name="Simple view">
    <Narrow>
      <Panel>
        <ToggleRow detail={t("Bigger text and only the main buttons. Good for anyone who finds the full site busy.")} isOn={isSimple} onChange={toggleSimple} title={t("Simple view")} />
        <h2 className="minor">{t("What changes")}</h2>
        <Ticks items={[t("Everything is larger and easier to read."), t("The menu shows only the things people use most."), t("The home page shows your money and your latest payments.")]} />
      </Panel>
    </Narrow>
  </FeaturePage>;
}
