import preview from "../../.storybook/preview";
import { SearchBox } from "./SearchBox";

const meta = preview.meta({ args: { label: "Search payments", placeholder: "Name or reference", query: "", onSearch: () => undefined }, component: SearchBox, title: "Form/SearchBox" });

export const Regular = meta.story({});
