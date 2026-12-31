import { type SyntheticEvent, useRef, useState } from "react";

import { useBank, useChangeBank } from "@/api/queries";
import { PATHS } from "@/app/menu";
import { type Bank, findAccount } from "@/domain/bank";
import { today } from "@/domain/day";
import { toNumber } from "@/domain/money";
import { lastRef } from "@/domain/refs";
import { CodeDialog } from "@/features/actions/CodeDialog";
import { FieldGrid } from "@/features/form/FieldGrid";
import { type FormValues, type Row, rowsOf, textOf } from "@/features/form/fields";
import { RowFacts } from "@/features/form/RowFacts";
import { type FieldsOptions, type FieldsState, useFields } from "@/features/form/useFields";
import { ReceiptButton } from "@/features/receipt/ReceiptButton";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { Text } from "@/i18n/message";
import { focusStep } from "@/lib/focusStep";
import { Button } from "@/ui/Button";
import { ButtonLink } from "@/ui/ButtonLink";
import { DoneMark } from "@/ui/DoneMark";
import { FormActions } from "@/ui/FormActions";
import { Intro } from "@/ui/Intro";
import { Narrow, Split, StackUp } from "@/ui/Layout";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";
import { Slip } from "@/ui/Slip";
import { Steps } from "@/ui/Steps";
import { useToast } from "@/ui/ToastProvider";

const STEPS = ["details", "review", "done"] as const;

type Stage = { readonly step: "details" | "review" } | { readonly step: "done"; readonly after: Bank; readonly before: Bank };

export interface FlowSlip {
  readonly amount: number;

  readonly account: string;

  readonly rows: readonly Row[];

  readonly title: Text;
}

interface FlowExtra<Values extends FormValues> {
  readonly isBusy?: boolean;

  readonly name: Text;
  readonly run: (values: Values) => void;
}

interface FlowResult {
  readonly text: Text;
  readonly title: Text;
}

interface FlowProps<Values extends FormValues> extends FieldsOptions<Values> {
  readonly hasReview?: boolean;
  readonly needsCode?: boolean;

  readonly prefix?: string;

  readonly again?: Text;
  readonly change: (bank: Bank, values: Values, day: string) => Bank;
  readonly extra?: FlowExtra<Values>;
  readonly getAction: (values: Values) => Text;
  readonly getPayee?: (bank: Bank, values: Values) => string;
  readonly getResult: (bank: Bank, values: Values) => FlowResult;
  readonly getRows?: (bank: Bank, values: Values) => readonly Row[];
  readonly getSlip?: (bank: Bank, values: Values) => FlowSlip;
  readonly intro?: Text;
  readonly onRestart?: () => void;
  readonly warning?: ((values: Values) => Text) | Text;
}

interface FlowStepProps<Values extends FormValues> {
  readonly flow: FlowProps<Values>;
  readonly form: FieldsState<Values>;
}

interface DetailsProps<Values extends FormValues> extends FlowStepProps<Values> {
  readonly isBusy: boolean;

  readonly onSubmit: () => void;
}

interface ReviewProps<Values extends FormValues> extends FlowStepProps<Values> {
  readonly isBusy: boolean;

  readonly onConfirm: () => void;
  readonly onEdit: () => void;
  readonly rows: readonly Row[];
}

interface DoneProps<Values extends FormValues> extends FlowStepProps<Values> {
  readonly after: Bank;
  readonly before: Bank;
  readonly onRestart: () => void;
  readonly rows: readonly Row[];
}

