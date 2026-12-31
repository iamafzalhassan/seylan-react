import preview from "../../.storybook/preview";
import { Mesh, Swatch } from "./Mesh";

const meta = preview.meta({ args: { children: <p>You’re sending</p>, mesh: "ember" }, component: Mesh, title: "Display/Mesh" });

export const Ember = meta.story({});

export const Rose = meta.story({ args: { mesh: "rose" } });

export const Dusk = meta.story({ args: { mesh: "dusk" } });

export const Ink = meta.story({ args: { mesh: "ink" } });

export const SmallSwatch = meta.story({ render: ({ mesh }) => <Swatch mesh={mesh} /> });
