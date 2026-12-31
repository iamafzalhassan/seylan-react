import preview from "../../.storybook/preview";
import { FormRows } from "./FormRows";
import { TextField } from "./TextField";

const meta = preview.meta({ args: { "aria-label": "Your details", children: [<TextField key="name" label="Full name" name="name" />, <TextField key="city" label="City" name="city" />] }, component: FormRows, title: "Form/FormRows" });

export const Regular = meta.story({});
