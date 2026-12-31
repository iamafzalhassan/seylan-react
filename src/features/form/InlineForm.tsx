import { type ReactNode, type SyntheticEvent, useRef } from "react";

import { useChangeBank } from "@/api/queries";
import type { Bank } from "@/domain/bank";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { Text } from "@/i18n/message";
import { Button } from "@/ui/Button";
import { FormActions } from "@/ui/FormActions";
import { Narrow, Split } from "@/ui/Layout";
import { Panel } from "@/ui/Panel";
import { useToast } from "@/ui/ToastProvider";

import { FieldGrid } from "./FieldGrid";
import type { FormValues } from "./fields";
import { type FieldsOptions, useFields } from "./useFields";

interface InlineFormProps<Values extends FormValues> extends FieldsOptions<Values> {
  readonly action: Text;
  readonly change: (bank: Bank, values: Values, day: string) => Bank;
  readonly message: Text;
  readonly onDone?: (values: Values) => void;
  readonly renderAside?: (values: Values) => ReactNode;
}

export function InlineForm<Values extends FormValues>({ action, change, message, onDone, renderAside, ...options }: InlineFormProps<Values>) {
  const { say, t } = useTranslation();

  const formRef = useRef<HTMLFormElement>(null);

  const form = useFields(options);
  const toast = useToast();

  const finish = () => {
    toast(say(message));
    onDone?.(form.values);
  };

  const { isPending, mutate } = useChangeBank(finish);

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    if (formRef.current && form.validate(formRef.current)) mutate((bank, day) => change(bank, form.values, day), { onError: () => toast(t("Something went wrong")) });
  };

  const panel = <Panel>
    <form ref={formRef} autoComplete="off" inert={isPending} noValidate onSubmit={submit}>
      <FieldGrid form={form} />
      <FormActions><Button isBusy={isPending} look="primary" type="submit">{say(action)}</Button></FormActions>
    </form>
  </Panel>;

  return renderAside ? <Split>
    {panel}
    {renderAside(form.values)}
  </Split> : <Narrow>{panel}</Narrow>;
}
