import preview from "../../.storybook/preview";
import { withRouter } from "../../.storybook/withRouter";
import { TextLink } from "./TextLink";

const meta = preview.meta({ args: { children: "See all", to: "/transfers/history" }, component: TextLink, decorators: [withRouter], title: "Actions/TextLink" });

export const Regular = meta.story({});

export const Small = meta.story({ args: { isSmall: true } });
