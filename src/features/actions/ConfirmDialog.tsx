import { useTranslation } from "@/i18n/LanguageProvider";
import type { Text } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { Dialog } from "@/ui/Dialog";
import { FormActions } from "@/ui/FormActions";

export interface Question {
  readonly action: Text;
  readonly text: Text;
  readonly title: Text;
}

interface ConfirmDialogProps extends Question {
  readonly isBusy?: boolean;

  readonly onClose: () => void;
  readonly onPass: () => void;
}

export function ConfirmDialog({ isBusy = false, onClose, onPass, action, text, title }: ConfirmDialogProps) {
  const { say, t } = useTranslation();

  return <Dialog description={say(text)} isBusy={isBusy} onClose={onClose} title={say(title)}>
    <FormActions align="end">
      <Button onClick={onClose}>{t("Go back")}</Button>
      <Button isBusy={isBusy} look="primary" onClick={onPass}>{say(action)}</Button>
    </FormActions>
  </Dialog>;
}
