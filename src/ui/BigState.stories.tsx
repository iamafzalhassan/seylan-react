import preview from "../../.storybook/preview";
import { BigState } from "./BigState";
import { Button } from "./Button";
import { Icon } from "./Icon";

const meta = preview.meta({ args: { children: <Button look="primary">Freeze everything</Button>, mark: <Icon name="shield" />, text: "All payments and cards are working.", title: "Everything is on" }, component: BigState, title: "Feedback/BigState" });

export const Regular = meta.story({});

export const Bad = meta.story({ args: { tone: "bad" } });

export const Good = meta.story({ args: { tone: "good" } });
