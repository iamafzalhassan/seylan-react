import type { ReactNode } from "react";

import { classNames } from "@/lib/classNames";

import styles from "./DataTable.module.css";

interface Column {
  readonly isLabelled?: boolean;
  readonly isNumber?: boolean;

  readonly name: string;
}

interface TableRow {
  readonly id: string;

  readonly cells: readonly ReactNode[];
}

interface DataTableProps {
  readonly columns: readonly Column[];
  readonly rows: readonly TableRow[];

  readonly empty: ReactNode;
}

export function DataTable({ columns, rows, empty }: DataTableProps) {
  if (!rows.length) return empty;

  return <div className={styles.wrap}>
    <table className={styles.table}>
      <thead><tr>{columns.map(({ isNumber, name }) => <th key={name} className={classNames(isNumber && styles.number)}>{name}</th>)}</tr></thead>
      <tbody>{rows.map(({ id, cells }) => <tr key={id}>{columns.map((column, i) => <td key={column.name} className={classNames(column.isNumber && styles.number)}>
        {column.isLabelled && <span className={styles.label}>{`${column.name} `}</span>}
        {cells[i]}
      </td>)}</tr>)}</tbody>
    </table>
  </div>;
}
