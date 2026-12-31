import type { Ref } from "react";

import { formatMoney, toNumber } from "@/domain/money";

import { useMoneyInput } from "./useMoneyInput";

import styles from "./AmountField.module.css";

interface AmountFieldProps {
  readonly isInvalid?: boolean;

  readonly label: string;
  readonly name: string;
  readonly value: string;

  readonly onChange: (value: string) => void;

  readonly ref?: Ref<HTMLInputElement>;
}

export function AmountField({ isInvalid = false, label, name, value, onChange, ref }: AmountFieldProps) {
  const { boxRef, change } = useMoneyInput<HTMLLabelElement>(onChange);

  const finish = () => {
    if (toNumber(value) > 0) onChange(formatMoney(toNumber(value)));
  };

  return <label ref={boxRef} className={styles.amount}>
    <span>LKR</span>
    <input ref={ref} aria-invalid={isInvalid || undefined} aria-label={label} autoComplete="off" inputMode="decimal" name={name} onBlur={finish} onChange={change} placeholder="0.00" value={value} />
  </label>;
}
