import { useEffect, useRef } from "react";

import { useMutation } from "@tanstack/react-query";

import { formatMoney, maskNumber } from "@/domain/money";
import type { Row } from "@/features/form/fields";
import { useRowText } from "@/features/form/useRowText";
import { formatLongDay } from "@/i18n/dates";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Button } from "@/ui/Button";
import { Dialog } from "@/ui/Dialog";
import { FormActions } from "@/ui/FormActions";
import { useToast } from "@/ui/ToastProvider";

import { drawReceipt, type ReceiptContent } from "./drawReceipt";
import { type ReceiptFile, saveReceipt } from "./saveReceipt";

import styles from "./Receipt.module.css";

const SAVE_MS = 700;

export interface Receipt {
  readonly amount: number;

  readonly date: string;
  readonly ref: string;
  readonly status: string;

  readonly rows: readonly Row[];
}

interface ReceiptDialogProps {
  readonly onClose: () => void;
  readonly receipt: Receipt;
}

export function ReceiptDialog({ onClose, receipt }: ReceiptDialogProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { t } = useTranslation();
  const content = useReceiptContent(receipt);
  const save = useMutation({ mutationFn: (file: ReceiptFile) => Promise.all([saveReceipt(canvasRef.current, receipt.ref, file), new Promise((resolve) => setTimeout(resolve, SAVE_MS))]) });
  const toast = useToast();

  const download = (file: ReceiptFile) => save.mutate(file, { onSuccess: () => toast(t("Receipt downloaded")) });

  useEffect(() => {
    if (canvasRef.current) void drawReceipt(canvasRef.current, content);
  }, [content]);

  return <Dialog isBusy={save.isPending} onClose={onClose} size="receipt" title={t("Receipt")}>
    <div className={styles.paper} tabIndex={0}><canvas ref={canvasRef} aria-label={describe(content)} role="img" /></div>
    <FormActions align="end">
      <Button onClick={onClose}>{t("Close")}</Button>
      <Button isBusy={save.isPending && save.variables === "png"} onClick={() => download("png")}>{t("Save image")}</Button>
      <Button isBusy={save.isPending && save.variables === "pdf"} look="primary" onClick={() => download("pdf")}>{t("Download PDF")}</Button>
    </FormActions>
  </Dialog>;
}

function useReceiptContent({ amount, date, ref, rows, status }: Receipt): ReceiptContent {
  const { language, say, t, tName } = useTranslation();
  const textOf = useRowText(true);

  const lines = rows.map((row) => ({ detail: tName(typeof row.detail === "string" ? hideNumber(row.detail) : row.detail ?? ""), name: say(row.name), value: typeof row.value === "number" ? `LKR ${formatMoney(row.value)}` : textOf(row) }));

  const allLines = [{ detail: "", name: t("Status"), value: tName(status) }, { detail: "", name: t("Date"), value: formatLongDay(date, language) }, ...lines, { detail: "", name: t("Reference"), value: ref }];

  return { amount: `LKR ${formatMoney(amount)}`, foot: t("Made by a concept redesign, not by Seylan Bank PLC. No real money moved."), title: t("Receipt"), warning: t("Demo receipt, not proof of payment"), rows: allLines.filter(({ value }) => value) };
}

const hideNumber = (text: string): string => /^\d{8,}$/.test(text) ? maskNumber(text) : text;

const describe = ({ amount, foot, title, warning, rows }: ReceiptContent): string => [title, amount, warning, ...rows.map(({ detail, name, value }) => `${name}: ${value} ${detail}`.trim()), foot].join(". ");
