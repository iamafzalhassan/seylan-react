import type { ReactNode } from "react";

import { TextField } from "./TextField";
import { useMoneyInput } from "./useMoneyInput";

interface MoneyFieldProps {
  readonly error?: string;
  readonly name: string;
  readonly placeholder?: string;
  readonly value: string;

  readonly label: ReactNode;
  readonly onChange: (value: string) => void;
}

export function MoneyField({ onChange, ...rest }: MoneyFieldProps) {
  const { boxRef, change } = useMoneyInput<HTMLDivElement>(onChange);

  return <div ref={boxRef}><TextField {...rest} inputMode="decimal" onChange={change} /></div>;
}
