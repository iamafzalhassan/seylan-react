import preview from "../../.storybook/preview";
import { QrCode } from "./QrCode";

const meta = preview.meta({ args: { text: "Seylan concept demo, not a real payment" }, component: QrCode, title: "Display/QrCode" });

export const Regular = meta.story({});
