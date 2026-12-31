import { useTranslation } from "@/i18n/LanguageProvider";
import { Button } from "@/ui/Button";
import { Dialog } from "@/ui/Dialog";
import { FormActions } from "@/ui/FormActions";
import { Loader } from "@/ui/Loader";
import { Note } from "@/ui/Note";

import styles from "./TrustedDialog.module.css";

interface TrustedDialogProps {
  readonly isBusy: boolean;

  readonly text: string;
  readonly trustedName: string;

  readonly onPass: () => void;
  readonly onRefuse: () => void;
}

export function TrustedDialog({ isBusy, text, trustedName, onPass, onRefuse }: TrustedDialogProps) {
  const { t } = useTranslation();

  return <Dialog description={t("We’ve asked your trusted person to approve this.")} isBusy={isBusy} onClose={onRefuse} title={t("Waiting for {}", trustedName)}>
    <div className={styles.waiting}>
      <Loader />
      <p>{text}</p>
    </div>
    <Note>{t("No one was contacted. In this demo, you answer for them.")}</Note>
    <FormActions align="end">
      <Button onClick={onRefuse}>{t("They say no")}</Button>
      <Button isBusy={isBusy} look="primary" onClick={onPass}>{t("They approve")}</Button>
    </FormActions>
  </Dialog>;
}
