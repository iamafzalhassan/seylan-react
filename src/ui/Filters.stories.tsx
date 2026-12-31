import preview from "../../.storybook/preview";
import { Filters } from "./Filters";
import { TextField } from "./TextField";

const meta = preview.meta({ args: { children: <TextField label="Search" name="query" /> }, component: Filters, title: "Form/Filters" });

export const Regular = meta.story({});
