import preview from "../../.storybook/preview";
import { ShareBar } from "./ShareBar";

const meta = preview.meta({ args: { amount: 60000, parts: [{ amount: 35000, color: "var(--red)", name: "Bills" }, { amount: 25000, color: "var(--maroon)", name: "Groceries" }], title: "Spent this month" }, component: ShareBar, title: "Display/ShareBar" });

export const Regular = meta.story({});
