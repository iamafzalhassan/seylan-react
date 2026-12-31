import { type ChangeEvent, use } from "react";

import { useBank } from "@/api/queries";
import { today } from "@/domain/day";
import type { TransferDraft } from "@/domain/draft";
import { checkTransfer } from "@/domain/transfer";
import { useTranslation } from "@/i18n/LanguageProvider";

import { DraftContext } from "./DraftContext";

type DraftField = keyof TransferDraft;

type TextField = Exclude<DraftField, "isKept">;

export function useDraftForm() {
  const form = use(DraftContext);
  const { t } = useTranslation();

  if (!form) throw new Error("useDraftForm needs a DraftContext around it");

  const bank = useBank();

  const { change, values: draft } = form;
  const problems = checkTransfer(bank, draft, today());

  const bindPick = (name: TextField, value: string) => ({ checked: draft[name] === value, name, onChange: () => change(name, value), value });
  const bindSegment = (name: TextField) => ({ name, onPick: (value: string) => change(name, value), value: draft[name] });
  const bindText = (name: TextField) => ({ name, onChange: ({ target }: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => change(name, target.value), value: draft[name] });
  const errorOf = (name: DraftField): string => {
    const problem = problems[name];
    return form.errorOf(name) && problem ? t(...problem) : "";
  };

  return { bank, bindPick, bindSegment, bindText, change, draft, errorOf };
}
