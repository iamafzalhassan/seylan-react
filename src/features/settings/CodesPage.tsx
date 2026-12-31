import { useState } from "react";

import { useBank, useChangeBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Settings } from "@/domain/bank";
import { toggleToken, updateSettings } from "@/domain/settings";
import { ActionButton } from "@/features/actions/ActionButton";
import { CodeDialog } from "@/features/actions/CodeDialog";
import { ConfirmDialog } from "@/features/actions/ConfirmDialog";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { Narrow, StackUp } from "@/ui/Layout";
import { ToggleRow } from "@/ui/ListRow";
import { Panel, PanelHead } from "@/ui/Panel";
import { Pick, PickList } from "@/ui/PickList";
import { useToast } from "@/ui/ToastProvider";

const WAYS: readonly CodeWay[] = [{ name: "SMS", id: "sms" }, { name: "Email", id: "email" }, { name: "Soft token", id: "token" }];

interface CodeWay {
  readonly name: MessageKey;

  readonly id: Settings["codeBy"];
}

export function CodesPage() {
  const { t } = useTranslation();

  const [wanted, setWanted] = useState<Partial<Settings> | null>(null);

  const { settings } = useBank();
  const toast = useToast();

  const close = () => setWanted(null);
  const finish = () => {
    close();
    toast(t("Settings saved"));
  };

  const { isPending, mutate } = useChangeBank(finish);

  const details: Readonly<Record<Settings["codeBy"], string>> = { email: "afzal@example.com", sms: t("Mobile ending {}", "123"), token: t(settings.hasToken ? "Ready on your phone" : "Set it up first") };

  const fail = () => {
    close();
    toast(t("Something went wrong"));
  };

  return <FeaturePage name="Codes and sign-in">
    <Narrow>
      <StackUp>
        <Panel>
          <h2>{t("Where to get one-time codes")}</h2>
          <p className="muted small">{t("You need a code to send money or change security settings.")}</p>
          <div aria-label={t("Where to send one-time codes")} role="radiogroup"><PickList>{WAYS.map(({ id, name }) => <Pick key={id} checked={settings.codeBy === id} detail={details[id]} disabled={id === "token" && !settings.hasToken} name="codeBy" onChange={() => setWanted({ codeBy: id })} title={t(name)} />)}</PickList></div>
        </Panel>
        <TokenPanel />
        <Panel><ToggleRow detail={t("Ask for your password, security question and a one-time code every time.")} isOn={settings.isThreeFactor} onChange={(isThreeFactor) => setWanted({ isThreeFactor })} title={t("Three-factor sign-in")} /></Panel>
      </StackUp>
    </Narrow>
    {wanted && <CodeDialog codeBy={settings.codeBy} isBusy={isPending} onClose={close} onPass={() => mutate((bank) => updateSettings(bank, wanted), { onError: fail })} />}
  </FeaturePage>;
}

function TokenPanel() {
  const { t } = useTranslation();

  const { settings: { hasToken } } = useBank();

  return <Panel><PanelHead detail={t("Get codes in the mobile app, even without a signal.")} title={t("Soft token")}>{hasToken ? <TurnOffButton /> : <ActionButton change={toggleToken} look="primary" message="Soft token is ready" needsCode>{t("Set up")}</ActionButton>}</PanelHead></Panel>;
}

function TurnOffButton() {
  const { t } = useTranslation();

  const [step, setStep] = useState<"code" | "idle" | "question">("idle");

  const { settings } = useBank();
  const toast = useToast();

  const { isPending, mutate } = useChangeBank(() => toast(t("Soft token is off")));

  const close = () => setStep("idle");
  const fail = () => {
    close();
    toast(t("Something went wrong"));
  };

  return <>
    <Button look="danger" onClick={() => setStep("question")}>{t("Turn off")}</Button>
    {step === "question" && <ConfirmDialog action="Turn off" onClose={close} onPass={() => setStep("code")} text="Codes will come by SMS instead." title="Turn off soft token?" />}
    {step === "code" && <CodeDialog codeBy={settings.codeBy} isBusy={isPending} onClose={close} onPass={() => mutate(toggleToken, { onError: fail })} />}
  </>;
}
