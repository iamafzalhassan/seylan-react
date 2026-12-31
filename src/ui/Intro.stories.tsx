import preview from "../../.storybook/preview";
import { Intro } from "./Intro";

const meta = preview.meta({ args: { children: "See when payments may take longer." }, component: Intro, title: "Layout/Intro" });

export const Regular = meta.story({});
