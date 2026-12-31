import preview from "../../.storybook/preview";
import { Ticks } from "./Ticks";

const meta = preview.meta({ args: { items: ["No monthly fee", "Stop any time"] }, component: Ticks, title: "Display/Ticks" });

export const Regular = meta.story({});
