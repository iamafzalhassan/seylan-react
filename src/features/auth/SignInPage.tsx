import { type SyntheticEvent, useState } from "react";

import { useNavigate } from "@tanstack/react-router";

import { useConfirmCheck } from "@/api/queries";
import { PATHS } from "@/app/menu";
import { useTranslation } from "@/i18n/LanguageProvider";
import { focusStep } from "@/lib/focusStep";
import { Button } from "@/ui/Button";
import { Icon } from "@/ui/Icon";
import { TextField } from "@/ui/TextField";
import { TextLink } from "@/ui/TextLink";

import { AuthPage, CallAdvice } from "./AuthPage";
import { InfoDialog, type InfoName } from "./InfoDialog";
import { SecretField } from "./SecretField";

import styles from "./SignInPage.module.css";

interface PasswordStepProps {
  readonly isReturning: boolean;

  readonly onDone: () => void;
}

interface QuestionStepProps {
  readonly onBack: () => void;
}

export function SignInPage() {
  const { t } = useTranslation();

  const [info, setInfo] = useState<InfoName | null>(null);
  const [step, setStep] = useState<"password" | "question" | "returned">("password");

  const links = <nav aria-label={t("About this site")}>
    <button onClick={() => setInfo("about")} type="button">{t("About")}</button>
    <button onClick={() => setInfo("contact")} type="button">{t("Contact")}</button>
    <button onClick={() => setInfo("terms")} type="button">{t("Terms")}</button>
  </nav>;

  return <AuthPage art={<CallAdvice action="Report it on {}" text="Not by email, SMS, phone or social media. If a message asks for your account number, NIC or password, don’t reply and don’t open its links." title="We’ll never ask for your password or PIN." />} isHome links={links} name="Sign in">
    {step === "question" ? <QuestionStep onBack={() => setStep("returned")} /> : <PasswordStep isReturning={step === "returned"} onDone={() => setStep("question")} />}
    <button className={styles.notice} onClick={() => setInfo("details")} type="button">
      <Icon name="info" />
      {t("Have your details changed?")}
      <Icon name="chevron" />
    </button>
    <p className={`small muted ${styles.app}`}>
      <Icon name="phone" />
      <span>{t("Prefer your phone? Search “Seylan” in Google Play or the App Store for the bank’s own app.")}</span>
    </p>
    {info && <InfoDialog name={info} onClose={() => setInfo(null)} />}
  </AuthPage>;
}

function PasswordStep({ isReturning, onDone }: PasswordStepProps) {
  const { t } = useTranslation();

  const { isPending, mutate } = useConfirmCheck();

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    mutate(undefined, { onSuccess: onDone });
  };

  return <>
    <section>
      <h1>{t("Sign in")}</h1>
      <p>{t("This is a demo. The details are made up and locked, so just select Continue.")}</p>
    </section>
    <form className={styles.form} inert={isPending} noValidate onSubmit={submit}>
      <TextField ref={isReturning ? focusStep : undefined} label={t("User name")} name="user" readOnly value="demo-user" />
      <SecretField label={t("Password")} link={<TextLink isSmall to="/recover">{t("Forgot password?")}</TextLink>} name="password" />
      <Button isBusy={isPending} look="primary" size="wide" type="submit">{t("Continue")}</Button>
      <p className="small muted">{t("New to internet banking?")} <TextLink to="/register">{t("Register")}</TextLink></p>
    </form>
  </>;
}

function QuestionStep({ onBack }: QuestionStepProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { isPending, mutate } = useConfirmCheck();

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    mutate(undefined, { onSuccess: () => void navigate({ to: PATHS.home }) });
  };

  return <>
    <section>
      <h1>{t("One more check")}</h1>
      <p>{t("Answer your security question to finish signing in.")}</p>
    </section>
    <form className={styles.form} inert={isPending} noValidate onSubmit={submit}>
      <TextField ref={focusStep} label={t("What is your pet’s name?")} name="answer" readOnly value="Demo pet" />
      <Button isBusy={isPending} look="primary" size="wide" type="submit">{t("Sign in")}</Button>
      <Button onClick={onBack} size="wide">{t("Back")}</Button>
    </form>
  </>;
}
