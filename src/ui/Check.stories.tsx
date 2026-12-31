import preview from "../../.storybook/preview";
import { Check } from "./Check";

const meta = preview.meta({ args: { label: "Save to my beneficiaries" }, component: Check, title: "Form/Check" });

export const Empty = meta.story({});

export const Ticked = meta.story({ args: { defaultChecked: true } });
