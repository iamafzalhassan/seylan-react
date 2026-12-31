import preview from "../../.storybook/preview";
import { withRouter } from "../../.storybook/withRouter";
import { ButtonLink } from "./ButtonLink";

const meta = preview.meta({ args: { children: "Send money", look: "primary", to: "/transfers/send" }, component: ButtonLink, decorators: [withRouter], title: "Actions/ButtonLink" });

export const Regular = meta.story({});

export const Small = meta.story({ args: { look: "secondary", size: "small" } });
