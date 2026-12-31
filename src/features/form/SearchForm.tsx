import { useTranslation } from "@/i18n/LanguageProvider";
import type { MessageKey } from "@/i18n/message";
import { Pair } from "@/ui/Layout";
import { SelectField } from "@/ui/SelectField";
import { TextField } from "@/ui/TextField";

import styles from "./SearchForm.module.css";

interface SearchFormProps {
  readonly picked: string;
  readonly query: string;

  readonly options: readonly string[];

  readonly onPick: (value: string) => void;
  readonly onSearch: (query: string) => void;
  readonly all: MessageKey;
  readonly label: MessageKey;
  readonly placeholder: MessageKey;
}

export function SearchForm({ picked, query, options, onPick, onSearch, all, label, placeholder }: SearchFormProps) {
  const { t, tName } = useTranslation();

  return <search className={styles.search}>
    <Pair>
      <TextField label={t("Search")} onChange={(event) => onSearch(event.target.value)} placeholder={t(placeholder)} type="search" value={query} />
      <SelectField label={t(label)} onChange={(event) => onPick(event.target.value)} options={[{ label: t(all), value: "" }, ...options.map((option) => ({ label: tName(option), value: option }))]} value={picked} />
    </Pair>
  </search>;
}
