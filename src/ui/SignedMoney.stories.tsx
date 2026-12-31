import preview from "../../.storybook/preview";
import { SignedMoney } from "./SignedMoney";

const meta = preview.meta({ args: { amount: 5000 }, component: SignedMoney, title: "Display/SignedMoney" });

export const MoneyIn = meta.story({});

export const MoneyOut = meta.story({ args: { amount: -700 } });
