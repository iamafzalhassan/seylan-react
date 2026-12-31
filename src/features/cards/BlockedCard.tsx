import { type ReactNode, useState } from "react";

import { useBank } from "@/api/queries";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Empty } from "@/ui/Empty";
import { Narrow } from "@/ui/Layout";
import { Panel } from "@/ui/Panel";
import { TextLink } from "@/ui/TextLink";

export function UnlessBlocked({ children }: { readonly children: ReactNode }) {
  const { t } = useTranslation();

  const { card } = useBank();

  const [isBlocked] = useState(card.isBlocked);

  if (!isBlocked) return children;

  return <Narrow><Panel><Empty title={t("This card is blocked")}>{t("You reported it lost or stolen. A replacement has been requested.")} <TextLink to="/cards/card">{t("See your card")}</TextLink></Empty></Panel></Narrow>;
}
