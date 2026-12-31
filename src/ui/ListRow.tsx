import type { ReactNode } from "react";

import { classNames } from "@/lib/classNames";

import styles from "./ListRow.module.css";

interface ListRowProps {
  readonly isWrapped?: boolean;

  readonly detail?: ReactNode;
  readonly end?: ReactNode;
  readonly picture?: ReactNode;
  readonly title: ReactNode;
}

interface RowButtonProps extends Omit<ListRowProps, "isWrapped"> {
  readonly isPicked?: boolean;

  readonly className?: string | undefined;

  readonly onClick: () => void;
}

interface RowTextProps {
  readonly detail?: ReactNode;
  readonly title: ReactNode;
}

interface ToggleRowProps extends RowTextProps {
  readonly isOn: boolean;

  readonly name?: string;

  readonly onChange: (isOn: boolean) => void;
}

interface CheckRowProps extends ToggleRowProps {
  readonly end: ReactNode;
}

export const List = ({ children }: { readonly children: ReactNode }) => <div className={styles.list}>{children}</div>;

export const ListRow = ({ isWrapped = false, detail, end, picture, title }: ListRowProps) => <div className={classNames(styles.row, isWrapped && styles.wrapped)}>
  {picture}
  <RowText detail={detail} title={title} />
  {end && <div className={styles.end}>{end}</div>}
</div>;

export const RowButton = ({ isPicked, className, detail, end, picture, title, onClick }: RowButtonProps) => <button aria-pressed={isPicked} className={classNames(styles.row, styles.button, className)} onClick={onClick} type="button">
  {picture}
  <RowText detail={detail} title={title} />
  {end && <div className={styles.end}>{end}</div>}
</button>;

export const ToggleRow = ({ isOn, name, detail, title, onChange }: ToggleRowProps) => <label className={classNames(styles.row, styles.toggle)}>
  <RowText detail={detail} title={title} />
  <input checked={isOn} className={styles.switch} name={name} onChange={(event) => onChange(event.target.checked)} role="switch" type="checkbox" />
</label>;

export const CheckRow = ({ isOn, name, detail, end, title, onChange }: CheckRowProps) => <label className={classNames(styles.row, styles.toggle)}>
  <input checked={isOn} className={styles.box} name={name} onChange={(event) => onChange(event.target.checked)} type="checkbox" />
  <RowText detail={detail} title={title} />
  <div className={styles.end}>{end}</div>
</label>;

const RowText = ({ detail, title }: RowTextProps) => <div className={styles.text}>
  <p>{title}</p>
  {detail && <div className="small muted">{detail}</div>}
</div>;
