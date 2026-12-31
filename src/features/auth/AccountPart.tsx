import { useState } from "react";

import { useTranslation } from "@/i18n/LanguageProvider";
import { Field } from "@/ui/Field";
import { Segment } from "@/ui/Segment";
import { SelectField } from "@/ui/SelectField";
import { inputClass, TextField } from "@/ui/TextField";

import styles from "./AccountPart.module.css";

const KINDS = ["Savings account", "Current account", "Credit card"] as const;

const PROOFS = { nic: { label: "NIC number", value: "000000000000" }, passport: { label: "Passport number", value: "N0000000" } } as const;

export function AccountPart() {
  const { t } = useTranslation();

  const [kind, setKind] = useState<string>("Savings account");
  const [proof, setProof] = useState("nic");

  const { label, value } = PROOFS[proof === "nic" ? "nic" : "passport"];

  return <>
    <SelectField label={t("Account type")} name="kind" onChange={(event) => setKind(event.target.value)} options={KINDS.map((name) => ({ label: t(name), value: name }))} value={kind} />
    <TextField label={t("Account number")} name="account" readOnly value="000000000000" />
    <Field className={styles.proof} title={t("Confirm your identity with")}>
      <Segment label={t("Confirm your identity with")} name="proof" onPick={setProof} options={[{ label: t("NIC"), value: "nic" }, { label: t("Passport"), value: "passport" }]} value={proof} />
      <input aria-label={t(label)} autoComplete="off" className={inputClass} name="identity" readOnly value={value} />
    </Field>
  </>;
}
