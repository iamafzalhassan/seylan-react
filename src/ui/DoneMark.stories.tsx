import preview from "../../.storybook/preview";
import { DoneMark } from "./DoneMark";

const meta = preview.meta({ args: { headingRef: () => undefined, text: "This was a demo payment. No real money moved.", title: "Money sent" }, component: DoneMark, title: "Feedback/DoneMark" });

export const Regular = meta.story({});
