import preview from "../../.storybook/preview";
import { Note } from "./Note";

const meta = preview.meta({ args: { children: "The name matches this account." }, component: Note, title: "Feedback/Note" });

export const Information = meta.story({});

export const Warning = meta.story({ args: { children: "A transfer can’t be reversed.", isWarning: true } });
