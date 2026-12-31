import preview from "../../.storybook/preview";
import { Button } from "./Button";
import { ProgressCard } from "./ProgressCard";

const meta = preview.meta({ args: { actions: <Button size="small">Add money</Button>, mesh: "ember", name: "Holiday", percent: 40, progressText: "40% saved", reached: 80000, total: 200000 }, component: ProgressCard, title: "Display/ProgressCard" });

export const Regular = meta.story({});

export const Off = meta.story({ args: { isOff: true, status: "Paused" } });
