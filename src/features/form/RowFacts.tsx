import { useTranslation } from "@/i18n/LanguageProvider";
import { Fact, Facts } from "@/ui/Facts";
import { Money } from "@/ui/Money";

import type { Row } from "./fields";
import { useRowText } from "./useRowText";

interface RowFactsProps {
  readonly reference?: string | undefined;

  readonly rows: readonly Row[];
}

export function RowFacts({ reference, rows }: RowFactsProps) {
  const { say, t, tName } = useTranslation();

  return <Facts>
    {rows.map((row) => <Fact key={say(row.name)} detail={row.detail === undefined ? undefined : tName(row.detail) || "\u00a0"} name={say(row.name)}><RowBody row={row} /></Fact>)}
    {reference && <Fact name={t("Reference")}>{reference}</Fact>}
  </Facts>;
}

function RowBody({ row }: { readonly row: Row }) {
  const { t } = useTranslation();
  const textOf = useRowText();

  if (typeof row.value === "number") return <Money amount={row.value} />;
  return textOf(row) || <span className="muted">{t("Not chosen yet")}</span>;
}
