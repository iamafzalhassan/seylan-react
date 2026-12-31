import preview from "../../.storybook/preview";
import { SectionSwitch } from "./SectionSwitch";

const meta = preview.meta({ args: { label: "ETF payments", names: { history: "Payment history", pay: "Pay" }, value: "pay", onChange: () => undefined }, component: SectionSwitch, title: "Form/SectionSwitch" });

export const Regular = meta.story({});
