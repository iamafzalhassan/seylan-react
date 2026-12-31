import preview from "../../.storybook/preview";
import { ListRow } from "./ListRow";
import { Money } from "./Money";

const meta = preview.meta({ args: { detail: "Commercial Bank", end: <Money amount={25000} />, title: "Kasun Silva" }, component: ListRow, title: "Display/ListRow" });

export const Regular = meta.story({});

export const TitleOnly = meta.story({ args: { detail: undefined, end: undefined } });
