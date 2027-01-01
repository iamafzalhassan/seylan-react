import { useEffect, useState } from "react";

import type { ErrorComponentProps } from "@tanstack/react-router";

import { useTranslation } from "@/i18n/LanguageProvider";
import { isMissingFile, loadNewVersion, needsNewVersion } from "@/lib/newVersion";
import { Button } from "@/ui/Button";
import { PageHead } from "@/ui/PageHead";

import { PageTitle } from "./PageTitle";

export function FailurePage({ error, reset }: ErrorComponentProps) {
  const { t } = useTranslation();

  const [isReloading] = useState(() => needsNewVersion(error));

  useEffect(() => {
    if (isReloading) loadNewVersion();
  }, [isReloading]);

  if (isReloading) return null;

  return <>
    <PageTitle name="Something went wrong" />
    <PageHead title={t("Something went wrong")} />
    <Button look="primary" onClick={isMissingFile(error) ? loadNewVersion : reset}>{t("Try again")}</Button>
  </>;
}
