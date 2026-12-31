import preview from "../../.storybook/preview";
import { Button } from "./Button";

const meta = preview.meta({ args: { children: "Review transfer" }, component: Button, title: "Actions/Button" });

export const Primary = meta.story({ args: { look: "primary" } });

export const Secondary = meta.story({});

export const Small = meta.story({ args: { children: "5,000", size: "small" } });

export const Busy = meta.story({ args: { isBusy: true, look: "primary" } });

export const Disabled = meta.story({ args: { disabled: true } });
