import preview from "../../.storybook/preview";
import { FormSection } from "./FormSection";
import { TextField } from "./TextField";

const meta = preview.meta({ args: { children: <TextField label="Branch" />, title: "Notes" }, component: FormSection, title: "Form/FormSection" });

export const OneField = meta.story({});
