import preview from "../../.storybook/preview";
import { Avatar } from "./Avatar";

const meta = preview.meta({ args: { name: "Kasun Silva" }, component: Avatar, title: "Display/Avatar" });

export const Person = meta.story({});

export const Customer = meta.story({ args: { isSolid: true, name: "Afzal" } });
