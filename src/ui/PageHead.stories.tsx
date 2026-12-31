import preview from "../../.storybook/preview";
import { PageHead } from "./PageHead";

const meta = preview.meta({ args: { title: "Send money" }, component: PageHead, title: "Layout/PageHead" });

export const Regular = meta.story({});
