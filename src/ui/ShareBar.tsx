import { classNames } from "@/lib/classNames";

import { Money } from "./Money";

import styles from "./ShareBar.module.css";

interface SharePart {
  readonly amount: number;

  readonly color: string;
  readonly name: string;
}

interface ShareBarProps {
  readonly amount: number;

  readonly title: string;

  readonly parts: readonly SharePart[];

  readonly note?: string;
}

export const ShareBar = ({ amount, title, parts, note }: ShareBarProps) => <div className={styles.box}>
  <h2 className="minor muted">{title}</h2>
  <strong><Money amount={amount} /></strong>
  <ShareParts parts={parts} />
  {note && <p className={classNames("small", "muted", styles.note)}>{note}</p>}
</div>;

export const ShareParts = ({ parts }: Pick<ShareBarProps, "parts">) => <div>
  <div aria-hidden="true" className={styles.bar}>{parts.map((part) => <i key={part.name} style={{ background: part.color, flex: part.amount }} title={part.name} />)}</div>
  <ul className={styles.list}>{parts.map((part) => <li key={part.name}>
    <ColorKey color={part.color} />
    {part.name}
    <b><Money amount={part.amount} /></b>
  </li>)}</ul>
</div>;

export const ColorKey = ({ color }: { readonly color: string }) => <i className={styles.key} style={{ background: color }} />;
