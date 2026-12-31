import preview from "../../.storybook/preview";
import { RangeField } from "./RangeField";

const meta = preview.meta({ args: { label: "Months", max: 60, min: 6, step: 6, text: "24 months", value: 24, onChange: () => undefined }, component: RangeField, title: "Form/RangeField" });

export const Regular = meta.story({});
