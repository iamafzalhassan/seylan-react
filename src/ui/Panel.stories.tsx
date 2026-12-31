import preview from "../../.storybook/preview";
import { Panel } from "./Panel";

const meta = preview.meta({ args: { children: <p>Details</p> }, component: Panel, title: "Layout/Panel" });

export const Regular = meta.story({});
