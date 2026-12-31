import preview from "../../.storybook/preview";
import { TextField } from "./TextField";

const meta = preview.meta({ args: { label: "Account number" }, component: TextField, title: "Form/TextField" });

export const Regular = meta.story({});

export const Invalid = meta.story({ args: { error: "Enter an account number." } });

export const Code = meta.story({ args: { defaultValue: "123456", isCode: true, label: "One-time code" } });
