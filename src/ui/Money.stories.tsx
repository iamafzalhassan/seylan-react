import preview from "../../.storybook/preview";
import { Money } from "./Money";

const meta = preview.meta({ args: { amount: 1250000.5 }, component: Money, title: "Display/Money" });

export const Rupees = meta.story({});
