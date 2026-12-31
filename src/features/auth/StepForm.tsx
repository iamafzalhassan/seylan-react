import { type ReactNode, type SyntheticEvent, useEffect, useRef, useState } from "react";

import { useConfirmCheck } from "@/api/queries";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { focusStep } from "@/lib/focusStep";
import { Button } from "@/ui/Button";
import { ButtonLink } from "@/ui/ButtonLink";
import { Icon } from "@/ui/Icon";

import styles from "./StepForm.module.css";

interface StepFormProps {
  readonly check?: () => boolean;
  readonly doneText: MessageKey;
  readonly doneTitle: MessageKey;
  readonly lastAction: MessageKey;
  readonly parts: readonly ReactNode[];
  readonly text: MessageKey;
  readonly title: MessageKey;
}

export function StepForm({ check, doneText, doneTitle, lastAction, parts, text, title }: StepFormProps) {
  const { t } = useTranslation();

  const formRef = useRef<HTMLFormElement>(null);
  const hasMovedRef = useRef(false);

  const [at, setAt] = useState(0);
  const [isDone, setIsDone] = useState(false);

  const { isPending, mutate } = useConfirmCheck();

  const isLast = at === parts.length - 1;

  const move = (step: number) => {
    hasMovedRef.current = true;
    setAt(at + step);
  };
  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    if (!isLast) return move(1);
    if (check?.() ?? true) mutate(undefined, { onSuccess: () => setIsDone(true) });
  };

  useEffect(() => {
    if (hasMovedRef.current) formRef.current?.querySelector<HTMLElement>("fieldset:not([hidden]) :is(input, select)")?.focus();
  }, [at]);

  if (isDone) return <section className={styles.done}>
    <span className={styles.mark}><Icon name="check" size={28} /></span>
    <h1 ref={focusStep} tabIndex={-1}>{t(doneTitle)}</h1>
    <p>{t(doneText)}</p>
    <ButtonLink look="primary" to="/">{t("Back to sign in")}</ButtonLink>
  </section>;

  return <>
    <div className={at ? styles.later : undefined}>
      <h1>{t(title)}</h1>
      <p>{t(text)}</p>
      <p aria-live="polite" className={`small muted ${styles.count}`}>{t("Step {} of {}", at + 1, parts.length)}</p>
    </div>
    <form ref={formRef} className={styles.form} inert={isPending} noValidate onSubmit={submit}>
      {parts.map((part, i) => <fieldset key={i} className={styles.part} hidden={i !== at}>{part}</fieldset>)}
      <div className={styles.actions}>
        <Button isBusy={isPending} look="primary" type="submit">{t(isLast ? lastAction : "Continue")}</Button>
        {at ? <Button onClick={() => move(-1)}>{t("Back")}</Button> : <ButtonLink to="/">{t("Back to sign in")}</ButtonLink>}
      </div>
    </form>
  </>;
}
