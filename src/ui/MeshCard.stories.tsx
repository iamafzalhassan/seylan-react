import preview from "../../.storybook/preview";
import { MeshCard } from "./MeshCard";
import { Money } from "./Money";

const meta = preview.meta({ args: { children: <Money amount={184250.75} />, detail: "•••• 6601", mesh: "ember", name: "Salary savings", note: "Available now" }, component: MeshCard, title: "Display/MeshCard" });

export const Regular = meta.story({});
