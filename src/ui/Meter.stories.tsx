import preview from "../../.storybook/preview";
import { Meter } from "./Meter";

const meta = preview.meta({ args: { label: "Groceries budget", percent: 64 }, component: Meter, title: "Display/Meter" });

export const Regular = meta.story({});

export const Over = meta.story({ args: { percent: 100 } });
