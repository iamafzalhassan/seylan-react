import preview from "../../.storybook/preview";
import { Track } from "./Track";

const meta = preview.meta({ args: { done: 2, stages: ["Sent", "Reached Seylan", "In your account"] }, component: Track, title: "Display/Track" });

export const Regular = meta.story({});
