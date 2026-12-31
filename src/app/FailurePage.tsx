import { useTranslation } from "@/i18n/LanguageProvider";
import { Button } from "@/ui/Button";
import { PageHead } from "@/ui/PageHead";

import { PageTitle } from "./PageTitle";

export function FailurePage({ reset }: { readonly reset: () => void }) {
  const { t } = useTranslation();

  return <>
    <PageTitle name="Something went wrong" />
    <PageHead title={t("Something went wrong")} />
    <Button look="primary" onClick={reset}>{t("Try again")}</Button>
  </>;
}
