import preview from "../../.storybook/preview";
import { Segment } from "./Segment";

const meta = preview.meta({ args: { label: "When to send", name: "when", options: [{ label: "Now", value: "now" }, { label: "On a later date", value: "later" }], value: "now", onPick: () => undefined }, component: Segment, title: "Form/Segment" });

export const TwoChoices = meta.story({});
