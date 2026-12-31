import preview from "../../.storybook/preview";
import { OutsideLink } from "./OutsideLink";

const meta = preview.meta({ args: { children: "Open in maps", to: "https://www.openstreetmap.org" }, component: OutsideLink, title: "Actions/OutsideLink" });

export const Regular = meta.story({});
