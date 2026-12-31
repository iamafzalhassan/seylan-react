import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Settings } from "@/domain/bank";
import { removeDevice } from "@/domain/settings";
import { ActionButton } from "@/features/actions/ActionButton";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Chip } from "@/ui/Chip";
import { Narrow } from "@/ui/Layout";
import { List, ListRow } from "@/ui/ListRow";
import { Panel } from "@/ui/Panel";

type Device = Settings["devices"][number];

export function DevicesPage() {
  const { t } = useTranslation();

  const { settings } = useBank();

  return <FeaturePage name="Devices">
    <Narrow>
      <Panel>
        <p className="muted">{t("These devices have signed in to your account. Remove any you don’t recognise, then change your password.")}</p>
        <List>{settings.devices.map((device) => <DeviceRow key={device.id} device={device} />)}</List>
      </Panel>
    </Narrow>
  </FeaturePage>;
}

function DeviceRow({ device: { id, isCurrent, name, place, when } }: { readonly device: Device }) {
  const { t, tName } = useTranslation();

  const end = isCurrent ? <Chip>{t("This device")}</Chip> : <ActionButton change={(bank) => removeDevice(bank, id)} look="danger" message="Device removed" question={{ action: "Remove", text: "It will be signed out straight away.", title: "Remove this device?" }} size="small">{t("Remove")}</ActionButton>;

  return <ListRow detail={`${tName(place)}, ${tName(when).toLowerCase()}`} end={end} title={tName(name)} />;
}
