import preview from "../../.storybook/preview";
import { Steps } from "./Steps";

const meta = preview.meta({ args: { current: 1, names: ["Details", "Review", "Done"] }, component: Steps, title: "Layout/Steps" });

export const Second = meta.story({});
