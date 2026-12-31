import type { ComponentProps } from "react";

import type { Change } from "@/api/bankApi";
import { useChangeNow } from "@/api/queries";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { Text } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { useToast } from "@/ui/ToastProvider";

interface InstantButtonProps extends Omit<ComponentProps<typeof Button>, "isBusy" | "onClick" | "type"> {
  readonly change: Change;
  readonly message: Text;
}

export function InstantButton({ change, message, ...rest }: InstantButtonProps) {
  const { say } = useTranslation();

  const changeNow = useChangeNow();
  const toast = useToast();

  const run = () => {
    changeNow(change);
    toast(say(message));
  };

  return <Button {...rest} onClick={run} />;
}
