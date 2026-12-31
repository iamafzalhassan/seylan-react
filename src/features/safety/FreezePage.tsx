import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { freeze, unfreeze } from "@/domain/settings";
import { ActionButton } from "@/features/actions/ActionButton";
import { useTranslation } from "@/i18n/LanguageProvider";
import { BigState } from "@/ui/BigState";
import { Icon } from "@/ui/Icon";
import { Halves, Narrow } from "@/ui/Layout";
import { Panel } from "@/ui/Panel";
import { Ticks } from "@/ui/Ticks";

import styles from "./FreezePage.module.css";

export function FreezePage() {
  const { t } = useTranslation();

  return <FeaturePage name="Freeze everything">
    <Narrow>
      <Panel>
        <FreezeState />
        <div className={styles.lists}>
          <Halves>
            <div className="stack">
              <h3>{t("What stops")}</h3>
              <Ticks icon="close" items={[t("Transfers and standing orders"), t("Bills, reloads and QR payments"), t("Your card and virtual cards")]} />
            </div>
            <div className="stack">
              <h3>{t("What still works")}</h3>
              <Ticks items={[t("Money coming in"), t("Seeing your balances"), t("Messages and help")]} />
            </div>
          </Halves>
        </div>
      </Panel>
    </Narrow>
  </FeaturePage>;
}

function FreezeState() {
  const { t } = useTranslation();

  const { safety: { isFrozen } } = useBank();

  if (isFrozen) return <BigState mark={<Icon name="lock" size={30} />} text={t("Nothing can leave your accounts or cards until you unfreeze.")} title={t("Everything is frozen")} tone="bad"><ActionButton key="unfreeze" change={unfreeze} message="Your money is moving as normal" needsCode>{t("Unfreeze")}</ActionButton></BigState>;

  return <BigState mark={<Icon name="shield" size={30} />} text={t("Lost your phone or seen something odd? Stop everything with one button.")} title={t("Your money is moving as normal")}><ActionButton key="freeze" change={freeze} look="primary" message="Everything is frozen" question={{ action: "Freeze now", text: "All payments and cards stop straight away. You can undo this with a one-time code.", title: "Freeze everything?" }}>{t("Freeze everything")}</ActionButton></BigState>;
}
