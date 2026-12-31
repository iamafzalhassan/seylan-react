import type { ReactNode } from "react";

import { useLocation } from "@tanstack/react-router";

import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { PageHead } from "@/ui/PageHead";

import { groupOf } from "./menu";
import { PageTitle } from "./PageTitle";
import { Tabs } from "./Tabs";

interface FeaturePageProps {
  readonly actions?: ReactNode;
  readonly name: MessageKey;

  readonly children: ReactNode;
}

export function FeaturePage({ actions, name, children }: FeaturePageProps) {
  const { pathname } = useLocation();
  const { t } = useTranslation();

  const group = groupOf(pathname);

  return <>
    <PageTitle name={name} />
    <PageHead title={t(name)}>{actions}</PageHead>
    {group && group.items.length > 0 && <Tabs label={t(group.name)} links={group.items} />}
    {children}
  </>;
}
