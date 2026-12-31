import { type ComponentProps, useState } from "react";

import type { Change } from "@/api/bankApi";
import { useBank, useChangeBank } from "@/api/queries";
import type { Bank } from "@/domain/bank";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { Text } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { useToast } from "@/ui/ToastProvider";

import { CodeDialog } from "./CodeDialog";
import { ConfirmDialog, type Question } from "./ConfirmDialog";

interface ActionButtonProps extends Omit<ComponentProps<typeof Button>, "isBusy" | "onClick" | "type"> {
  readonly needsCode?: boolean;

  readonly change: Change;
  readonly getProblem?: (bank: Bank) => Text | null;
  readonly message: Text;
  readonly onDone?: () => void;
  readonly question?: Question;
}

export function ActionButton({ needsCode = false, change, getProblem, message, onDone, question, ...rest }: ActionButtonProps) {
  const { say, t } = useTranslation();

  const [isAsking, setIsAsking] = useState(false);

  const bank = useBank();
  const toast = useToast();

  const finish = () => {
    setIsAsking(false);
    toast(say(message));
    onDone?.();
  };

  const { isPending, mutate } = useChangeBank(finish);

  const isDirect = !needsCode && !question;

  const close = () => setIsAsking(false);

  const run = () => mutate(change, { onError: fail });

  const fail = () => {
    close();
    toast(t("Something went wrong"));
  };

  const start = () => {
    const problem = getProblem?.(bank);
    if (problem) return toast(say(problem));
    if (isDirect) return run();
    setIsAsking(true);
  };

  return <>
    <Button {...rest} disabled={rest.disabled} inert={isPending} isBusy={isPending && isDirect} onClick={start} />
    {isAsking && question && <ConfirmDialog {...question} isBusy={isPending} onClose={close} onPass={run} />}
    {isAsking && needsCode && <CodeDialog codeBy={bank.settings.codeBy} isBusy={isPending} onClose={close} onPass={run} />}
  </>;
}
