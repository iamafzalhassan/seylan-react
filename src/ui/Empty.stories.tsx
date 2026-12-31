import preview from "../../.storybook/preview";
import { Empty } from "./Empty";

const meta = preview.meta({ args: { children: "Choose “Someone new” to enter their details.", title: "No saved beneficiaries" }, component: Empty, title: "Feedback/Empty" });

export const NoPeople = meta.story({});
