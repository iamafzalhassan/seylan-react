import type { ComponentProps } from "react";

import type { Account } from "@/domain/bank";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Swatch } from "@/ui/Mesh";
import { Money } from "@/ui/Money";
import { Pick } from "@/ui/PickList";

interface AccountPickProps extends Omit<ComponentProps<"input">, "children" | "title" | "type" | "value"> {
  readonly account: Account;
}

export function AccountPick({ account, ...rest }: AccountPickProps) {
  const { tName } = useTranslation();

  return <Pick {...rest} detail={<Money amount={account.balance} />} picture={<Swatch mesh={account.mesh} />} title={tName(account.name)} value={account.id} />;
}
