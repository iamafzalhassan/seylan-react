import preview from "../../.storybook/preview";
import { Chip } from "./Chip";

const meta = preview.meta({ args: { children: "Paid" }, component: Chip, title: "Display/Chip" });

export const Regular = meta.story({});

export const Waiting = meta.story({ args: { children: "In review", isWaiting: true } });
