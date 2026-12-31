import { useState } from "react";

import { useBank, useChangeBank, useConfirmCheck } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank } from "@/domain/bank";
import { formatMoney, initialsOf } from "@/domain/money";
import { updateSafety } from "@/domain/settings";
import { CodeDialog } from "@/features/actions/CodeDialog";
import { TrustedDialog } from "@/features/actions/TrustedDialog";
import { Flow } from "@/features/flow/Flow";
import type { Field, FieldList, NameOf } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { BigState } from "@/ui/BigState";
import { Button } from "@/ui/Button";
import { Narrow } from "@/ui/Layout";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";
import { useToast } from "@/ui/ToastProvider";

import { CHECK_AMOUNTS } from "./amounts";

const FROM: Field<NameOf<Values>> = { hasBlank: false, kind: "select", label: "Ask them for transfers from", name: "from", options: CHECK_AMOUNTS.map((amount) => ({ label: `LKR ${formatMoney(amount)}`, value: String(amount) })) };

const INITIAL = { from: "50000", name: "" };

type Trusted = NonNullable<Bank["safety"]["trusted"]>;

type Values = typeof INITIAL;

interface TrustedPanelProps {
  readonly onRemove: () => void;
  readonly trusted: Trusted;
}

export function TrustedPage() {
  const { trusted } = useBank().safety;

  const [isOpen, setIsOpen] = useState(trusted !== null);

  return <FeaturePage name="Trusted person">{trusted && isOpen ? <TrustedPanel onRemove={() => setIsOpen(false)} trusted={trusted} /> : <Flow again="See trusted person" change={(bank, { from, name }) => updateSafety(bank, { trusted: { from: Number(from), name } })} getAction={() => "Add trusted person"} getFields={getFields} getResult={() => ({ text: "They’ll be asked before a large transfer goes out.", title: "Trusted person added" })} hasReview={false} initial={INITIAL} intro="Choose someone to approve your large transfers. They can say yes or no, but they can’t see your balance or move your money." needsCode onRestart={() => setIsOpen(true)} />}</FeaturePage>;
}

const getFields = ({ people }: Bank): FieldList<NameOf<Values>> => [{ items: people.map(({ name }) => ({ detail: null, id: name, name })), kind: "picks", label: "Who do you trust?", name: "name" }, FROM];

function TrustedPanel({ onRemove, trusted: { from, name } }: TrustedPanelProps) {
  const { t } = useTranslation();

  const [step, setStep] = useState<"code" | "idle" | "trusted">("idle");

  const { settings } = useBank();
  const confirmCheck = useConfirmCheck();
  const toast = useToast();

  const close = () => setStep("idle");
  const finish = () => {
    onRemove();
    toast(t("Trusted person removed"));
  };

  const { isPending, mutate } = useChangeBank(finish);

  const refuse = () => {
    close();
    toast(t("Your trusted person said no"));
  };
  const remove = () => mutate((bank) => updateSafety(bank, { trusted: null }), { onError: fail });
  const fail = () => {
    close();
    toast(t("Something went wrong"));
  };

  return <Narrow>
    <Panel>
      <BigState mark={initialsOf(name)} text={t("Approves your transfers from LKR {}", formatMoney(from))} title={name} tone="person"><Button look="danger" onClick={() => setStep("code")}>{t("Remove")}</Button></BigState>
      <Note>{t("They have to approve being removed. That stops a thief from switching this off.")}</Note>
      {step === "code" && <CodeDialog codeBy={settings.codeBy} isBusy={confirmCheck.isPending} onClose={close} onPass={() => confirmCheck.mutate(undefined, { onSettled: () => setStep("trusted") })} />}
      {step === "trusted" && <TrustedDialog isBusy={isPending} onPass={remove} onRefuse={refuse} text={t("Stop being the trusted person")} trustedName={name} />}
    </Panel>
  </Narrow>;
}
