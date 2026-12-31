import { type SyntheticEvent, useRef } from "react";

import { useChangeBank } from "@/api/queries";
import type { Bank } from "@/domain/bank";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { Text } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { Dialog } from "@/ui/Dialog";
import { FormActions } from "@/ui/FormActions";
import { FormRows } from "@/ui/FormRows";
import { useToast } from "@/ui/ToastProvider";

import { FieldControl } from "./FieldControl";
import type { FormValues } from "./fields";
import { type FieldsOptions, useFields } from "./useFields";

interface FormDialogProps<Values extends FormValues> extends FieldsOptions<Values> {
  readonly action: Text;
  readonly change: (bank: Bank, values: Values, day: string) => Bank;
  readonly message: Text;
  readonly onClose: () => void;
  readonly text?: Text;
  readonly title: Text;
}

export function FormDialog<Values extends FormValues>({ action, change, message, onClose, text, title, ...options }: FormDialogProps<Values>) {
  const { say, t } = useTranslation();

  const formRef = useRef<HTMLFormElement>(null);

  const form = useFields(options);
  const toast = useToast();

  const finish = () => {
    onClose();
    toast(say(message));
  };

  const { isPending, mutate } = useChangeBank(finish);

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    if (formRef.current && form.validate(formRef.current)) mutate((bank, day) => change(bank, form.values, day), { onError: () => toast(t("Something went wrong")) });
  };

  return <Dialog description={text && say(text)} isBusy={isPending} onClose={onClose} title={say(title)}>
    <FormRows ref={formRef} onSubmit={submit}>
      {form.fields.map((field) => <FieldControl key={field.kind === "content" ? field.id : field.name} field={field} form={form} />)}
      <FormActions align="end">
        <Button onClick={onClose}>{t("Cancel")}</Button>
        <Button isBusy={isPending} look="primary" type="submit">{say(action)}</Button>
      </FormActions>
    </FormRows>
  </Dialog>;
}
