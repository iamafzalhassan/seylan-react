import { useRef, useState } from "react";

import { getRouteApi } from "@tanstack/react-router";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Transfer } from "@/domain/bank";
import { today } from "@/domain/day";
import { createDraft } from "@/domain/draft";
import { checkTransfer } from "@/domain/transfer";
import { useFields } from "@/features/form/useFields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Panel } from "@/ui/Panel";
import { Steps } from "@/ui/Steps";

import { DetailsStep } from "./DetailsStep";
import { DoneStep } from "./DoneStep";
import { DraftContext, type DraftValues } from "./DraftContext";
import { ReviewStep } from "./ReviewStep";
import { TransferSlip } from "./TransferSlip";

import styles from "./SendMoneyPage.module.css";

const DETAILS: Stage = { step: "details" };
const REVIEW: Stage = { step: "review" };

const STEPS = ["details", "review", "done"] as const;

const route = getRouteApi("/bank/transfers/send");

type Stage = { readonly step: "details" } | { readonly step: "done"; readonly transfer: Transfer } | { readonly step: "review" };

export function SendMoneyPage() {
  const { to } = route.useSearch();
  const { t } = useTranslation();

  const panelRef = useRef<HTMLDivElement>(null);

  const [stage, setStage] = useState<Stage>(DETAILS);

  const bank = useBank();
  const form = useFields<DraftValues>({ check: (current, draft) => checkTransfer(current, draft, today()), derive: dropSameAccount, getFields: () => [], initial: createDraft(bank.people.some(({ id }) => id === to) ? to : "") });

  const isDone = stage.step === "done";

  const show = (next: Stage) => {
    setStage(next);
    window.scrollTo(0, 0);
  };

  const restart = () => {
    form.reset(createDraft());
    show(DETAILS);
  };

  const review = () => {
    if (panelRef.current && form.validate(panelRef.current)) show(REVIEW);
  };

  return <DraftContext value={form}>
    <FeaturePage name="Send money">
      <div ref={panelRef} className={isDone ? undefined : styles.layout}>
        <Panel className={isDone ? styles.finished : undefined}>
          <Steps current={STEPS.indexOf(stage.step)} names={[t("Details"), t("Review"), t("Done")]} />
          {stage.step === "details" && <DetailsStep onClear={restart} onReview={review} />}
          {stage.step === "review" && <ReviewStep onEdit={() => show(DETAILS)} onSent={(transfer) => show({ step: "done", transfer })} />}
          {isDone && <DoneStep onRestart={restart} transfer={stage.transfer} />}
        </Panel>
        {!isDone && <TransferSlip />}
      </div>
    </FeaturePage>
  </DraftContext>;
}

const dropSameAccount = (name: string, draft: DraftValues): DraftValues => name === "from" && draft.own === draft.from ? { ...draft, own: "" } : draft;