export function Flow<Values extends FormValues>(flow: FlowProps<Values>) {
  const { hasReview = true, needsCode = false, change, getSlip, intro, onRestart } = flow;

  const { say, t } = useTranslation();

  const [isAsking, setIsAsking] = useState(false);

  const [stage, setStage] = useState<Stage>({ step: "details" });

  const bank = useBank();
  const form = useFields(flow);
  const toast = useToast();
  const { isPending, mutate } = useChangeBank();

  const isDone = stage.step === "done";

  const rowsFor = (current: Bank) => [...rowsOf(flow.getFields(current, form.values).filter((field) => field !== false), form.values), ...flow.getRows?.(current, form.values) ?? []];

  const slip = isDone ? null : getSlip?.(bank, form.values);

  const save = () => mutate((current, day) => change(current, form.values, day), { onError: fail, onSuccess: (after) => finish(after) });

  const fail = () => {
    setIsAsking(false);
    toast(t("Something went wrong"));
  };

  const finish = (after: Bank) => {
    setIsAsking(false);
    setStage({ step: "done", after, before: bank });
  };

  const confirm = () => {
    if (needsCode) return setIsAsking(true);
    save();
  };

  const restart = () => {
    form.reset();
    setStage({ step: "details" });
    window.scrollTo(0, 0);
    onRestart?.();
  };

  const panel = <Panel>
    {hasReview && <Steps current={STEPS.indexOf(stage.step)} names={[t("Details"), t("Review"), t("Done")]} />}
    {stage.step === "details" && <DetailsStep flow={flow} form={form} isBusy={isPending} onSubmit={hasReview ? () => setStage({ step: "review" }) : confirm} />}
    {stage.step === "review" && <ReviewStep flow={flow} form={form} isBusy={isPending && !isAsking} onConfirm={confirm} onEdit={() => setStage({ step: "details" })} rows={rowsFor(bank)} />}
    {isDone && <DoneStep after={stage.after} before={stage.before} flow={flow} form={form} onRestart={restart} rows={rowsFor(stage.before)} />}
  </Panel>;

  return <StackUp>
    {intro && <Intro>{say(intro)}</Intro>}
    {slip ? <Split>
      {panel}
      <FlowSummary slip={slip} />
    </Split> : <Narrow>{panel}</Narrow>}
    {isAsking && <CodeDialog codeBy={bank.settings.codeBy} isBusy={isPending} onClose={() => setIsAsking(false)} onPass={save} />}
  </StackUp>;
}

function DetailsStep<Values extends FormValues>({ isBusy, flow: { hasReview = true, extra, getAction }, form, onSubmit }: DetailsProps<Values>) {
  const { say, t } = useTranslation();

  const formRef = useRef<HTMLFormElement>(null);

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    if (formRef.current && form.validate(formRef.current)) onSubmit();
  };

  return <form ref={formRef} autoComplete="off" inert={isBusy || (extra?.isBusy ?? false)} noValidate onSubmit={submit}>
    <FieldGrid form={form} />
    <FormActions>
      <Button isBusy={isBusy} look="primary" type="submit">{hasReview ? t("Review") : say(getAction(form.values))}</Button>
      {extra && <Button isBusy={extra.isBusy ?? false} onClick={() => extra.run(form.values)}>{say(extra.name)}</Button>}
    </FormActions>
  </form>;
}

function ReviewStep<Values extends FormValues>({ isBusy, flow: { getAction, warning }, form, onConfirm, onEdit, rows }: ReviewProps<Values>) {
  const { say, t } = useTranslation();

  return <div className="stack" inert={isBusy}>
    <h2 ref={focusStep} tabIndex={-1}>{t("Check the details")}</h2>
    <RowFacts rows={rows} />
    {warning && <Note isWarning>{say(typeof warning === "function" ? warning(form.values) : warning)}</Note>}
    <FormActions>
      <Button isBusy={isBusy} look="primary" onClick={onConfirm}>{say(getAction(form.values))}</Button>
      <Button onClick={onEdit}>{t("Edit details")}</Button>
    </FormActions>
  </div>;
}

function DoneStep<Values extends FormValues>({ after, before, flow: { prefix, again = "Start another", getPayee, getResult }, form: { values }, onRestart, rows }: DoneProps<Values>) {
  const { say, t } = useTranslation();

  const reference = prefix && lastRef(after, prefix);

  const payee = getPayee?.(before, values);

  const { text, title } = getResult(after, values);

  return <div className="stack">
    <DoneMark headingRef={focusStep} text={say(text)} title={say(title)} />
    <RowFacts reference={reference} rows={rows} />
    <FormActions>
      <Button look="primary" onClick={onRestart}>{say(again)}</Button>
      {payee && reference && <ReceiptButton receipt={{ amount: toNumber(textOf(values, "amount")), date: today(), ref: reference, rows: [{ name: "Paid to", value: payee }, ...rows.filter(({ isShort, value }) => !isShort && value !== payee)], status: "Paid" }}>{t("View receipt")}</ReceiptButton>}
      <ButtonLink to={PATHS.home}>{t("Go to home")}</ButtonLink>
    </FormActions>
  </div>;
}

function FlowSummary({ slip: { amount, account, rows, title } }: { readonly slip: FlowSlip }) {
  const { say, t } = useTranslation();

  const mesh = findAccount(useBank(), account)?.mesh ?? "ember";

  return <Slip amount={amount} label={t("Summary")} mesh={mesh} title={say(title)}><RowFacts rows={rows} /></Slip>;
}
