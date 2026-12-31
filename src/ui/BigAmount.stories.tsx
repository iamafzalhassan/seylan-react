import preview from "../../.storybook/preview";
import { BigAmount } from "./BigAmount";

const meta = preview.meta({ args: { amount: 184250.75, name: "Total balance" }, component: BigAmount, title: "Display/BigAmount" });

export const Regular = meta.story({});

export const Small = meta.story({ args: { isSmall: true } });
