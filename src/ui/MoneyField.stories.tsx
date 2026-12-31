import preview from "../../.storybook/preview";
import { MoneyField } from "./MoneyField";

const meta = preview.meta({ args: { label: "Amount", name: "amount", value: "25,000", onChange: () => undefined }, component: MoneyField, title: "Form/MoneyField" });

export const Regular = meta.story({});

export const WithError = meta.story({ args: { error: "Enter an amount.", value: "" } });
