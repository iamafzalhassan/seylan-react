import preview from "../../.storybook/preview";
import { Slip } from "./Slip";

const meta = preview.meta({ args: { amount: 25000, children: <p>From Salary savings</p>, label: "Transfer summary", mesh: "ember", title: "You send" }, component: Slip, title: "Display/Slip" });

export const Regular = meta.story({});
