import preview from "../../.storybook/preview";
import { MoneyCard } from "./MoneyCard";

const meta = preview.meta({ args: { amount: 184250.75, detail: "•••• 6601", mesh: "ember", name: "Salary savings", note: "Available now" }, component: MoneyCard, title: "Display/MoneyCard" });

export const Regular = meta.story({});
