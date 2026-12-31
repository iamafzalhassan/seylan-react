import preview from "../../.storybook/preview";
import { Field } from "./Field";

const meta = preview.meta({ args: { children: <input id="nickname" />, hint: "Only you see this.", inputId: "nickname", label: "Nickname" }, component: Field, title: "Form/Field" });

export const Regular = meta.story({});

export const WithError = meta.story({ args: { error: "Enter a nickname." } });
