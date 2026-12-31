import preview from "../../.storybook/preview";
import { Money } from "./Money";
import { Stat, Stats } from "./Stats";

const meta = preview.meta({ args: { children: [<Stat key="in" name="Money in"><Money amount={85000} /></Stat>, <Stat key="out" name="Money out"><Money amount={42300} /></Stat>] }, component: Stats, title: "Display/Stats" });

export const Regular = meta.story({});

export const Raised = meta.story({ args: { isRaised: true } });
