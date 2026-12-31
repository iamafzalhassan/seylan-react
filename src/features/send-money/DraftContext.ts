import { createContext } from "react";

import type { TransferDraft } from "@/domain/draft";
import type { FieldsState } from "@/features/form/useFields";

export type DraftValues = Readonly<TransferDraft>;

export const DraftContext = createContext<FieldsState<DraftValues> | null>(null);
