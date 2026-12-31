import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";

import styles from "./Segment.module.css";

interface SectionSwitchProps<Section extends string> {
  readonly names: Readonly<Record<Section, MessageKey>>;

  readonly label: MessageKey;
  readonly onChange: (section: Section) => void;
  readonly value: Section;
}

export function SectionSwitch<Section extends string>({ names, label, onChange, value }: SectionSwitchProps<Section>) {
  const { t } = useTranslation();

  const sections = Object.keys(names) as Section[];

  return <div aria-label={t(label)} className={styles.segment} role="group">{sections.map((section) => <button key={section} aria-pressed={section === value} onClick={() => onChange(section)} type="button">{t(names[section])}</button>)}</div>;
}
