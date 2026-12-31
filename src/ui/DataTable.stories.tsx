import preview from "../../.storybook/preview";
import { DataTable } from "./DataTable";
import { Empty } from "./Empty";
import { Money } from "./Money";

const meta = preview.meta({ args: { columns: [{ name: "Details" }, { name: "Date" }, { isNumber: true, name: "Amount" }], empty: <Empty title="No payments yet">Your payments will show up here.</Empty>, rows: [{ cells: ["Electricity bill", "3 Dec 2026", <Money key="amount" amount={4820.5} />], id: "power" }, { cells: ["Water bill", "5 Dec 2026", <Money key="amount" amount={1640} />], id: "water" }] }, component: DataTable, title: "Display/DataTable" });

export const Regular = meta.story({});

export const NothingYet = meta.story({ args: { rows: [] } });
