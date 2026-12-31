import preview from "../../.storybook/preview";
import { Calendar } from "./Calendar";

const meta = preview.meta({ args: { max: "2027-12-31", min: "2026-01-01", unit: "day", value: "2026-12-15", onPick: () => undefined }, component: Calendar, title: "Form/Calendar" });

export const Regular = meta.story({});

export const Months = meta.story({ args: { unit: "month" } });
