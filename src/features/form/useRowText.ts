import { formatLongDay } from "@/i18n/dates";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { Message } from "@/i18n/message";

import type { Row, RowValue } from "./fields";

export function useRowText(isPrinted = false): (row: Row) => string {
  const { language, showDay, showMonth, t, tName } = useTranslation();

  return ({ isTyped, value }) => {
    if (typeof value === "string") return isTyped ? value : tName(value);
    if (value === undefined || typeof value === "number") return "";
    if (isMessage(value)) return t(...value);
    if ("month" in value) return value.month && showMonth(value.month);
    return isPrinted ? formatLongDay(value.day, language) : value.day && showDay(value.day);
  };
}

const isMessage = (value: RowValue): value is Message => Array.isArray(value);
