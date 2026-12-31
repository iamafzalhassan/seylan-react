import preview from "../../.storybook/preview";
import { SelectField } from "./SelectField";

const meta = preview.meta({ args: { label: "Purpose", options: [{ label: "Choose a purpose", value: "" }, { label: "Rent", value: "Rent" }] }, component: SelectField, title: "Form/SelectField" });

export const Empty = meta.story({});

export const Invalid = meta.story({ args: { error: "Choose a purpose." } });
