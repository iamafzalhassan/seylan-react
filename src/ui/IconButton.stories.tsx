import preview from "../../.storybook/preview";
import { IconButton } from "./IconButton";

const meta = preview.meta({ args: { icon: "globe", label: "Language" }, component: IconButton, title: "Actions/IconButton" });

export const Regular = meta.story({});
