import preview from "../../.storybook/preview";
import { Icon, type IconName } from "./Icon";
import icons from "./icons.json";

const meta = preview.meta({ args: { name: "send" }, component: Icon, title: "Display/Icon" });

export const One = meta.story({});

export const All = meta.story({ render: () => <>{(Object.keys(icons) as IconName[]).map((name) => <Icon key={name} name={name} size={32} />)}</> });
