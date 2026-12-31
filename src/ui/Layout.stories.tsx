import preview from "../../.storybook/preview";
import { Split } from "./Layout";
import { Panel } from "./Panel";

const meta = preview.meta({ args: { children: [<Panel key="left">Left</Panel>, <Panel key="right">Right</Panel>] }, component: Split, title: "Layout/Layout" });

export const TwoPanels = meta.story({});
