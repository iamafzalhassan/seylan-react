import preview from "../../.storybook/preview";
import { OptionalLabel } from "./OptionalLabel";

const meta = preview.meta({ args: { text: "Message" }, component: OptionalLabel, title: "Form/OptionalLabel" });

export const Regular = meta.story({});
