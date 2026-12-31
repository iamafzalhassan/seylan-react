import { TextField } from "./TextField";

import styles from "./SearchBox.module.css";

interface SearchBoxProps {
  readonly label: string;
  readonly placeholder: string;
  readonly query: string;

  readonly onSearch: (query: string) => void;
}

export const SearchBox = ({ label, placeholder, query, onSearch }: SearchBoxProps) => <search className={styles.search}><TextField aria-label={label} label="" onChange={(event) => onSearch(event.target.value)} placeholder={placeholder} type="search" value={query} /></search>;
