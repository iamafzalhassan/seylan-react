import { type ReactNode, useId, useState } from "react";

import { useTranslation } from "@/i18n/LanguageProvider";
import { Field } from "@/ui/Field";
import { IconButton } from "@/ui/IconButton";
import { inputClass } from "@/ui/TextField";

import styles from "./SecretField.module.css";

const DEMO_PASSWORD = "Demo-1234";

interface SecretFieldProps {
  readonly hint?: string;
  readonly label: string;
  readonly name: string;

  readonly link?: ReactNode;
}

export function SecretField({ hint, label, name, link }: SecretFieldProps) {
  const { t } = useTranslation();
  const id = useId();

  const [isShown, setIsShown] = useState(false);

  return <Field {...hint && { hint }} inputId={id}>
    <div className={styles.head}>
      <label htmlFor={id}>{label}</label>
      {link}
    </div>
    <div className={styles.box}>
      <input autoComplete="off" className={inputClass} id={id} name={name} readOnly type={isShown ? "text" : "password"} value={DEMO_PASSWORD} />
      <IconButton icon={isShown ? "eyeOff" : "eye"} label={t(isShown ? "Hide password" : "Show password")} onClick={() => setIsShown(!isShown)} />
    </div>
  </Field>;
}
