import { useState } from "react";

import { useTranslation } from "@/i18n/LanguageProvider";
import { Check } from "@/ui/Check";
import { Field } from "@/ui/Field";

import { AccountPart } from "./AccountPart";
import { AuthPage, CallAdvice } from "./AuthPage";
import { ContactPart } from "./ContactPart";
import { SecretField } from "./SecretField";
import { StepForm } from "./StepForm";

import styles from "./RegisterPage.module.css";

export function RegisterPage() {
  const { t } = useTranslation();

  const [agrees, setAgrees] = useState(false);
  const [isRefused, setIsRefused] = useState(false);

  const agree = (isOn: boolean) => {
    setAgrees(isOn);
    setIsRefused(false);
  };
  const check = () => {
    setIsRefused(!agrees);
    return agrees;
  };

  const password = <>
    <div className={styles.full}><SecretField hint={t("{} or more characters, with a capital, a small letter and a number", 8)} label={t("Choose a password")} name="fresh" /></div>
    <Field className={styles.full} error={isRefused ? t("Accept the terms to continue.") : ""}><Check checked={agrees} label={t("I accept the terms and conditions")} name="agree" onChange={(event) => agree(event.target.checked)} /></Field>
  </>;

  return <AuthPage art={<CallAdvice action="Call {}" text="Check balances, send money and pay bills whenever you need to. Have your account number and NIC ready to register." title="Banking that’s open on Poya days too." />} isWide mesh="dusk" name="Register"><StepForm check={check} doneText="In the real service, the bank would confirm your details before turning on access. Nothing was sent or saved from this demo." doneTitle="You’re registered" lastAction="Register" parts={[<ContactPart key="contact" userLabel="Choose a user name" />, <AccountPart key="account" />, password]} text="You need an account with us already. This is a demo, so the details are made up and locked." title="Register for internet banking" /></AuthPage>;
}
