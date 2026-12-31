import preview from "../../.storybook/preview";
import { TextArea } from "./TextArea";

const meta = preview.meta({ args: { hint: "Don’t include passwords or codes.", label: "Message", name: "message" }, component: TextArea, title: "Form/TextArea" });

export const Regular = meta.story({});

export const WithError = meta.story({ args: { error: "Write a message." } });
